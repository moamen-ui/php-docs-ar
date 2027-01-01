# Laravel Sanctum

- [مقدمة](#introduction)
    - [كيف يعمل](#how-it-works)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [تجاوز الـ models الافتراضية](#overriding-default-models)
- [مصادقة الـ API tokens](#api-token-authentication)
    - [إصدار الـ API tokens](#issuing-api-tokens)
    - [الـ abilities الخاصة بالـ tokens](#token-abilities)
    - [حماية الـ routes](#protecting-routes)
    - [إلغاء الـ tokens](#revoking-tokens)
    - [انتهاء صلاحية الـ tokens](#token-expiration)
- [مصادقة SPA](#spa-authentication)
    - [الإعدادات](#spa-configuration)
    - [المصادقة](#spa-authenticating)
    - [حماية الـ routes](#protecting-spa-routes)
    - [تفويض الـ broadcast channels الخاصة](#authorizing-private-broadcast-channels)
- [مصادقة تطبيقات الجوال](#mobile-application-authentication)
    - [إصدار الـ API tokens](#issuing-mobile-api-tokens)
    - [حماية الـ routes](#protecting-mobile-api-routes)
    - [إلغاء الـ tokens](#revoking-mobile-api-tokens)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Sanctum](https://github.com/laravel/sanctum) نظام مصادقة (authentication) خفيف الوزن للتطبيقات أحادية الصفحة (SPAs)، وتطبيقات الجوال، والـ APIs البسيطة القائمة على الـ tokens. ويتيح Sanctum لكل مستخدم في تطبيقك إنشاء عدة API tokens لحسابه. ويمكن منح هذه الـ tokens abilities / scopes تحدّد الإجراءات المسموح للـ tokens بتنفيذها.

<a name="how-it-works"></a>
### كيف يعمل

وُجد Laravel Sanctum لحل مشكلتين منفصلتين. لنناقش كلًا منهما قبل التعمق في المكتبة.

<a name="how-it-works-api-tokens"></a>
#### الـ API tokens

أولًا، Sanctum هو package بسيط يمكنك استخدامه لإصدار API tokens لمستخدميك دون تعقيد OAuth. وهذه الميزة مستوحاة من GitHub وتطبيقات أخرى تصدر «personal access tokens». فعلى سبيل المثال، تخيّل أن «إعدادات الحساب» في تطبيقك تتضمن شاشة يمكن للمستخدم من خلالها إنشاء API token لحسابه. يمكنك استخدام Sanctum لإنشاء هذه الـ tokens وإدارتها. وعادةً تكون مدة صلاحية هذه الـ tokens طويلة جدًا (سنوات)، لكن يمكن للمستخدم إلغاؤها يدويًا في أي وقت.

يوفّر Laravel Sanctum هذه الميزة بتخزين API tokens المستخدمين في جدول واحد في قاعدة البيانات، وبمصادقة (authentication) طلبات (request) HTTP الواردة عبر الـ header `Authorization` الذي ينبغي أن يحتوي على API token صالح.

<a name="how-it-works-spa-authentication"></a>
#### مصادقة SPA

ثانيًا، وُجد Sanctum لتوفير طريقة بسيطة لمصادقة (authentication) التطبيقات أحادية الصفحة (SPAs) التي تحتاج إلى التواصل مع API مبني على Laravel. وقد توجد هذه التطبيقات في المستودع نفسه الذي يحتوي تطبيق Laravel، أو في مستودع منفصل تمامًا، كتطبيق SPA منشأ باستخدام Next.js أو Nuxt.

ولا يستخدم Sanctum في هذه الميزة أي نوع من الـ tokens. وإنما يستخدم خدمات مصادقة الـ session القائمة على الـ cookies المدمجة في Laravel. وعادةً يستخدم Sanctum الـ guard `web` للمصادقة في Laravel لتحقيق ذلك. وهذا يمنح مزايا الحماية من CSRF ومصادقة الـ session، كما يحمي من تسرّب بيانات اعتماد المصادقة عبر XSS.

لا يحاول Sanctum المصادقة باستخدام الـ cookies إلا عندما يكون الطلب (request) الوارد صادرًا من واجهة SPA الأمامية الخاصة بك. وعندما يفحص Sanctum طلب HTTP واردًا، فإنه يتحقق أولًا من وجود cookie للمصادقة، وإذا لم يجده فسيفحص الـ header `Authorization` بحثًا عن API token صالح.

> [!NOTE]
> لا بأس إطلاقًا في استخدام Sanctum لمصادقة الـ API tokens فقط أو لمصادقة SPA فقط. فاستخدامك Sanctum لا يعني أنك مضطر إلى استخدام الميزتين اللتين يقدمهما معًا.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Sanctum عبر أمر Artisan `install:api`:

```shell
php artisan install:api
```

بعد ذلك، إذا كنت تنوي استخدام Sanctum لمصادقة (authentication) SPA، فراجع قسم [مصادقة SPA](#spa-authentication) في هذا التوثيق.

<a name="configuration"></a>
## الإعدادات

<a name="overriding-default-models"></a>
### تجاوز الـ models الافتراضية

مع أن ذلك غير مطلوب عادةً، يمكنك توسيع الـ model `PersonalAccessToken` الذي يستخدمه Sanctum داخليًا:

```php
use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;

class PersonalAccessToken extends SanctumPersonalAccessToken
{
    // ...
}
```

بعد ذلك، يمكنك توجيه Sanctum إلى استخدام الـ model المخصص لديك عبر الدالة `usePersonalAccessTokenModel` التي يوفرها Sanctum. وعادةً ينبغي استدعاء هذه الدالة في الدالة `boot` في الملف `AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\Sanctum;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Sanctum::usePersonalAccessTokenModel(PersonalAccessToken::class);
}
```

<a name="api-token-authentication"></a>
## مصادقة الـ API tokens

> [!NOTE]
> لا ينبغي استخدام API tokens لمصادقة (authentication) تطبيق SPA التابع لك (first-party). استخدم بدلًا من ذلك [مصادقة SPA](#spa-authentication) المدمجة في Sanctum.

<a name="issuing-api-tokens"></a>
### إصدار الـ API tokens

يتيح لك Sanctum إصدار API tokens / personal access tokens يمكن استخدامها لمصادقة (authentication) طلبات (request) API إلى تطبيقك. وعند إجراء الطلبات باستخدام API tokens، ينبغي تضمين الـ token في الـ header `Authorization` بوصفه `Bearer` token.

وللبدء في إصدار الـ tokens للمستخدمين، ينبغي أن يستخدم الـ model User لديك الـ trait `Laravel\Sanctum\HasApiTokens`:

```php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

لإصدار الـ tokens، يمكنك استخدام الدالة `createToken`. وتُرجع هذه الدالة نسخة (instance) من `Laravel\Sanctum\NewAccessToken`. ويُعمل hash لـ API tokens باستخدام hashing SHA-256 قبل تخزينها في قاعدة بياناتك، لكن يمكنك الوصول إلى القيمة النصية الصريحة للـ token عبر الخاصية (property) `plainTextToken` في نسخة `NewAccessToken`. وينبغي عرض هذه القيمة للمستخدم فور إنشاء الـ token:

```php
use Illuminate\Http\Request;

Route::post('/tokens/create', function (Request $request) {
    $token = $request->user()->createToken($request->token_name);

    return ['token' => $token->plainTextToken];
});
```

يمكنك الوصول إلى جميع tokens المستخدم عبر علاقة (relationship) Eloquent المسماة `tokens` التي يوفرها الـ trait `HasApiTokens`:

```php
foreach ($user->tokens as $token) {
    // ...
}
```

<a name="token-abilities"></a>
### الـ abilities الخاصة بالـ tokens

يتيح لك Sanctum إسناد «abilities» إلى الـ tokens. وتخدم الـ abilities غرضًا مشابهًا لـ «الـ scopes» في OAuth. ويمكنك تمرير مصفوفة (array) من abilities نصية وسيطًا (argument) ثانيًا إلى الدالة `createToken`:

```php
return $user->createToken('token-name', ['server:update'])->plainTextToken;
```

وعند معالجة طلب (request) وارد مصادَق عليه بواسطة Sanctum، يمكنك تحديد ما إذا كان الـ token يملك ability معيّنة باستخدام الدالتين `tokenCan` أو `tokenCant`:

```php
if ($user->tokenCan('server:update')) {
    // ...
}

if ($user->tokenCant('server:update')) {
    // ...
}
```

<a name="token-ability-middleware"></a>
#### الـ middleware الخاص بـ abilities الـ tokens

يتضمن Sanctum أيضًا اثنين من الـ middleware يمكن استخدامهما للتحقق من أن الطلب (request) الوارد مصادَق عليه باستخدام token مُنحت له ability معيّنة. وللبدء، عرّف الأسماء المستعارة (alias) التالية للـ middleware في الملف `bootstrap/app.php` في تطبيقك:

```php
use Laravel\Sanctum\Http\Middleware\CheckAbilities;
use Laravel\Sanctum\Http\Middleware\CheckForAnyAbility;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->alias([
        'abilities' => CheckAbilities::class,
        'ability' => CheckForAnyAbility::class,
    ]);
})
```

يمكن إسناد الـ middleware `abilities` إلى route للتحقق من أن token الطلب الوارد يملك جميع الـ abilities المدرجة:

```php
Route::get('/orders', function () {
    // Token has both "check-status" and "place-orders" abilities...
})->middleware(['auth:sanctum', 'abilities:check-status,place-orders']);
```

ويمكن إسناد الـ middleware `ability` إلى route للتحقق من أن token الطلب الوارد يملك *ability واحدة على الأقل* من الـ abilities المدرجة:

```php
Route::get('/orders', function () {
    // Token has the "check-status" or "place-orders" ability...
})->middleware(['auth:sanctum', 'ability:check-status,place-orders']);
```

<a name="first-party-ui-initiated-requests"></a>
#### الطلبات الصادرة من واجهة تطبيقك

لتسهيل الأمر، ستُرجع الدالة `tokenCan` دائمًا القيمة `true` إذا كان الطلب (request) الوارد المصادَق عليه صادرًا من تطبيق SPA التابع لك وكنت تستخدم [مصادقة (authentication) SPA](#spa-authentication) المدمجة في Sanctum.

ومع ذلك، لا يعني هذا بالضرورة أن على تطبيقك السماح للمستخدم بتنفيذ الإجراء. فعادةً ستحدد [الـ policies الخاصة بالتفويض (authorization)](/docs/{{version}}/authorization#creating-policies) في تطبيقك ما إذا كان الـ token قد مُنح صلاحية (permission) تنفيذ الـ abilities، وستتحقق كذلك من أن نسخة (instance) المستخدم نفسها مسموح لها بتنفيذ الإجراء.

فمثلًا، إذا تخيلنا تطبيقًا يدير الخوادم (server)، فقد يعني ذلك التحقق من أن الـ token مخوَّل بتحديث الخوادم **وأن** الخادم يخص المستخدم:

```php
return $request->user()->id === $server->user_id &&
       $request->user()->tokenCan('server:update');
```

قد يبدو غريبًا في البداية السماح باستدعاء الدالة `tokenCan` وإرجاعها دائمًا `true` للطلبات الصادرة من واجهة تطبيقك نفسه؛ ومع ذلك فمن المريح أن تفترض دائمًا وجود API token يمكن فحصه عبر الدالة `tokenCan`. وبهذا النهج، يمكنك دائمًا استدعاء الدالة `tokenCan` داخل الـ policies الخاصة بالتفويض في تطبيقك دون القلق بشأن ما إذا كان الطلب قد صدر من واجهة تطبيقك أو من أحد مستهلكي الـ API من الأطراف الخارجية.

<a name="protecting-routes"></a>
### حماية الـ routes

لحماية الـ routes بحيث يجب مصادقة (authentication) جميع الطلبات (request) الواردة، ينبغي إرفاق الـ guard `sanctum` للمصادقة بالـ routes المحمية في ملفي الـ routes `routes/web.php` و`routes/api.php`. وسيضمن هذا الـ guard أن تكون الطلبات الواردة إما طلبات ذات حالة (stateful) مصادَقًا عليها عبر الـ cookies، أو طلبات تحتوي على header يحمل API token صالحًا إذا كان الطلب من طرف خارجي.

قد تتساءل لماذا نقترح مصادقة الـ routes في الملف `routes/web.php` باستخدام الـ guard `sanctum`. تذكّر أن Sanctum سيحاول أولًا مصادقة الطلبات الواردة باستخدام cookie مصادقة الـ session المعتاد في Laravel. وإذا لم يكن cookie المصادقة موجودًا، فسيحاول Sanctum مصادقة الطلب باستخدام token في الـ header `Authorization` للطلب. وإضافة إلى ذلك، فإن مصادقة جميع الطلبات باستخدام Sanctum تضمن أن نتمكن دائمًا من استدعاء الدالة `tokenCan` على نسخة (instance) المستخدم المصادَق عليه حاليًا:

```php
use Illuminate\Http\Request;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="revoking-tokens"></a>
### إلغاء الـ tokens

يمكنك «إلغاء» الـ tokens بحذفها من قاعدة بياناتك باستخدام العلاقة (relationship) `tokens` التي يوفرها الـ trait `Laravel\Sanctum\HasApiTokens`:

```php
// Revoke all tokens...
$user->tokens()->delete();

// Revoke the token that was used to authenticate the current request...
$request->user()->currentAccessToken()->delete();

// Revoke a specific token...
$user->tokens()->where('id', $tokenId)->delete();
```

<a name="token-expiration"></a>
### انتهاء صلاحية الـ tokens

افتراضيًا، لا تنتهي صلاحية الـ tokens الخاصة بـ Sanctum أبدًا ولا يمكن إبطالها إلا عبر [إلغاء الـ tokens](#revoking-tokens). ومع ذلك، إذا أردت ضبط مدة انتهاء صلاحية لـ API tokens في تطبيقك، فيمكنك ذلك عبر خيار الإعدادات `expiration` المعرَّف في ملف الإعدادات `sanctum` في تطبيقك. ويحدد هذا الخيار عدد الدقائق التي تمضي قبل أن يُعدّ الـ token المُصدَر منتهي الصلاحية:

```php
'expiration' => 525600,
```

وإذا أردت تحديد وقت انتهاء صلاحية كل token على حدة، فيمكنك ذلك بتمرير وقت الانتهاء وسيطًا (argument) ثالثًا إلى الدالة `createToken`:

```php
return $user->createToken(
    'token-name', ['*'], now()->plus(weeks: 1)
)->plainTextToken;
```

وإذا ضبطت مدة انتهاء صلاحية للـ tokens في تطبيقك، فقد ترغب أيضًا في [جدولة مهمة](/docs/{{version}}/scheduling) لتقليم (prune) الـ tokens المنتهية الصلاحية في تطبيقك. ولحسن الحظ، يتضمن Sanctum أمر Artisan باسم `sanctum:prune-expired` يمكنك استخدامه لتحقيق ذلك. فمثلًا، يمكنك ضبط مهمة مجدولة لحذف جميع سجلات الـ tokens المنتهية الصلاحية في قاعدة البيانات التي مضى على انتهائها 24 ساعة على الأقل:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('sanctum:prune-expired --hours=24')->daily();
```

<a name="spa-authentication"></a>
## مصادقة SPA

وُجد Sanctum أيضًا لتوفير طريقة بسيطة لمصادقة (authentication) التطبيقات أحادية الصفحة (SPAs) التي تحتاج إلى التواصل مع API مبني على Laravel. وقد توجد هذه التطبيقات في المستودع نفسه الذي يحتوي تطبيق Laravel، أو في مستودع منفصل تمامًا.

ولا يستخدم Sanctum في هذه الميزة أي نوع من الـ tokens. وإنما يستخدم خدمات مصادقة الـ session القائمة على الـ cookies المدمجة في Laravel. ويمنح هذا النهج في المصادقة مزايا الحماية من CSRF ومصادقة الـ session، كما يحمي من تسرّب بيانات اعتماد المصادقة عبر XSS.

> [!WARNING]
> لكي تنجح المصادقة، يجب أن يتشارك تطبيق SPA والـ API النطاق (domain) من المستوى الأعلى نفسه. ومع ذلك، يمكن وضعهما على نطاقات فرعية مختلفة. وإضافة إلى ذلك، ينبغي أن تتأكد من إرسال الـ header `Accept: application/json` والـ header `Referer` أو الـ header `Origin` مع طلبك (request).

<a name="spa-configuration"></a>
### الإعدادات

<a name="configuring-your-first-party-domains"></a>
#### إعداد نطاقات تطبيقك

أولًا، ينبغي أن تحدد النطاقات التي سيرسل منها تطبيق SPA طلباته (request). ويمكنك ضبط هذه النطاقات باستخدام خيار الإعدادات `stateful` في ملف الإعدادات `sanctum`. ويحدد هذا الخيار النطاقات التي ستحافظ على مصادقة (authentication) «ذات حالة» (stateful) باستخدام cookies الـ session في Laravel عند إرسال الطلبات إلى الـ API.

ولمساعدتك في إعداد نطاقات تطبيقك ذات الحالة، يوفّر Sanctum دالتين مساعدتين (helper function) يمكنك تضمينهما في الإعدادات. الأولى، `Sanctum::currentApplicationUrlWithPort()`، تُرجع رابط URL الحالي للتطبيق من متغير البيئة (environment variable) `APP_URL`. والثانية، `Sanctum::currentRequestHost()`، تحقن عنصرًا نائبًا (placeholder) في قائمة النطاقات ذات الحالة، يُستبدل وقت التشغيل (runtime) بمضيف (host) الطلب الحالي، بحيث تُعدّ جميع الطلبات ذات النطاق نفسه ذات حالة.

> [!WARNING]
> إذا كنت تصل إلى تطبيقك عبر رابط URL يتضمن منفذًا (`127.0.0.1:8000`)، فتأكد من تضمين رقم المنفذ مع النطاق.

<a name="sanctum-middleware"></a>
#### الـ middleware الخاص بـ Sanctum

بعد ذلك، ينبغي أن تُعلم Laravel بأن الطلبات (request) الواردة من تطبيق SPA الخاص بك يمكنها المصادقة (authentication) باستخدام cookies الـ session في Laravel، مع الاستمرار في السماح للطلبات الصادرة من أطراف خارجية أو من تطبيقات الجوال بالمصادقة باستخدام API tokens. ويمكن تحقيق ذلك بسهولة باستدعاء الـ middleware `statefulApi` في الملف `bootstrap/app.php` في تطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->statefulApi();
})
```

<a name="cors-and-cookies"></a>
#### CORS والـ cookies

إذا واجهت مشكلة في المصادقة (authentication) مع تطبيقك من تطبيق SPA يعمل على نطاق فرعي منفصل، فمن المرجح أنك أخطأت في ضبط إعدادات CORS (مشاركة الموارد عبر الأصول المختلفة) أو إعدادات cookies الـ session.

لا يُنشر ملف الإعدادات `config/cors.php` افتراضيًا. وإذا احتجت إلى تخصيص خيارات CORS في Laravel، فينبغي أن تنشر ملف الإعدادات الكامل `cors` باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish cors
```

بعد ذلك، تأكد من أن إعدادات CORS في تطبيقك تُرجع الـ header `Access-Control-Allow-Credentials` بالقيمة `True`. ويمكن تحقيق ذلك بضبط الخيار `supports_credentials` على `true` في ملف الإعدادات `config/cors.php` في تطبيقك.

وإضافة إلى ذلك، ينبغي تفعيل الخيارين `withCredentials` و`withXSRFToken` في نسخة (instance) `axios` العامة في تطبيقك. ويمكن فعل ذلك في الملف `resources/js/app.js`. وإذا كنت لا تستخدم Axios لإجراء طلبات (request) HTTP من واجهتك الأمامية، فينبغي أن تجري الإعداد المكافئ في عميل (client) HTTP الخاص بك:

```js
axios.defaults.withCredentials = true;
axios.defaults.withXSRFToken = true;
```

وأخيرًا، تأكد من أن إعدادات نطاق cookies الـ session في تطبيقك تدعم أي نطاق فرعي من نطاقك الجذر. ويمكنك تحقيق ذلك بإضافة `.` في بداية النطاق في ملف الإعدادات `config/session.php` في تطبيقك:

```php
'domain' => '.domain.com',
```

<a name="spa-authenticating"></a>
### المصادقة

<a name="csrf-protection"></a>
#### الحماية من CSRF

لمصادقة (authentication) تطبيق SPA، ينبغي أن ترسل صفحة «تسجيل الدخول» في تطبيق SPA أولًا طلبًا (request) إلى الـ endpoint `/sanctum/csrf-cookie` لتهيئة الحماية من CSRF للتطبيق:

```js
axios.get('/sanctum/csrf-cookie').then(response => {
    // Login...
});
```

أثناء هذا الطلب، سيضبط Laravel cookie باسم `XSRF-TOKEN` يحتوي على الـ CSRF token الحالي. وينبغي بعد ذلك فك ترميز هذا الـ token (URL decode) وتمريره في الـ header `X-XSRF-TOKEN` في الطلبات اللاحقة، وهو ما تفعله بعض مكتبات عملاء (client) HTTP تلقائيًا، مثل Axios وAngular HttpClient. وإذا لم تضبط مكتبة HTTP في JavaScript لديك القيمة نيابةً عنك، فسيتعين عليك ضبط الـ header `X-XSRF-TOKEN` يدويًا لتطابق القيمة بعد فك ترميزها من الـ cookie `XSRF-TOKEN` الذي يضبطه هذا الـ route.

<a name="logging-in"></a>
#### تسجيل الدخول

بعد تهيئة الحماية من CSRF، ينبغي أن ترسل طلب (request) `POST` إلى الـ route `/login` في تطبيق Laravel. ويمكن [تنفيذ هذا الـ route يدويًا](/docs/{{version}}/authentication#authenticating-users) أو باستخدام package مصادقة (authentication) بلا واجهة (headless) مثل [Laravel Fortify](/docs/{{version}}/fortify).

وإذا نجح طلب تسجيل الدخول، فستصبح مصادَقًا عليك، وستُصادَق الطلبات اللاحقة إلى الـ routes في تطبيقك تلقائيًا عبر cookie الـ session الذي أصدره تطبيق Laravel لعميلك (client). وإضافة إلى ذلك، بما أن تطبيقك أرسل أصلًا طلبًا إلى الـ route `/sanctum/csrf-cookie`، فينبغي أن تحظى الطلبات اللاحقة بالحماية من CSRF تلقائيًا ما دام عميل HTTP في JavaScript يرسل قيمة الـ cookie `XSRF-TOKEN` في الـ header `X-XSRF-TOKEN`.

وبالطبع، إذا انتهى الـ session الخاص بالمستخدم بسبب عدم النشاط، فقد تتلقى الطلبات اللاحقة إلى تطبيق Laravel استجابة (response) خطأ HTTP برمز 401 أو 419. وفي هذه الحالة، ينبغي أن تعمل redirect للمستخدم إلى صفحة تسجيل الدخول في تطبيق SPA.

وبما أن هذا النهج في مصادقة SPA يعتمد على الـ session، فيمكنك استخدام خدمات المصادقة القياسية في Laravel، بما فيها وظيفة [«تذكّرني»](/docs/{{version}}/authentication#remembering-users).

> [!WARNING]
> لك حرية كتابة الـ endpoint `/login` الخاص بك؛ ومع ذلك ينبغي أن تتأكد من أنه يصادق المستخدم باستخدام [خدمات المصادقة القياسية القائمة على الـ session التي يوفرها Laravel](/docs/{{version}}/authentication#authenticating-users). وعادةً يعني ذلك استخدام الـ guard `web` للمصادقة.

<a name="protecting-spa-routes"></a>
### حماية الـ routes

لحماية الـ routes بحيث يجب مصادقة (authentication) جميع الطلبات (request) الواردة، ينبغي إرفاق الـ guard `sanctum` للمصادقة بالـ routes الخاصة بـ API في الملف `routes/api.php`. وسيضمن هذا الـ guard أن تكون الطلبات الواردة إما طلبات ذات حالة (stateful) مصادَقًا عليها من تطبيق SPA الخاص بك، أو طلبات تحتوي على header يحمل API token صالحًا إذا كان الطلب من طرف خارجي:

```php
use Illuminate\Http\Request;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="authorizing-private-broadcast-channels"></a>
### تفويض الـ broadcast channels الخاصة

إذا كان تطبيق SPA يحتاج إلى المصادقة (authentication) مع [الـ private / presence broadcast channels](/docs/{{version}}/broadcasting#authorizing-channels)، فينبغي أن تحذف العنصر `channels` من الدالة `withRouting` في الملف `bootstrap/app.php` في تطبيقك. وبدلًا من ذلك، استدعِ الدالة `withBroadcasting` لتتمكن من تحديد الـ middleware الصحيح للـ routes الخاصة بالـ broadcasting في تطبيقك:

```php
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        // ...
    )
    ->withBroadcasting(
        __DIR__.'/../routes/channels.php',
        ['prefix' => 'api', 'middleware' => ['api', 'auth:sanctum']],
    )
    ->create();
```

بعد ذلك، لكي تنجح طلبات (request) التفويض (authorization) من Pusher، ستحتاج إلى توفير `authorizer` مخصص لـ Pusher عند تهيئة [Laravel Echo](/docs/{{version}}/broadcasting#client-side-installation). ويتيح ذلك لتطبيقك ضبط Pusher لاستخدام نسخة (instance) `axios` [المضبوطة ضبطًا صحيحًا للطلبات عبر النطاقات المختلفة](#cors-and-cookies):

```js
window.Echo = new Echo({
    broadcaster: "pusher",
    cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
    encrypted: true,
    key: import.meta.env.VITE_PUSHER_APP_KEY,
    authorizer: (channel, options) => {
        return {
            authorize: (socketId, callback) => {
                axios.post('/api/broadcasting/auth', {
                    socket_id: socketId,
                    channel_name: channel.name
                })
                .then(response => {
                    callback(false, response.data);
                })
                .catch(error => {
                    callback(true, error);
                });
            }
        };
    },
})
```

<a name="mobile-application-authentication"></a>
## مصادقة تطبيقات الجوال

يمكنك أيضًا استخدام tokens Sanctum لمصادقة (authentication) طلبات (request) تطبيق الجوال الخاص بك إلى الـ API. وعملية مصادقة طلبات تطبيقات الجوال مشابهة لمصادقة طلبات API من الأطراف الخارجية؛ إلا أن هناك فروقًا صغيرة في طريقة إصدار الـ API tokens.

<a name="issuing-mobile-api-tokens"></a>
### إصدار الـ API tokens

للبدء، أنشئ route يقبل البريد الإلكتروني / اسم المستخدم وكلمة المرور واسم الجهاز، ثم يستبدل بهذه البيانات token Sanctum جديدًا. و«اسم الجهاز» الممرَّر إلى هذا الـ endpoint غرضه التعريف فقط، ويمكن أن يكون أي قيمة تريدها. وبصورة عامة، ينبغي أن تكون قيمة اسم الجهاز اسمًا يتعرف عليه المستخدم، مثل «iPhone 17 الخاص بـ Nuno».

وعادةً سترسل طلبًا (request) إلى endpoint الـ tokens من شاشة «تسجيل الدخول» في تطبيق الجوال. وسيرجع الـ endpoint API token بصيغته النصية الصريحة، ويمكن بعد ذلك تخزينه على الجهاز المحمول واستخدامه لإجراء طلبات API إضافية:

```php
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

Route::post('/sanctum/token', function (Request $request) {
    $request->validate([
        'email' => 'required|email',
        'password' => 'required',
        'device_name' => 'required',
    ]);

    $user = User::where('email', $request->email)->first();

    if (! $user || ! Hash::check($request->password, $user->password)) {
        throw ValidationException::withMessages([
            'email' => ['The provided credentials are incorrect.'],
        ]);
    }

    return $user->createToken($request->device_name)->plainTextToken;
});
```

وعندما يستخدم تطبيق الجوال الـ token لإجراء طلب API إلى تطبيقك، ينبغي أن يمرّره في الـ header `Authorization` بوصفه `Bearer` token.

> [!NOTE]
> عند إصدار الـ tokens لتطبيق جوال، يمكنك أيضًا تحديد [الـ abilities الخاصة بالـ tokens](#token-abilities).

<a name="protecting-mobile-api-routes"></a>
### حماية الـ routes

كما سبق ذكره، يمكنك حماية الـ routes بحيث يجب مصادقة (authentication) جميع الطلبات (request) الواردة، بإرفاق الـ guard `sanctum` للمصادقة بالـ routes:

```php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="revoking-mobile-api-tokens"></a>
### إلغاء الـ tokens

للسماح للمستخدمين بإلغاء API tokens الصادرة للأجهزة المحمولة، يمكنك عرضها بأسمائها، مع زر «إلغاء» (Revoke)، في جزء «إعدادات الحساب» من واجهة تطبيق الويب. وعندما ينقر المستخدم على زر «إلغاء»، يمكنك حذف الـ token من قاعدة البيانات. وتذكّر أنه يمكنك الوصول إلى API tokens المستخدم عبر العلاقة (relationship) `tokens` التي يوفرها الـ trait `Laravel\Sanctum\HasApiTokens`:

```php
// Revoke all tokens...
$user->tokens()->delete();

// Revoke a specific token...
$user->tokens()->where('id', $tokenId)->delete();
```

<a name="testing"></a>
## الاختبار

أثناء الاختبار، يمكن استخدام الدالة `Sanctum::actingAs` لمصادقة (authentication) مستخدم وتحديد الـ abilities التي ينبغي منحها للـ token الخاص به:

```php tab=Pest
use App\Models\User;
use Laravel\Sanctum\Sanctum;

test('task list can be retrieved', function () {
    Sanctum::actingAs(
        User::factory()->create(),
        ['view-tasks']
    );

    $response = $this->get('/api/task');

    $response->assertOk();
});
```

```php tab=PHPUnit
use App\Models\User;
use Laravel\Sanctum\Sanctum;

public function test_task_list_can_be_retrieved(): void
{
    Sanctum::actingAs(
        User::factory()->create(),
        ['view-tasks']
    );

    $response = $this->get('/api/task');

    $response->assertOk();
}
```

وإذا أردت منح الـ token جميع الـ abilities، فينبغي أن تضمّن `*` في قائمة الـ abilities الممرَّرة إلى الدالة `actingAs`:

```php
Sanctum::actingAs(
    User::factory()->create(),
    ['*']
);
```
