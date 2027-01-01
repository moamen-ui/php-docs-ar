# Laravel Passport

- [مقدمة](#introduction)
    - [Passport أم Sanctum؟](#passport-or-sanctum)
- [التثبيت](#installation)
    - [نشر Passport](#deploying-passport)
    - [ترقية Passport](#upgrading-passport)
- [الإعدادات](#configuration)
    - [مدة صلاحية الـ tokens](#token-lifetimes)
    - [تجاوز الـ models الافتراضية](#overriding-default-models)
    - [تجاوز الـ routes](#overriding-routes)
- [منح رمز التفويض](#authorization-code-grant)
    - [إدارة العملاء](#managing-clients)
    - [طلب الـ tokens](#requesting-tokens)
    - [إدارة الـ tokens](#managing-tokens)
    - [تجديد الـ tokens](#refreshing-tokens)
    - [إلغاء الـ tokens](#revoking-tokens)
    - [إزالة الـ tokens](#purging-tokens)
- [منح رمز التفويض مع PKCE](#code-grant-pkce)
    - [إنشاء العميل](#creating-a-auth-pkce-grant-client)
    - [طلب الـ tokens](#requesting-auth-pkce-grant-tokens)
- [منح تفويض الجهاز](#device-authorization-grant)
    - [إنشاء عميل لمنح تفويض الجهاز](#creating-a-device-authorization-grant-client)
    - [طلب الـ tokens](#requesting-device-authorization-grant-tokens)
- [منح كلمة المرور](#password-grant)
    - [إنشاء عميل لمنح كلمة المرور](#creating-a-password-grant-client)
    - [طلب الـ tokens](#requesting-password-grant-tokens)
    - [طلب جميع الـ scopes](#requesting-all-scopes)
    - [تخصيص الـ user provider](#customizing-the-user-provider)
    - [تخصيص حقل اسم المستخدم](#customizing-the-username-field)
    - [تخصيص التحقق من كلمة المرور](#customizing-the-password-validation)
- [المنح الضمني](#implicit-grant)
- [منح بيانات اعتماد العميل](#client-credentials-grant)
    - [جلب الـ tokens](#retrieving-tokens)
- [الـ personal access tokens](#personal-access-tokens)
    - [إنشاء عميل وصول شخصي](#creating-a-personal-access-client)
    - [تخصيص الـ user provider](#customizing-the-user-provider-for-pat)
    - [إدارة الـ personal access tokens](#managing-personal-access-tokens)
- [حماية الـ routes](#protecting-routes)
    - [عبر الـ middleware](#via-middleware)
    - [تمرير الـ access token](#passing-the-access-token)
- [الـ token scopes](#token-scopes)
    - [تعريف الـ scopes](#defining-scopes)
    - [الـ scope الافتراضي](#default-scope)
    - [إسناد الـ scopes إلى الـ tokens](#assigning-scopes-to-tokens)
    - [فحص الـ scopes](#checking-scopes)
- [مصادقة SPA](#spa-authentication)
- [الأحداث](#events)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Passport](https://github.com/laravel/passport) تنفيذًا كاملًا لخادم (server) OAuth2 لتطبيق Laravel الخاص بك في دقائق معدودة. بُني Passport فوق [خادم League OAuth2](https://github.com/thephpleague/oauth2-server) الذي يتولى صيانته Andy Millington وSimon Hamp.

> [!NOTE]
> يفترض هذا التوثيق أنك على دراية بـ OAuth2. وإن كنت لا تعرف شيئًا عن OAuth2، فننصحك بالتعرّف على [المصطلحات](https://oauth2.thephpleague.com/terminology/) والميزات العامة لـ OAuth2 قبل أن تتابع.

<a name="passport-or-sanctum"></a>
### Passport أم Sanctum؟

قبل أن تبدأ، قد ترغب في تحديد ما إذا كان تطبيقك سيستفيد أكثر من Laravel Passport أم من [Laravel Sanctum](/docs/{{version}}/sanctum). إذا كان تطبيقك يحتاج حتمًا إلى دعم OAuth2، فعليك استخدام Laravel Passport.

أما إذا كنت تريد مصادقة تطبيق من صفحة واحدة (SPA) أو تطبيق جوال، أو إصدار API tokens، فعليك استخدام [Laravel Sanctum](/docs/{{version}}/sanctum). لا يدعم Laravel Sanctum بروتوكول OAuth2، لكنه يوفّر تجربة تطوير أبسط بكثير لمصادقة (authentication) الـ APIs.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Passport عبر أمر Artisan المسمّى `install:api`:

```shell
php artisan install:api --passport
```

ينشر هذا الأمر الـ migrations الخاصة بقاعدة البيانات اللازمة لإنشاء الجداول التي يحتاجها تطبيقك لتخزين عملاء (client) OAuth2 والـ access tokens، ثم يشغّلها. كما ينشئ الأمر مفاتيح التشفير (encryption) المطلوبة لتوليد access tokens آمنة.

بعد تشغيل الأمر `install:api`، أضف الـ trait `Laravel\Passport\HasApiTokens` والواجهة (interface) `Laravel\Passport\Contracts\OAuthenticatable` إلى الـ model `App\Models\User`. يوفّر هذا الـ trait بعض الـ helpers للـ model، التي تتيح لك فحص الـ token والـ scopes الخاصة بالمستخدم المصادَق عليه:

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

وأخيرًا، في ملف إعدادات تطبيقك `config/auth.php`، يجب أن تعرّف guard للمصادقة (authentication) باسم `api` وتضبط الخيار `driver` على القيمة `passport`. سيوجّه هذا تطبيقك إلى استخدام `TokenGuard` الخاص بـ Passport عند مصادقة طلبات (request) الـ API الواردة:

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

عند نشر Passport على خوادم (server) تطبيقك للمرة الأولى، ستحتاج غالبًا إلى تشغيل الأمر `passport:keys`. يولّد هذا الأمر مفاتيح التشفير (encryption) التي يحتاجها Passport لتوليد access tokens. وعادةً لا تُحفظ المفاتيح المولَّدة في نظام التحكم بالإصدارات:

```shell
php artisan passport:keys
```

وعند الحاجة، يمكنك تحديد المسار (path) الذي تُحمَّل منه مفاتيح Passport، وذلك باستخدام الدالة `Passport::loadKeysFrom`. وعادةً تُستدعى هذه الدالة من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

بعد نشر ملف الإعدادات، يمكنك تحميل مفاتيح التشفير (encryption) الخاصة بتطبيقك بتعريفها بوصفها متغيرات البيئة (environment variable):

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
### مدة صلاحية الـ tokens

افتراضيًا، يُصدر Passport access tokens طويلة الأمد تنتهي صلاحيتها بعد سنة واحدة. وإذا أردت ضبط مدة صلاحية أطول أو أقصر، فيمكنك استخدام الدوال `tokensExpireIn` و`refreshTokensExpireIn` و`personalAccessTokensExpireIn`. ويجب استدعاء هذه الدوال من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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
> الأعمدة `expires_at` في جداول قاعدة بيانات Passport للقراءة فقط وللعرض فحسب. فعند إصدار الـ tokens، يخزّن Passport معلومات انتهاء الصلاحية داخل الـ tokens الموقّعة والمشفّرة. وإذا احتجت إلى إبطال token ما، فعليك [إلغاءه](#revoking-tokens).

<a name="overriding-default-models"></a>
### تجاوز الـ models الافتراضية

يمكنك توسيع الـ models التي يستخدمها Passport داخليًا، وذلك بتعريف model خاص بك يوسّع الـ model المقابل في Passport:

```php
use Laravel\Passport\Client as PassportClient;

class Client extends PassportClient
{
    // ...
}
```

بعد تعريف الـ model، يمكنك توجيه Passport إلى استخدام الـ model المخصص عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تُعلم Passport بالـ models المخصصة في الدالة `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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
### تجاوز الـ routes

قد ترغب أحيانًا في تخصيص الـ routes التي يعرّفها Passport. ولتحقيق ذلك، عليك أولًا تجاهل الـ routes التي يسجّلها Passport بإضافة `Passport::ignoreRoutes` إلى الدالة `register` في `AppServiceProvider` الخاص بتطبيقك:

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

بعد ذلك، يمكنك نسخ الـ routes التي يعرّفها Passport في [ملف الـ routes الخاص به](https://github.com/laravel/passport/blob/master/routes/web.php) إلى ملف `routes/web.php` في تطبيقك وتعديلها كما تشاء:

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
## منح رمز التفويض

استخدام OAuth2 عبر رموز التفويض هو الطريقة التي يعرفها معظم المطورين في OAuth2. فعند استخدام رموز التفويض، يعمل تطبيق العميل (client) redirect للمستخدم إلى خادمك (server) حيث يوافق على طلب (request) إصدار access token للعميل أو يرفضه.

للبدء، علينا أن نخبر Passport كيف يُرجع الـ view «التفويض» (authorization) الخاص بنا.

يمكن تخصيص منطق الـ render الخاص بالـ view «التفويض» بالكامل باستخدام الدوال المناسبة المتاحة عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تستدعي هذه الدوال من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

سيعرّف Passport تلقائيًا الـ route `/oauth/authorize` الذي يُرجع هذا الـ view. ويجب أن يتضمن الـ template `auth.oauth.authorize` نموذج HTML يرسل طلب POST إلى الـ route `passport.authorizations.approve` للموافقة على التفويض، ونموذجًا آخر يرسل طلب DELETE إلى الـ route `passport.authorizations.deny` لرفضه. وتتوقع الـ routes `passport.authorizations.approve` و`passport.authorizations.deny` الحقول `state` و`client_id` و`auth_token`.

<a name="managing-clients"></a>
### إدارة العملاء

يحتاج المطورون الذين يبنون تطبيقات تتفاعل مع الـ API الخاص بتطبيقك إلى تسجيل تطبيقاتهم لديك بإنشاء «عميل» (client). وعادةً يتألف ذلك من تزويدك باسم تطبيقهم ومعرّف URI يمكن لتطبيقك أن يعمل redirect إليه بعد موافقة المستخدمين على طلب (request) التفويض (authorization).

<a name="managing-first-party-clients"></a>
#### عملاء الطرف الأول

أبسط طريقة لإنشاء عميل (client) هي استخدام أمر Artisan المسمّى `passport:client`. ويمكن استخدام هذا الأمر لإنشاء عملاء الطرف الأول أو لاختبار وظائف OAuth2 لديك. وعند تشغيل الأمر `passport:client`، سيطلب منك Passport مزيدًا من المعلومات عن عميلك، ثم يزوّدك بمعرّف العميل (client ID) وسرّه (secret):

```shell
php artisan passport:client
```

وإذا أردت السماح بعدة معرّفات URI للـ redirect لعميلك، فيمكنك تحديدها في قائمة مفصولة بفواصل عندما يطلب منك الأمر `passport:client` إدخال معرّف URI. ويجب ترميز أي معرّفات URI تحتوي على فواصل (URI encoding):

```shell
https://third-party-app.com/callback,https://example.com/oauth/redirect
```

<a name="managing-third-party-clients"></a>
#### عملاء الطرف الثالث

بما أن مستخدمي تطبيقك لن يتمكنوا من استخدام الأمر `passport:client`، فيمكنك استخدام الدالة `createAuthorizationCodeGrantClient` في الصنف `Laravel\Passport\ClientRepository` لتسجيل عميل (client) لمستخدم معيّن:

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

تُرجع الدالة `createAuthorizationCodeGrantClient` نسخة (instance) من `Laravel\Passport\Client`. ويمكنك عرض `$client->id` للمستخدم بوصفه معرّف العميل، و`$client->plainSecret` بوصفه سرّ العميل.

<a name="requesting-tokens"></a>
### طلب الـ tokens

<a name="requesting-tokens-redirecting-for-authorization"></a>
#### الـ redirect للتفويض

بعد إنشاء العميل (client)، يمكن للمطورين استخدام معرّف العميل وسرّه لطلب رمز تفويض (authorization) والـ access token من تطبيقك. أولًا، يجب أن يرسل التطبيق المستهلك طلب (request) redirect إلى الـ route `/oauth/authorize` في تطبيقك على النحو التالي:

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

يمكن استخدام المعامل `prompt` لتحديد سلوك المصادقة (authentication) في تطبيق Passport.

إذا كانت قيمة `prompt` هي `none`، فسيرمي Passport دائمًا خطأ مصادقة إذا لم يكن المستخدم مصادَقًا عليه بالفعل في تطبيق Passport. وإذا كانت القيمة `consent`، فسيعرض Passport دائمًا شاشة الموافقة على التفويض، حتى لو سبق منح جميع الـ scopes للتطبيق المستهلك. أما عندما تكون القيمة `login`، فسيطلب تطبيق Passport دائمًا من المستخدم تسجيل الدخول مجددًا إلى التطبيق، حتى لو كان لديه session قائم.

وإذا لم تُمرَّر قيمة للمعامل `prompt`، فلن يُطلب من المستخدم التفويض إلا إذا لم يكن قد فوّض سابقًا وصول التطبيق المستهلك إلى الـ scopes المطلوبة.

> [!NOTE]
> تذكّر أن Passport يعرّف الـ route `/oauth/authorize` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="approving-the-request"></a>
#### الموافقة على الطلب

عند استقبال طلبات (request) التفويض (authorization)، يستجيب Passport تلقائيًا بحسب قيمة المعامل `prompt` (إن وُجد)، وقد يعرض للمستخدم template يتيح له الموافقة على طلب التفويض أو رفضه. وإذا وافق على الطلب، فسيُعمل redirect له مجددًا إلى `redirect_uri` الذي حدده التطبيق المستهلك. ويجب أن يطابق `redirect_uri` الـ URL `redirect` الذي حُدد عند إنشاء العميل (client).

قد ترغب أحيانًا في تخطي سؤال المستخدم عن التفويض، كما عند تفويض عميل من الطرف الأول. ويمكنك ذلك بـ[توسيع الـ model `Client`](#overriding-default-models) وتعريف الدالة `skipsAuthorization`. فإذا أرجعت الدالة `skipsAuthorization` القيمة `true`، فسيُوافَق على العميل ويُعمل redirect للمستخدم فورًا إلى `redirect_uri`، ما لم يكن التطبيق المستهلك قد ضبط المعامل `prompt` صراحةً عند عمل redirect للتفويض:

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
#### تحويل رموز التفويض إلى access tokens

إذا وافق المستخدم على طلب (request) التفويض (authorization)، فسيُعمل redirect للمستخدم مجددًا إلى التطبيق المستهلك. وعلى المستهلك أن يتحقق أولًا من المعامل `state` بمقارنته بالقيمة التي خزّنها قبل الـ redirect. فإذا تطابق المعامل `state`، فعلى المستهلك إرسال طلب `POST` إلى تطبيقك لطلب access token. ويجب أن يتضمن الطلب رمز التفويض الذي أصدره تطبيقك عندما وافق المستخدم على طلب التفويض:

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

سيُرجع الـ route `/oauth/token` استجابة (response) JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية الـ access token.

> [!NOTE]
> كما هي الحال مع الـ route `/oauth/authorize`، يعرّف Passport الـ route `/oauth/token` لك، فلا حاجة إلى تعريفه يدويًا.

<a name="managing-tokens"></a>
### إدارة الـ tokens

يمكنك جلب الـ tokens المفوَّضة للمستخدم باستخدام الدالة `tokens` في الـ trait `Laravel\Passport\HasApiTokens`. ويمكن استخدام ذلك مثلًا لتوفير لوحة تحكم لمستخدميك يتتبعون فيها اتصالاتهم بتطبيقات الأطراف الثالثة:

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
### تجديد الـ tokens

إذا كان تطبيقك يصدر access tokens قصيرة الأمد، فسيحتاج المستخدمون إلى تجديد الـ access tokens عبر الـ refresh token الذي زُوّدوا به عند إصدار الـ access token:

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

سيُرجع الـ route `/oauth/token` استجابة (response) JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية الـ access token.

<a name="revoking-tokens"></a>
### إلغاء الـ tokens

يمكنك إلغاء token باستخدام الدالة `revoke` في الـ model `Laravel\Passport\Token`. ويمكنك إلغاء الـ refresh token الخاص بالـ token باستخدام الدالة `revoke` في الـ model `Laravel\Passport\RefreshToken`:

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
### إزالة الـ tokens

عندما تُلغى الـ tokens أو تنتهي صلاحيتها، قد ترغب في إزالتها من قاعدة البيانات. ويمكن لأمر Artisan المسمّى `passport:purge` المضمَّن في Passport أن يفعل ذلك نيابةً عنك:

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

ويمكنك أيضًا ضبط [scheduled job](/docs/{{version}}/scheduling) في الملف `routes/console.php` الخاص بتطبيقك لعمل prune للـ tokens تلقائيًا وفق جدول زمني:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('passport:purge')->hourly();
```

<a name="code-grant-pkce"></a>
## منح رمز التفويض مع PKCE

منح رمز التفويض (authorization) مع «مفتاح الإثبات لتبادل الرمز» (Proof Key for Code Exchange، أي PKCE) طريقة آمنة لمصادقة (authentication) التطبيقات ذات الصفحة الواحدة أو تطبيقات الجوال للوصول إلى الـ API. ويجب استخدام هذا النوع من المنح عندما لا يمكنك ضمان تخزين سرّ العميل (client) بسرية، أو للتخفيف من خطر اعتراض مهاجم لرمز التفويض. ويحلّ مزيج من «مُتحقِّق الرمز» (code verifier) و«تحدّي الرمز» (code challenge) محل سرّ العميل عند استبدال رمز التفويض بـ access token.

<a name="creating-a-auth-pkce-grant-client"></a>
### إنشاء العميل

قبل أن يتمكن تطبيقك من إصدار tokens عبر منح رمز التفويض (authorization) مع PKCE، ستحتاج إلى إنشاء عميل (client) يدعم PKCE. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--public`:

```shell
php artisan passport:client --public
```

<a name="requesting-auth-pkce-grant-tokens"></a>
### طلب الـ tokens

<a name="code-verifier-code-challenge"></a>
#### مُتحقِّق الرمز وتحدّي الرمز

بما أن هذا النوع من المنح لا يوفّر سرّ عميل (client)، فسيحتاج المطورون إلى توليد مزيج من مُتحقِّق الرمز وتحدّي الرمز من أجل طلب token.

يجب أن يكون مُتحقِّق الرمز سلسلة نصية (string) عشوائية طولها بين 43 و128 محرفًا، تحتوي على أحرف وأرقام والمحارف `"-"` و`"."` و`"_"` و`"~"`، كما هو محدد في [مواصفة RFC 7636](https://tools.ietf.org/html/rfc7636).

ويجب أن يكون تحدّي الرمز سلسلة نصية مرمّزة بـ Base64 تستخدم محارف آمنة للروابط وأسماء الملفات. ويجب حذف محارف `'='` الواقعة في نهايتها، وألّا توجد أي فواصل أسطر أو مسافات بيضاء أو محارف إضافية أخرى.

```php
$encoded = base64_encode(hash('sha256', $codeVerifier, true));

$codeChallenge = strtr(rtrim($encoded, '='), '+/', '-_');
```

<a name="code-grant-pkce-redirecting-for-authorization"></a>
#### الـ redirect للتفويض

بعد إنشاء العميل (client)، يمكنك استخدام معرّف العميل ومُتحقِّق الرمز وتحدّي الرمز المولَّدين لطلب رمز تفويض (authorization) والـ access token من تطبيقك. أولًا، يجب أن يرسل التطبيق المستهلك طلب (request) redirect إلى الـ route `/oauth/authorize` في تطبيقك:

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
#### تحويل رموز التفويض إلى access tokens

إذا وافق المستخدم على طلب (request) التفويض (authorization)، فسيُعمل redirect للمستخدم مجددًا إلى التطبيق المستهلك. وعلى المستهلك أن يتحقق من المعامل `state` بمقارنته بالقيمة التي خزّنها قبل الـ redirect، كما في منح رمز التفويض القياسي.

فإذا تطابق المعامل `state`، فعلى المستهلك إرسال طلب `POST` إلى تطبيقك لطلب access token. ويجب أن يتضمن الطلب رمز التفويض الذي أصدره تطبيقك عندما وافق المستخدم على طلب التفويض، مع مُتحقِّق الرمز الذي وُلّد في الأصل:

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
## منح تفويض الجهاز

يتيح منح تفويض (authorization) الجهاز في OAuth2 للأجهزة التي لا تملك متصفحًا أو ذات الإدخال المحدود، مثل أجهزة التلفاز وأجهزة الألعاب، الحصول على access token عبر استبدال «رمز الجهاز» (device code). وعند استخدام تدفق الجهاز، يوجّه عميل (client) الجهاز المستخدم إلى استخدام جهاز ثانٍ، مثل حاسوب أو هاتف ذكي، والاتصال بخادمك (server) حيث يدخل «رمز المستخدم» (user code) المقدَّم له، ثم يوافق على طلب (request) الوصول أو يرفضه.

للبدء، علينا أن نخبر Passport كيف يُرجع الـ views «رمز المستخدم» و«التفويض» لدينا.

يمكن تخصيص منطق الـ render الخاص بالـ view «التفويض» بالكامل باستخدام الدوال المناسبة المتاحة عبر الصنف `Laravel\Passport\Passport`. وينبغي عادةً أن تستدعي هذه الدوال من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك.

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

سيعرّف Passport تلقائيًا الـ routes التي تُرجع هذه الـ views. ويجب أن يتضمن الـ template `auth.oauth.device.user-code` نموذج HTML يرسل طلب GET إلى الـ route `passport.device.authorizations.authorize`. ويتوقع الـ route `passport.device.authorizations.authorize` معاملًا (parameter) في الـ query باسم `user_code`.

ويجب أن يتضمن الـ template `auth.oauth.device.authorize` نموذج HTML يرسل طلب POST إلى الـ route `passport.device.authorizations.approve` للموافقة على التفويض، ونموذجًا آخر يرسل طلب DELETE إلى الـ route `passport.device.authorizations.deny` لرفضه. وتتوقع الـ routes `passport.device.authorizations.approve` و`passport.device.authorizations.deny` الحقول `state` و`client_id` و`auth_token`.

<a name="creating-a-device-authorization-grant-client"></a>
### إنشاء عميل لمنح تفويض الجهاز

قبل أن يتمكن تطبيقك من إصدار tokens عبر منح تفويض (authorization) الجهاز، ستحتاج إلى إنشاء عميل (client) يدعم تدفق الجهاز. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--device`. سينشئ هذا الأمر عميلًا من الطرف الأول يدعم تدفق الجهاز، ويزوّدك بمعرّف العميل وسرّه:

```shell
php artisan passport:client --device
```

وبالإضافة إلى ذلك، يمكنك استخدام الدالة `createDeviceAuthorizationGrantClient` في الصنف `ClientRepository` لتسجيل عميل من طرف ثالث يتبع المستخدم المحدد:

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
### طلب الـ tokens

<a name="device-code"></a>
#### طلب رمز الجهاز

بعد إنشاء العميل (client)، يمكن للمطورين استخدام معرّف العميل لطلب رمز جهاز من تطبيقك. أولًا، يجب أن يرسل الجهاز المستهلك طلب (request) `POST` إلى الـ route `/oauth/device/code` في تطبيقك لطلب رمز الجهاز:

```php
use Illuminate\Support\Facades\Http;

$response = Http::asForm()->post('https://passport-app.test/oauth/device/code', [
    'client_id' => 'your-client-id',
    'scope' => 'user:read orders:create',
]);

return $response->json();
```

سيُرجع هذا الطلب استجابة (response) JSON تحتوي على السمات `device_code` و`user_code` و`verification_uri` و`interval` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية رمز الجهاز. أما السمة `interval` فتحتوي على عدد الثواني التي يجب أن ينتظرها الجهاز المستهلك بين الطلبات عند استطلاع الـ route `/oauth/token` (polling)، وذلك لتجنب أخطاء الـ rate limit.

> [!NOTE]
> تذكّر أن Passport يعرّف الـ route `/oauth/device/code` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="user-code"></a>
#### عرض عنوان التحقق ورمز المستخدم

بعد الحصول على رمز الجهاز، يجب أن يوجّه الجهاز المستهلك المستخدم إلى استخدام جهاز آخر وزيارة `verification_uri` المقدَّم، وإدخال `user_code` للموافقة على طلب (request) التفويض (authorization).

<a name="polling-token-request"></a>
#### استطلاع طلب الـ token

بما أن المستخدم سيستخدم جهازًا منفصلًا لمنح الوصول (أو رفضه)، فيجب أن يستطلع الجهاز المستهلك الـ route `/oauth/token` في تطبيقك ليعرف متى ردّ المستخدم على الطلب (request). وعلى الجهاز المستهلك أن يستخدم الحد الأدنى لفترة الاستطلاع `interval` الواردة في استجابة (response) JSON عند طلب رمز الجهاز، لتجنب أخطاء الـ rate limit:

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

وإذا وافق المستخدم على طلب التفويض (authorization)، فسيُرجع هذا الطلب استجابة JSON تحتوي على السمات `access_token` و`refresh_token` و`expires_in`. وتحتوي السمة `expires_in` على عدد الثواني المتبقية حتى تنتهي صلاحية الـ access token.

<a name="password-grant"></a>
## منح كلمة المرور

> [!WARNING]
> لم نعد نوصي باستخدام الـ tokens الخاصة بمنح كلمة المرور. وبدلًا من ذلك، اختر [نوع منح يوصي به خادم (server) OAuth2 حاليًا](https://oauth2.thephpleague.com/authorization-server/which-grant/).

يتيح منح كلمة المرور في OAuth2 لعملائك (client) الآخرين من الطرف الأول، مثل تطبيق جوال، الحصول على access token باستخدام عنوان بريد إلكتروني / اسم مستخدم وكلمة مرور. وهذا يتيح لك إصدار access tokens لعملائك من الطرف الأول بأمان دون أن يمر مستخدموك بتدفق الـ redirect الكامل لرمز التفويض (authorization) في OAuth2.

لتفعيل منح كلمة المرور، استدعِ الدالة `enablePasswordGrant` في الدالة `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

قبل أن يتمكن تطبيقك من إصدار tokens عبر منح كلمة المرور، ستحتاج إلى إنشاء عميل (client) لمنح كلمة المرور. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--password`.

```shell
php artisan passport:client --password
```

<a name="requesting-password-grant-tokens"></a>
### طلب الـ tokens

بعد تفعيل نوع المنح وإنشاء عميل (client) لمنح كلمة المرور، يمكنك طلب access token بإرسال طلب (request) `POST` إلى الـ route `/oauth/token` مع البريد الإلكتروني للمستخدم وكلمة مروره. تذكّر أن Passport يسجّل هذا الـ route بالفعل، فلا حاجة إلى تعريفه يدويًا. وإذا نجح الطلب، فستتلقى `access_token` و`refresh_token` في استجابة (response) JSON من الخادم (server):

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
> تذكّر أن الـ access tokens طويلة الأمد افتراضيًا. ومع ذلك، يمكنك [ضبط أقصى مدة صلاحية للـ access token](#configuration) إذا لزم الأمر.

<a name="requesting-all-scopes"></a>
### طلب جميع الـ scopes

عند استخدام منح كلمة المرور أو منح بيانات اعتماد العميل (client)، قد ترغب في تفويض (authorization) الـ token لجميع الـ scopes التي يدعمها تطبيقك. ويمكنك ذلك بطلب الـ scope `*`. وإذا طلبت الـ scope `*`، فستُرجع الدالة `can` في نسخة (instance) الـ token القيمة `true` دائمًا. ولا يمكن إسناد هذا الـ scope إلا إلى token صادر عبر منح `password` أو `client_credentials`:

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
### تخصيص الـ user provider

إذا كان تطبيقك يستخدم أكثر من [user provider للمصادقة (authentication)](/docs/{{version}}/authentication#introduction)، فيمكنك تحديد الـ user provider الذي يستخدمه عميل (client) منح كلمة المرور بتمرير الخيار `--provider` عند إنشاء العميل عبر الأمر `artisan passport:client --password`. ويجب أن يطابق اسم الـ provider المحدد provider صالحًا معرَّفًا في ملف إعدادات تطبيقك `config/auth.php`. وبعد ذلك يمكنك [حماية الـ route باستخدام الـ middleware](#multiple-authentication-guards) لضمان ألّا يُفوَّض إلا المستخدمون التابعون للـ provider المحدد في الـ guard.

<a name="customizing-the-username-field"></a>
### تخصيص حقل اسم المستخدم

عند المصادقة (authentication) باستخدام منح كلمة المرور، يستخدم Passport السمة `email` في الـ model القابل للمصادقة بوصفها «اسم المستخدم». ومع ذلك، يمكنك تخصيص هذا السلوك بتعريف الدالة `findForPassport` في الـ model:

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

عند المصادقة (authentication) باستخدام منح كلمة المرور، يستخدم Passport السمة `password` في الـ model للتحقق (validation) من كلمة المرور المعطاة. وإذا لم يكن لدى الـ model السمة `password` أو أردت تخصيص منطق التحقق من كلمة المرور، فيمكنك تعريف الدالة `validateForPassportPasswordGrant` في الـ model:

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
## المنح الضمني

> [!WARNING]
> لم نعد نوصي باستخدام الـ tokens الخاصة بالمنح الضمني. وبدلًا من ذلك، اختر [نوع منح يوصي به خادم (server) OAuth2 حاليًا](https://oauth2.thephpleague.com/authorization-server/which-grant/).

المنح الضمني يشبه منح رمز التفويض (authorization)، لكن الـ token يُعاد إلى العميل (client) دون استبدال رمز تفويض. ويُستخدم هذا النوع من المنح غالبًا في تطبيقات JavaScript أو تطبيقات الجوال التي لا يمكن فيها تخزين بيانات اعتماد العميل بأمان. ولتفعيل هذا النوع، استدعِ الدالة `enableImplicitGrant` في الدالة `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::enableImplicitGrant();
}
```

قبل أن يتمكن تطبيقك من إصدار tokens عبر المنح الضمني، ستحتاج إلى إنشاء عميل للمنح الضمني. ويمكنك ذلك باستخدام أمر Artisan المسمّى `passport:client` مع الخيار `--implicit`.

```shell
php artisan passport:client --implicit
```

بعد تفعيل نوع المنح وإنشاء عميل ضمني، يمكن للمطورين استخدام معرّف العميل لطلب access token من تطبيقك. ويجب أن يرسل التطبيق المستهلك طلب (request) redirect إلى الـ route `/oauth/authorize` في تطبيقك على النحو التالي:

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
> تذكّر أن Passport يعرّف الـ route `/oauth/authorize` بالفعل، فلا حاجة إلى تعريفه يدويًا.

<a name="client-credentials-grant"></a>
## منح بيانات اعتماد العميل

يناسب منح بيانات اعتماد العميل (client) المصادقة (authentication) بين الآلات (machine-to-machine). فمثلًا، يمكنك استخدام هذا النوع من المنح في scheduled job ينفّذ مهام صيانة عبر الـ API.

قبل أن يتمكن تطبيقك من إصدار tokens عبر منح بيانات اعتماد العميل، ستحتاج إلى إنشاء عميل لهذا النوع من المنح. ويمكنك ذلك باستخدام الخيار `--client` في أمر Artisan المسمّى `passport:client`:

```shell
php artisan passport:client --client
```

بعد ذلك، أسند الـ middleware `Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner` إلى route:

```php
use Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner;

Route::get('/orders', function (Request $request) {
    // Access token is valid and the client is resource owner...
})->middleware(EnsureClientIsResourceOwner::class);
```

ولتقييد الوصول إلى الـ route بـ scopes محددة، يمكنك تمرير قائمة بالـ scopes المطلوبة إلى الدالة `using`:

```php
Route::get('/orders', function (Request $request) {
    // Access token is valid, the client is resource owner, and has both "servers:read" and "servers:create" scopes...
})->middleware(EnsureClientIsResourceOwner::using('servers:read', 'servers:create'));
```

> [!WARNING]
> يضبط [خادم (server) OAuth2 الذي يعتمد عليه Passport](https://oauth2.thephpleague.com/database-setup/#:~:text=Please%20note%20that,the%20bearer%20token.) المطالبة `sub` في الـ token على معرّف العميل في الـ tokens الخاصة ببيانات اعتماد العميل. وافتراضيًا يستخدم Passport معرّفات UUID للعملاء، فلا يمكن أن تتعارض مع المفتاح الأساسي (primary key) للمستخدم حين يكون عددًا صحيحًا (integer). لكن إذا ضبطت `Passport::$clientUuids` على `false`، فقد يؤدي token بيانات اعتماد العميل عن غير قصد إلى جلب مستخدم يطابق معرّفه معرّف العميل. وفي هذه الحالات، لا يمكن لاستخدام هذا الـ middleware أن يضمن أن الـ token الوارد هو token بيانات اعتماد عميل.

<a name="retrieving-tokens"></a>
### جلب الـ tokens

لجلب token باستخدام نوع المنح هذا، أرسل طلبًا (request) إلى الـ endpoint `oauth/token`:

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
## الـ personal access tokens

قد يرغب مستخدموك أحيانًا في إصدار access tokens لأنفسهم دون المرور بتدفق الـ redirect المعتاد لرمز التفويض (authorization). والسماح للمستخدمين بإصدار tokens لأنفسهم عبر واجهة المستخدم في تطبيقك قد يفيدهم في تجربة الـ API، وقد يكون أيضًا أسلوبًا أبسط لإصدار الـ access tokens عمومًا.

> [!NOTE]
> إذا كان تطبيقك يستخدم Passport بصورة أساسية لإصدار personal access tokens، ففكّر في استخدام [Laravel Sanctum](/docs/{{version}}/sanctum)، وهي مكتبة Laravel الرسمية الخفيفة لإصدار API access tokens.

<a name="creating-a-personal-access-client"></a>
### إنشاء عميل وصول شخصي

قبل أن يتمكن تطبيقك من إصدار personal access tokens، ستحتاج إلى إنشاء عميل (client) وصول شخصي. ويمكنك ذلك بتنفيذ أمر Artisan المسمّى `passport:client` مع الخيار `--personal`. وإذا كنت قد شغّلت الأمر `passport:install` بالفعل، فلا حاجة إلى تشغيل هذا الأمر:

```shell
php artisan passport:client --personal
```

<a name="customizing-the-user-provider-for-pat"></a>
### تخصيص الـ user provider

إذا كان تطبيقك يستخدم أكثر من [user provider للمصادقة (authentication)](/docs/{{version}}/authentication#introduction)، فيمكنك تحديد الـ user provider الذي يستخدمه عميل (client) منح الوصول الشخصي بتمرير الخيار `--provider` عند إنشاء العميل عبر الأمر `artisan passport:client --personal`. ويجب أن يطابق اسم الـ provider المحدد provider صالحًا معرَّفًا في ملف إعدادات تطبيقك `config/auth.php`. وبعد ذلك يمكنك [حماية الـ route باستخدام الـ middleware](#multiple-authentication-guards) لضمان ألّا يُفوَّض إلا المستخدمون التابعون للـ provider المحدد في الـ guard.

<a name="managing-personal-access-tokens"></a>
### إدارة الـ personal access tokens

بعد إنشاء عميل (client) وصول شخصي، يمكنك إصدار tokens لمستخدم معيّن باستخدام الدالة `createToken` في نسخة (instance) الـ model `App\Models\User`. تقبل الدالة `createToken` اسم الـ token وسيطًا (argument) أول، ومصفوفة (array) اختيارية من [الـ scopes](#token-scopes) وسيطًا ثانيًا:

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
## حماية الـ routes

<a name="via-middleware"></a>
### عبر الـ middleware

يتضمن Passport [guard للمصادقة (authentication)](/docs/{{version}}/authentication#adding-custom-guards) يتحقق من الـ access tokens في الطلبات (request) الواردة. وبعد ضبط الـ guard `api` على استخدام الـ driver `passport`، لا تحتاج إلا إلى تحديد الـ middleware `auth:api` على أي routes تتطلب access token صالحًا:

```php
Route::get('/user', function () {
    // Only API authenticated users may access this route...
})->middleware('auth:api');
```

> [!WARNING]
> إذا كنت تستخدم [منح بيانات اعتماد العميل (client)](#client-credentials-grant)، فعليك استخدام [الـ middleware `Laravel\Passport\Http\Middleware\EnsureClientIsResourceOwner`](#client-credentials-grant) لحماية الـ routes بدلًا من الـ middleware `auth:api`.

<a name="multiple-authentication-guards"></a>
#### عدة guards للمصادقة

إذا كان تطبيقك يصادق أنواعًا مختلفة من المستخدمين قد تستخدم models Eloquent مختلفة تمامًا، فستحتاج غالبًا إلى تعريف إعدادات guard لكل نوع من الـ user providers في تطبيقك. وهذا يتيح لك حماية الطلبات (request) الموجّهة إلى user providers محددة. فمثلًا، بافتراض إعدادات الـ guard التالية في ملف الإعدادات `config/auth.php`:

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

سيستخدم الـ route التالي الـ guard `api-customers`، الذي يستخدم الـ user provider `customers`، لمصادقة (authentication) الطلبات الواردة:

```php
Route::get('/customer', function () {
    // ...
})->middleware('auth:api-customers');
```

> [!NOTE]
> لمزيد من المعلومات عن استخدام عدة user providers مع Passport، راجع [توثيق الـ personal access tokens](#customizing-the-user-provider-for-pat) و[توثيق منح كلمة المرور](#customizing-the-user-provider).

<a name="passing-the-access-token"></a>
### تمرير الـ access token

عند استدعاء الـ routes التي يحميها Passport، يجب أن يحدد مستهلكو الـ API في تطبيقك الـ access token بوصفه `Bearer` token في الـ header `Authorization` لطلبهم (request). فمثلًا، عند استخدام الـ facade `Http`:

```php
use Illuminate\Support\Facades\Http;

$response = Http::withHeaders([
    'Accept' => 'application/json',
    'Authorization' => "Bearer $accessToken",
])->get('https://passport-app.test/api/user');

return $response->json();
```

<a name="token-scopes"></a>
## الـ token scopes

تتيح الـ scopes لعملاء (client) الـ API طلب مجموعة محددة من الصلاحيات (permission) عند طلب التفويض (authorization) بالوصول إلى حساب. فمثلًا، إذا كنت تبني تطبيق تجارة إلكترونية، فلن يحتاج جميع مستهلكي الـ API إلى القدرة على تقديم طلبات الشراء. وبدلًا من ذلك، يمكنك السماح للمستهلكين بطلب التفويض بالوصول إلى حالات شحن طلبات الشراء فقط. وبعبارة أخرى، تتيح الـ scopes لمستخدمي تطبيقك تقييد الإجراءات التي يمكن لتطبيق طرف ثالث تنفيذها نيابةً عنهم.

<a name="defining-scopes"></a>
### تعريف الـ scopes

يمكنك تعريف الـ scopes الخاصة بالـ API لديك باستخدام الدالة `Passport::tokensCan` في الدالة `boot` من الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك. تقبل الدالة `tokensCan` مصفوفة (array) من أسماء الـ scopes وأوصافها. ويمكن أن يكون وصف الـ scope أي نص تريده، وسيُعرض للمستخدمين في شاشة الموافقة على التفويض (authorization):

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
### الـ scope الافتراضي

إذا لم يطلب العميل (client) أي scopes محددة، فيمكنك ضبط خادم (server) Passport ليلحق scopes افتراضية بالـ token باستخدام الدالة `defaultScopes`. وينبغي عادةً أن تستدعي هذه الدالة من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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
### إسناد الـ scopes إلى الـ tokens

<a name="when-requesting-authorization-codes"></a>
#### عند طلب رموز التفويض

عند طلب access token باستخدام منح رمز التفويض (authorization)، يجب على المستهلكين تحديد الـ scopes التي يريدونها في معامل (parameter) الـ query string `scope`. ويجب أن يكون المعامل `scope` قائمة scopes مفصولة بمسافات:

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
#### عند إصدار الـ personal access tokens

إذا كنت تصدر personal access tokens باستخدام الدالة `createToken` في الـ model `App\Models\User`، فيمكنك تمرير مصفوفة (array) الـ scopes المطلوبة وسيطًا (argument) ثانيًا إلى الدالة:

```php
$token = $user->createToken('My Token', ['orders:create'])->accessToken;
```

<a name="checking-scopes"></a>
### فحص الـ scopes

يتضمن Passport اثنين من الـ middleware يمكن استخدامها للتحقق من أن الطلب (request) الوارد مصادَق عليه بـ token مُنح scope معيّنًا.

<a name="check-for-all-scopes"></a>
#### التحقق من وجود جميع الـ scopes

يمكن إسناد الـ middleware `Laravel\Passport\Http\Middleware\CheckToken` إلى route للتحقق من أن الـ access token في الطلب (request) الوارد يملك جميع الـ scopes المذكورة:

```php
use Laravel\Passport\Http\Middleware\CheckToken;

Route::get('/orders', function () {
    // Access token has both "orders:read" and "orders:create" scopes...
})->middleware(['auth:api', CheckToken::using('orders:read', 'orders:create')]);
```

<a name="check-for-any-scopes"></a>
#### التحقق من وجود أي من الـ scopes

يمكن إسناد الـ middleware `Laravel\Passport\Http\Middleware\CheckTokenForAnyScope` إلى route للتحقق من أن الـ access token في الطلب (request) الوارد يملك *scope واحدًا على الأقل* من الـ scopes المذكورة:

```php
use Laravel\Passport\Http\Middleware\CheckTokenForAnyScope;

Route::get('/orders', function () {
    // Access token has either "orders:read" or "orders:create" scope...
})->middleware(['auth:api', CheckTokenForAnyScope::using('orders:read', 'orders:create')]);
```

<a name="scope-attributes"></a>
#### سمات الـ scopes

إذا كان تطبيقك يستخدم [سمات (attribute) الـ middleware في الـ controllers](/docs/{{version}}/controllers#middleware-attributes)، فيمكنك استخدام سمة PHP المسمّاة `Laravel\Passport\Attributes\AuthorizeToken` اختصارًا مناسبًا للـ middleware الخاص بالـ scopes في Passport:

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

افتراضيًا، تتطلب السمة `AuthorizeToken` جميع الـ scopes المعطاة. وإذا مررت `anyScope: true`، فسيُفوَّض الطلب (request) عندما يملك الـ token scope واحدًا على الأقل من الـ scopes المعطاة.

<a name="checking-scopes-on-a-token-instance"></a>
#### فحص الـ scopes على نسخة token

بعد أن يدخل تطبيقك طلبٌ (request) مصادَق عليه بـ access token، يظل بإمكانك التحقق مما إذا كان الـ token يملك scope معيّنًا باستخدام الدالة `tokenCan` في نسخة `App\Models\User` المصادَق عليها:

```php
use Illuminate\Http\Request;

Route::get('/orders', function (Request $request) {
    if ($request->user()->tokenCan('orders:create')) {
        // ...
    }
});
```

<a name="additional-scope-methods"></a>
#### دوال إضافية للـ scopes

تُرجع الدالة `scopeIds` مصفوفة (array) بجميع المعرّفات / الأسماء المعرَّفة:

```php
use Laravel\Passport\Passport;

Passport::scopeIds();
```

وتُرجع الدالة `scopes` مصفوفة بجميع الـ scopes المعرَّفة على هيئة نسخ (instance) من `Laravel\Passport\Scope`:

```php
Passport::scopes();
```

وتُرجع الدالة `scopesFor` مصفوفة من نسخ `Laravel\Passport\Scope` المطابقة للمعرّفات / الأسماء المعطاة:

```php
Passport::scopesFor(['user:read', 'orders:create']);
```

ويمكنك معرفة ما إذا كان scope معيّن قد عُرّف باستخدام الدالة `hasScope`:

```php
Passport::hasScope('orders:create');
```

<a name="spa-authentication"></a>
## مصادقة SPA

عند بناء الـ API، قد يكون من المفيد جدًا أن تستهلك الـ API الخاص بك من تطبيق JavaScript الخاص بك. فهذا الأسلوب في تطوير الـ APIs يتيح لتطبيقك استهلاك الـ API نفسه الذي تشاركه مع العالم. ويمكن أن يستهلك هذا الـ API كلٌّ من تطبيق الويب الخاص بك وتطبيقات الجوال وتطبيقات الأطراف الثالثة وأي SDKs قد تنشرها على مختلف الـ package managers.

عادةً، إذا أردت استهلاك الـ API من تطبيق JavaScript، فستحتاج إلى إرسال access token إلى التطبيق يدويًا وتمريره مع كل طلب (request) يوجَّه إلى تطبيقك. لكن Passport يتضمن middleware يمكنه التعامل مع هذا نيابةً عنك. كل ما عليك فعله هو إلحاق الـ middleware `CreateFreshApiToken` بالـ middleware group `web` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
use Laravel\Passport\Http\Middleware\CreateFreshApiToken;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->web(append: [
        CreateFreshApiToken::class,
    ]);
})
```

> [!WARNING]
> يجب أن تتأكد من أن الـ middleware `CreateFreshApiToken` هو آخر middleware مذكور في الـ stack لديك.

سيُلحق هذا الـ middleware cookie باسم `laravel_token` باستجاباتك (response) الصادرة. يحتوي هذا الـ cookie على JWT مشفّر يستخدمه Passport لمصادقة (authentication) طلبات الـ API الواردة من تطبيق JavaScript الخاص بك. وتساوي مدة صلاحية JWT قيمة الإعداد `session.lifetime` لديك. والآن، بما أن المتصفح سيرسل الـ cookie تلقائيًا مع جميع الطلبات اللاحقة، فيمكنك إرسال طلبات إلى الـ API الخاص بتطبيقك دون تمرير access token صراحةً:

```js
axios.get('/api/user')
    .then(response => {
        console.log(response.data);
    });
```

<a name="customizing-the-cookie-name"></a>
#### تخصيص اسم الـ cookie

إذا لزم الأمر، يمكنك تخصيص اسم الـ cookie `laravel_token` باستخدام الدالة `Passport::cookie`. وينبغي عادةً استدعاء هذه الدالة من الدالة `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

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

عند استخدام هذه الطريقة في المصادقة (authentication)، ستحتاج إلى التأكد من تضمين header صالح للـ CSRF token في طلباتك (request). تتضمن شيفرة JavaScript الأولية الافتراضية في Laravel، المضمَّنة مع التطبيق الهيكلي (skeleton) وجميع الـ starter kits، نسخة (instance) من [Axios](https://github.com/axios/axios) تستخدم تلقائيًا قيمة الـ cookie المشفَّر `XSRF-TOKEN` لإرسال الـ header `X-XSRF-TOKEN` في الطلبات ذات المصدر نفسه.

> [!NOTE]
> إذا اخترت إرسال الـ header `X-CSRF-TOKEN` بدلًا من `X-XSRF-TOKEN`، فستحتاج إلى استخدام الـ token غير المشفَّر الذي توفّره الدالة `csrf_token()`.

<a name="events"></a>
## الأحداث

يطلق Passport أحداثًا (event) عند إصدار الـ access tokens والـ refresh tokens. ويمكنك [الاستماع إلى هذه الأحداث](/docs/{{version}}/events) لعمل prune للـ access tokens الأخرى في قاعدة بياناتك أو إلغائها:

<div class="overflow-auto">

| اسم الحدث                                     |
| --------------------------------------------- |
| `Laravel\Passport\Events\AccessTokenCreated`  |
| `Laravel\Passport\Events\AccessTokenRevoked`  |
| `Laravel\Passport\Events\RefreshTokenCreated` |

</div>

<a name="testing"></a>
## الاختبار

يمكن استخدام الدالة `actingAs` في Passport لتحديد المستخدم المصادَق عليه حاليًا والـ scopes الخاصة به. الوسيط (argument) الأول الذي يُمرَّر إلى الدالة `actingAs` هو نسخة (instance) المستخدم، والثاني مصفوفة (array) الـ scopes التي يجب منحها للـ token الخاص بالمستخدم:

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

ويمكن استخدام الدالة `actingAsClient` في Passport لتحديد العميل (client) المصادَق عليه حاليًا والـ scopes الخاصة به. الوسيط الأول الذي يُمرَّر إلى الدالة `actingAsClient` هو نسخة العميل، والثاني مصفوفة الـ scopes التي يجب منحها للـ token الخاص بالعميل:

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
