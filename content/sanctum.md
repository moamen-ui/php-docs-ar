# Laravel Sanctum

- [مقدمة](#introduction)
    - [كيف يعمل](#how-it-works)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [تجاوز النماذج الافتراضية](#overriding-default-models)
- [مصادقة رموز API](#api-token-authentication)
    - [إصدار رموز API](#issuing-api-tokens)
    - [قدرات الرموز](#token-abilities)
    - [حماية المسارات](#protecting-routes)
    - [إلغاء الرموز](#revoking-tokens)
    - [انتهاء صلاحية الرموز](#token-expiration)
- [مصادقة SPA](#spa-authentication)
    - [الإعدادات](#spa-configuration)
    - [المصادقة](#spa-authenticating)
    - [حماية المسارات](#protecting-spa-routes)
    - [تفويض قنوات البث الخاصة](#authorizing-private-broadcast-channels)
- [مصادقة تطبيقات الجوال](#mobile-application-authentication)
    - [إصدار رموز API](#issuing-mobile-api-tokens)
    - [حماية المسارات](#protecting-mobile-api-routes)
    - [إلغاء الرموز](#revoking-mobile-api-tokens)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Sanctum](https://github.com/laravel/sanctum) نظام مصادقة (authentication) خفيف الوزن للتطبيقات أحادية الصفحة (SPAs)، وتطبيقات الجوال، وواجهات API البسيطة القائمة على الرموز (tokens). ويتيح Sanctum لكل مستخدم في تطبيقك إنشاء عدة رموز API لحسابه. ويمكن منح هذه الرموز قدرات (abilities) / نطاقات (scopes) تحدّد الإجراءات المسموح للرموز بتنفيذها.

<a name="how-it-works"></a>
### كيف يعمل

وُجد Laravel Sanctum لحل مشكلتين منفصلتين. لنناقش كلًا منهما قبل التعمق في المكتبة.

<a name="how-it-works-api-tokens"></a>
#### رموز API

أولًا، Sanctum حزمة بسيطة يمكنك استخدامها لإصدار رموز API لمستخدميك دون تعقيد OAuth. وهذه الميزة مستوحاة من GitHub وتطبيقات أخرى تصدر «رموز الوصول الشخصية» (personal access tokens). فعلى سبيل المثال، تخيّل أن «إعدادات الحساب» في تطبيقك تتضمن شاشة يمكن للمستخدم من خلالها إنشاء رمز API لحسابه. يمكنك استخدام Sanctum لإنشاء هذه الرموز وإدارتها. وعادةً تكون مدة صلاحية هذه الرموز طويلة جدًا (سنوات)، لكن يمكن للمستخدم إلغاؤها يدويًا في أي وقت.

يوفّر Laravel Sanctum هذه الميزة بتخزين رموز API الخاصة بالمستخدمين في جدول واحد في قاعدة البيانات، وبمصادقة طلبات HTTP الواردة عبر الترويسة `Authorization` التي ينبغي أن تحتوي على رمز API صالح.

<a name="how-it-works-spa-authentication"></a>
#### مصادقة SPA

ثانيًا، وُجد Sanctum لتوفير طريقة بسيطة لمصادقة التطبيقات أحادية الصفحة (SPAs) التي تحتاج إلى التواصل مع API مبني على Laravel. وقد توجد هذه التطبيقات في المستودع نفسه الذي يحتوي تطبيق Laravel، أو في مستودع منفصل تمامًا، كتطبيق SPA منشأ باستخدام Next.js أو Nuxt.

ولا يستخدم Sanctum في هذه الميزة أي نوع من الرموز. وإنما يستخدم خدمات مصادقة الجلسة (session) القائمة على ملفات تعريف الارتباط (cookies) المدمجة في Laravel. وعادةً يستخدم Sanctum حارس (guard) المصادقة `web` في Laravel لتحقيق ذلك. وهذا يمنح مزايا الحماية من CSRF ومصادقة الجلسة، كما يحمي من تسرّب بيانات اعتماد المصادقة عبر XSS.

لا يحاول Sanctum المصادقة باستخدام ملفات تعريف الارتباط إلا عندما يكون الطلب الوارد صادرًا من واجهة SPA الأمامية الخاصة بك. وعندما يفحص Sanctum طلب HTTP واردًا، فإنه يتحقق أولًا من وجود ملف تعريف ارتباط للمصادقة، وإذا لم يجده فسيفحص الترويسة `Authorization` بحثًا عن رمز API صالح.

> [!NOTE]
> لا بأس إطلاقًا في استخدام Sanctum لمصادقة رموز API فقط أو لمصادقة SPA فقط. فاستخدامك Sanctum لا يعني أنك مضطر إلى استخدام الميزتين اللتين يقدمهما معًا.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Sanctum عبر أمر Artisan `install:api`:

```shell
php artisan install:api
```

بعد ذلك، إذا كنت تنوي استخدام Sanctum لمصادقة SPA، فراجع قسم [مصادقة SPA](#spa-authentication) في هذا التوثيق.

<a name="configuration"></a>
## الإعدادات

<a name="overriding-default-models"></a>
### تجاوز النماذج الافتراضية

مع أن ذلك غير مطلوب عادةً، يمكنك توسيع النموذج `PersonalAccessToken` الذي يستخدمه Sanctum داخليًا:

```php
use Laravel\Sanctum\PersonalAccessToken as SanctumPersonalAccessToken;

class PersonalAccessToken extends SanctumPersonalAccessToken
{
    // ...
}
```

بعد ذلك، يمكنك توجيه Sanctum إلى استخدام نموذجك المخصص عبر التابع `usePersonalAccessTokenModel` الذي يوفره Sanctum. وعادةً ينبغي استدعاء هذا التابع في التابع `boot` في الملف `AppServiceProvider` الخاص بتطبيقك:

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
## مصادقة رموز API

> [!NOTE]
> لا ينبغي استخدام رموز API لمصادقة تطبيق SPA التابع لك (first-party). استخدم بدلًا من ذلك [ميزات مصادقة SPA](#spa-authentication) المدمجة في Sanctum.

<a name="issuing-api-tokens"></a>
### إصدار رموز API

يتيح لك Sanctum إصدار رموز API / رموز وصول شخصية يمكن استخدامها لمصادقة طلبات API إلى تطبيقك. وعند إجراء الطلبات باستخدام رموز API، ينبغي تضمين الرمز في الترويسة `Authorization` بوصفه رمز `Bearer`.

وللبدء في إصدار الرموز للمستخدمين، ينبغي أن يستخدم نموذج User لديك السمة (trait) `Laravel\Sanctum\HasApiTokens`:

```php
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}
```

لإصدار رمز، يمكنك استخدام التابع `createToken`. ويُرجع هذا التابع نسخة من `Laravel\Sanctum\NewAccessToken`. وتُجزَّأ رموز API باستخدام تجزئة SHA-256 قبل تخزينها في قاعدة بياناتك، لكن يمكنك الوصول إلى القيمة النصية الصريحة للرمز عبر الخاصية `plainTextToken` في نسخة `NewAccessToken`. وينبغي عرض هذه القيمة للمستخدم فور إنشاء الرمز:

```php
use Illuminate\Http\Request;

Route::post('/tokens/create', function (Request $request) {
    $token = $request->user()->createToken($request->token_name);

    return ['token' => $token->plainTextToken];
});
```

يمكنك الوصول إلى جميع رموز المستخدم عبر علاقة Eloquent المسماة `tokens` التي توفرها السمة (trait) `HasApiTokens`:

```php
foreach ($user->tokens as $token) {
    // ...
}
```

<a name="token-abilities"></a>
### قدرات الرموز

يتيح لك Sanctum إسناد «قدرات» (abilities) إلى الرموز. وتخدم القدرات غرضًا مشابهًا لـ «النطاقات» (scopes) في OAuth. ويمكنك تمرير مصفوفة من القدرات النصية وسيطًا ثانيًا إلى التابع `createToken`:

```php
return $user->createToken('token-name', ['server:update'])->plainTextToken;
```

وعند معالجة طلب وارد صودق عليه بواسطة Sanctum، يمكنك تحديد ما إذا كان الرمز يملك قدرة معيّنة باستخدام التابع `tokenCan` أو `tokenCant`:

```php
if ($user->tokenCan('server:update')) {
    // ...
}

if ($user->tokenCant('server:update')) {
    // ...
}
```

<a name="token-ability-middleware"></a>
#### البرمجيات الوسيطة لقدرات الرموز

يتضمن Sanctum أيضًا برمجيتين وسيطتين (middleware) يمكن استخدامهما للتحقق من أن الطلب الوارد مصادَق عليه برمز مُنحت له قدرة معيّنة. وللبدء، عرّف الأسماء المستعارة (aliases) التالية للبرمجيات الوسيطة في الملف `bootstrap/app.php` في تطبيقك:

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

يمكن إسناد البرمجية الوسيطة `abilities` إلى مسار (route) للتحقق من أن رمز الطلب الوارد يملك جميع القدرات المدرجة:

```php
Route::get('/orders', function () {
    // Token has both "check-status" and "place-orders" abilities...
})->middleware(['auth:sanctum', 'abilities:check-status,place-orders']);
```

ويمكن إسناد البرمجية الوسيطة `ability` إلى مسار للتحقق من أن رمز الطلب الوارد يملك *قدرة واحدة على الأقل* من القدرات المدرجة:

```php
Route::get('/orders', function () {
    // Token has the "check-status" or "place-orders" ability...
})->middleware(['auth:sanctum', 'ability:check-status,place-orders']);
```

<a name="first-party-ui-initiated-requests"></a>
#### الطلبات الصادرة من واجهة تطبيقك

لتسهيل الأمر، سيُرجع التابع `tokenCan` دائمًا القيمة `true` إذا كان الطلب الوارد المصادَق عليه صادرًا من تطبيق SPA التابع لك وكنت تستخدم [مصادقة SPA](#spa-authentication) المدمجة في Sanctum.

ومع ذلك، لا يعني هذا بالضرورة أن على تطبيقك السماح للمستخدم بتنفيذ الإجراء. فعادةً ستحدد [سياسات التفويض](/docs/{{version}}/authorization#creating-policies) (authorization policies) في تطبيقك ما إذا كان الرمز قد مُنح صلاحية تنفيذ القدرات، وستتحقق كذلك من أن نسخة المستخدم نفسها مسموح لها بتنفيذ الإجراء.

فمثلًا، إذا تخيلنا تطبيقًا يدير الخوادم، فقد يعني ذلك التحقق من أن الرمز مخوَّل بتحديث الخوادم **وأن** الخادم يخص المستخدم:

```php
return $request->user()->id === $server->user_id &&
       $request->user()->tokenCan('server:update');
```

قد يبدو غريبًا في البداية السماح باستدعاء التابع `tokenCan` وإرجاعه دائمًا `true` للطلبات الصادرة من واجهة تطبيقك نفسه؛ ومع ذلك فمن المريح أن تفترض دائمًا وجود رمز API يمكن فحصه عبر التابع `tokenCan`. وبهذا النهج، يمكنك دائمًا استدعاء التابع `tokenCan` داخل سياسات التفويض في تطبيقك دون القلق بشأن ما إذا كان الطلب قد صدر من واجهة تطبيقك أو من أحد مستهلكي API الخاص بك من الأطراف الخارجية.

<a name="protecting-routes"></a>
### حماية المسارات

لحماية المسارات بحيث يجب مصادقة جميع الطلبات الواردة، ينبغي إرفاق حارس المصادقة `sanctum` بالمسارات المحمية في ملفي المسارات `routes/web.php` و`routes/api.php`. وسيضمن هذا الحارس أن تكون الطلبات الواردة إما طلبات ذات حالة (stateful) مصادَقًا عليها عبر ملفات تعريف الارتباط، أو طلبات تحتوي على ترويسة رمز API صالحة إذا كان الطلب من طرف خارجي.

قد تتساءل لماذا نقترح مصادقة المسارات في الملف `routes/web.php` باستخدام الحارس `sanctum`. تذكّر أن Sanctum سيحاول أولًا مصادقة الطلبات الواردة باستخدام ملف تعريف ارتباط مصادقة الجلسة المعتاد في Laravel. وإذا لم يكن ملف تعريف الارتباط هذا موجودًا، فسيحاول Sanctum مصادقة الطلب باستخدام رمز في الترويسة `Authorization` للطلب. وإضافة إلى ذلك، فإن مصادقة جميع الطلبات باستخدام Sanctum تضمن أن نتمكن دائمًا من استدعاء التابع `tokenCan` على نسخة المستخدم المصادَق عليه حاليًا:

```php
use Illuminate\Http\Request;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="revoking-tokens"></a>
### إلغاء الرموز

يمكنك «إلغاء» الرموز بحذفها من قاعدة بياناتك باستخدام العلاقة `tokens` التي توفرها السمة (trait) `Laravel\Sanctum\HasApiTokens`:

```php
// Revoke all tokens...
$user->tokens()->delete();

// Revoke the token that was used to authenticate the current request...
$request->user()->currentAccessToken()->delete();

// Revoke a specific token...
$user->tokens()->where('id', $tokenId)->delete();
```

<a name="token-expiration"></a>
### انتهاء صلاحية الرموز

افتراضيًا، لا تنتهي صلاحية رموز Sanctum أبدًا ولا يمكن إبطالها إلا عبر [إلغاء الرمز](#revoking-tokens). ومع ذلك، إذا أردت ضبط مدة انتهاء صلاحية لرموز API في تطبيقك، فيمكنك ذلك عبر خيار الإعدادات `expiration` المعرَّف في ملف الإعدادات `sanctum` في تطبيقك. ويحدد هذا الخيار عدد الدقائق التي تمضي قبل أن يُعدّ الرمز المُصدَر منتهي الصلاحية:

```php
'expiration' => 525600,
```

وإذا أردت تحديد وقت انتهاء صلاحية كل رمز على حدة، فيمكنك ذلك بتمرير وقت الانتهاء وسيطًا ثالثًا إلى التابع `createToken`:

```php
return $user->createToken(
    'token-name', ['*'], now()->plus(weeks: 1)
)->plainTextToken;
```

وإذا ضبطت مدة انتهاء صلاحية للرموز في تطبيقك، فقد ترغب أيضًا في [جدولة مهمة](/docs/{{version}}/scheduling) لتقليم (prune) الرموز المنتهية الصلاحية في تطبيقك. ولحسن الحظ، يتضمن Sanctum أمر Artisan باسم `sanctum:prune-expired` يمكنك استخدامه لتحقيق ذلك. فمثلًا، يمكنك ضبط مهمة مجدولة لحذف جميع سجلات الرموز المنتهية الصلاحية في قاعدة البيانات التي مضى على انتهائها 24 ساعة على الأقل:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('sanctum:prune-expired --hours=24')->daily();
```

<a name="spa-authentication"></a>
## مصادقة SPA

وُجد Sanctum أيضًا لتوفير طريقة بسيطة لمصادقة التطبيقات أحادية الصفحة (SPAs) التي تحتاج إلى التواصل مع API مبني على Laravel. وقد توجد هذه التطبيقات في المستودع نفسه الذي يحتوي تطبيق Laravel، أو في مستودع منفصل تمامًا.

ولا يستخدم Sanctum في هذه الميزة أي نوع من الرموز. وإنما يستخدم خدمات مصادقة الجلسة القائمة على ملفات تعريف الارتباط المدمجة في Laravel. ويمنح هذا النهج في المصادقة مزايا الحماية من CSRF ومصادقة الجلسة، كما يحمي من تسرّب بيانات اعتماد المصادقة عبر XSS.

> [!WARNING]
> لكي تنجح المصادقة، يجب أن يتشارك تطبيق SPA وAPI النطاق (domain) من المستوى الأعلى نفسه. ومع ذلك، يمكن وضعهما على نطاقات فرعية مختلفة. وإضافة إلى ذلك، ينبغي أن تتأكد من إرسال الترويسة `Accept: application/json` مع إحدى الترويستين `Referer` أو `Origin` في طلبك.

<a name="spa-configuration"></a>
### الإعدادات

<a name="configuring-your-first-party-domains"></a>
#### إعداد نطاقات تطبيقك

أولًا، ينبغي أن تحدد النطاقات التي سيرسل منها تطبيق SPA طلباته. ويمكنك ضبط هذه النطاقات باستخدام خيار الإعدادات `stateful` في ملف الإعدادات `sanctum`. ويحدد هذا الخيار النطاقات التي ستحافظ على مصادقة «ذات حالة» (stateful) باستخدام ملفات تعريف ارتباط جلسة Laravel عند إرسال الطلبات إلى API الخاص بك.

ولمساعدتك في إعداد نطاقات تطبيقك ذات الحالة، يوفّر Sanctum دالتين مساعدتين يمكنك تضمينهما في الإعدادات. الأولى، `Sanctum::currentApplicationUrlWithPort()`، تُرجع رابط URL الحالي للتطبيق من متغير البيئة `APP_URL`. والثانية، `Sanctum::currentRequestHost()`، تحقن عنصرًا نائبًا (placeholder) في قائمة النطاقات ذات الحالة، يُستبدل وقت التشغيل بمضيف (host) الطلب الحالي، بحيث تُعدّ جميع الطلبات ذات النطاق نفسه ذات حالة.

> [!WARNING]
> إذا كنت تصل إلى تطبيقك عبر رابط URL يتضمن منفذًا (`127.0.0.1:8000`)، فتأكد من تضمين رقم المنفذ مع النطاق.

<a name="sanctum-middleware"></a>
#### البرمجية الوسيطة لـSanctum

بعد ذلك، ينبغي أن تُعلم Laravel بأن الطلبات الواردة من تطبيق SPA الخاص بك يمكنها المصادقة باستخدام ملفات تعريف ارتباط جلسة Laravel، مع الاستمرار في السماح للطلبات الصادرة من أطراف خارجية أو من تطبيقات الجوال بالمصادقة باستخدام رموز API. ويمكن تحقيق ذلك بسهولة باستدعاء التابع `statefulApi` الخاص بالبرمجيات الوسيطة في الملف `bootstrap/app.php` في تطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->statefulApi();
})
```

<a name="cors-and-cookies"></a>
#### CORS وملفات تعريف الارتباط

إذا واجهت مشكلة في المصادقة مع تطبيقك من تطبيق SPA يعمل على نطاق فرعي منفصل، فمن المرجح أنك أخطأت في ضبط إعدادات CORS (مشاركة الموارد عبر الأصول المختلفة) أو إعدادات ملف تعريف ارتباط الجلسة.

لا يُنشر ملف الإعدادات `config/cors.php` افتراضيًا. وإذا احتجت إلى تخصيص خيارات CORS في Laravel، فينبغي أن تنشر ملف الإعدادات الكامل `cors` باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish cors
```

بعد ذلك، تأكد من أن إعدادات CORS في تطبيقك تُرجع الترويسة `Access-Control-Allow-Credentials` بالقيمة `True`. ويمكن تحقيق ذلك بضبط الخيار `supports_credentials` على `true` في ملف الإعدادات `config/cors.php` في تطبيقك.

وإضافة إلى ذلك، ينبغي تفعيل الخيارين `withCredentials` و`withXSRFToken` في نسخة `axios` العامة في تطبيقك. ويمكن فعل ذلك في الملف `resources/js/app.js`. وإذا كنت لا تستخدم Axios لإجراء طلبات HTTP من واجهتك الأمامية، فينبغي أن تجري الإعداد المكافئ في عميل HTTP الخاص بك:

```js
axios.defaults.withCredentials = true;
axios.defaults.withXSRFToken = true;
```

وأخيرًا، تأكد من أن إعدادات نطاق ملف تعريف ارتباط الجلسة في تطبيقك تدعم أي نطاق فرعي من نطاقك الجذر. ويمكنك تحقيق ذلك بإضافة `.` في بداية النطاق في ملف الإعدادات `config/session.php` في تطبيقك:

```php
'domain' => '.domain.com',
```

<a name="spa-authenticating"></a>
### المصادقة

<a name="csrf-protection"></a>
#### الحماية من CSRF

لمصادقة تطبيق SPA، ينبغي أن ترسل صفحة «تسجيل الدخول» في تطبيق SPA أولًا طلبًا إلى نقطة النهاية (endpoint) `/sanctum/csrf-cookie` لتهيئة الحماية من CSRF للتطبيق:

```js
axios.get('/sanctum/csrf-cookie').then(response => {
    // Login...
});
```

أثناء هذا الطلب، سيضبط Laravel ملف تعريف ارتباط باسم `XSRF-TOKEN` يحتوي على رمز CSRF الحالي. وينبغي بعد ذلك فك ترميز هذا الرمز (URL decode) وتمريره في الترويسة `X-XSRF-TOKEN` في الطلبات اللاحقة، وهو ما تفعله بعض مكتبات عملاء HTTP تلقائيًا، مثل Axios وAngular HttpClient. وإذا لم تضبط مكتبة HTTP في JavaScript لديك القيمة نيابةً عنك، فسيتعين عليك ضبط الترويسة `X-XSRF-TOKEN` يدويًا لتطابق القيمة بعد فك ترميزها من ملف تعريف الارتباط `XSRF-TOKEN` الذي يضبطه هذا المسار.

<a name="logging-in"></a>
#### تسجيل الدخول

بعد تهيئة الحماية من CSRF، ينبغي أن ترسل طلب `POST` إلى المسار `/login` في تطبيق Laravel. ويمكن [تنفيذ هذا المسار يدويًا](/docs/{{version}}/authentication#authenticating-users) أو باستخدام حزمة مصادقة بلا واجهة (headless) مثل [Laravel Fortify](/docs/{{version}}/fortify).

وإذا نجح طلب تسجيل الدخول، فستصبح مصادَقًا عليك، وستُصادَق الطلبات اللاحقة إلى مسارات تطبيقك تلقائيًا عبر ملف تعريف ارتباط الجلسة الذي أصدره تطبيق Laravel لعميلك. وإضافة إلى ذلك، بما أن تطبيقك أرسل أصلًا طلبًا إلى المسار `/sanctum/csrf-cookie`، فينبغي أن تحظى الطلبات اللاحقة بالحماية من CSRF تلقائيًا ما دام عميل HTTP في JavaScript يرسل قيمة ملف تعريف الارتباط `XSRF-TOKEN` في الترويسة `X-XSRF-TOKEN`.

وبالطبع، إذا انتهت جلسة المستخدم بسبب عدم النشاط، فقد تتلقى الطلبات اللاحقة إلى تطبيق Laravel استجابة خطأ HTTP برمز 401 أو 419. وفي هذه الحالة، ينبغي أن تعيد توجيه المستخدم إلى صفحة تسجيل الدخول في تطبيق SPA.

وبما أن هذا النهج في مصادقة SPA يعتمد على الجلسة، فيمكنك استخدام خدمات المصادقة القياسية في Laravel، بما فيها وظيفة [«تذكّرني»](/docs/{{version}}/authentication#remembering-users).

> [!WARNING]
> لك حرية كتابة نقطة النهاية `/login` الخاصة بك؛ ومع ذلك ينبغي أن تتأكد من أنها تصادق المستخدم باستخدام [خدمات المصادقة القياسية القائمة على الجلسة التي يوفرها Laravel](/docs/{{version}}/authentication#authenticating-users). وعادةً يعني ذلك استخدام حارس المصادقة `web`.

<a name="protecting-spa-routes"></a>
### حماية المسارات

لحماية المسارات بحيث يجب مصادقة جميع الطلبات الواردة، ينبغي إرفاق حارس المصادقة `sanctum` بمسارات API في الملف `routes/api.php`. وسيضمن هذا الحارس أن تكون الطلبات الواردة إما طلبات ذات حالة مصادَقًا عليها من تطبيق SPA الخاص بك، أو طلبات تحتوي على ترويسة رمز API صالحة إذا كان الطلب من طرف خارجي:

```php
use Illuminate\Http\Request;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="authorizing-private-broadcast-channels"></a>
### تفويض قنوات البث الخاصة

إذا كان تطبيق SPA يحتاج إلى المصادقة مع [قنوات البث الخاصة / قنوات الحضور](/docs/{{version}}/broadcasting#authorizing-channels) (private / presence broadcast channels)، فينبغي أن تحذف العنصر `channels` من التابع `withRouting` في الملف `bootstrap/app.php` في تطبيقك. وبدلًا من ذلك، استدعِ التابع `withBroadcasting` لتتمكن من تحديد البرمجية الوسيطة الصحيحة لمسارات البث في تطبيقك:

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

بعد ذلك، لكي تنجح طلبات التفويض من Pusher، ستحتاج إلى توفير `authorizer` مخصص لـPusher عند تهيئة [Laravel Echo](/docs/{{version}}/broadcasting#client-side-installation). ويتيح ذلك لتطبيقك ضبط Pusher لاستخدام نسخة `axios` [المضبوطة ضبطًا صحيحًا للطلبات عبر النطاقات المختلفة](#cors-and-cookies):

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

يمكنك أيضًا استخدام رموز Sanctum لمصادقة طلبات تطبيق الجوال الخاص بك إلى API. وعملية مصادقة طلبات تطبيقات الجوال مشابهة لمصادقة طلبات API من الأطراف الخارجية؛ إلا أن هناك فروقًا صغيرة في طريقة إصدار رموز API.

<a name="issuing-mobile-api-tokens"></a>
### إصدار رموز API

للبدء، أنشئ مسارًا يقبل البريد الإلكتروني / اسم المستخدم وكلمة المرور واسم الجهاز، ثم يستبدل بهذه البيانات رمز Sanctum جديدًا. و«اسم الجهاز» الممرَّر إلى نقطة النهاية هذه غرضه التعريف فقط، ويمكن أن يكون أي قيمة تريدها. وبصورة عامة، ينبغي أن تكون قيمة اسم الجهاز اسمًا يتعرف عليه المستخدم، مثل «iPhone 17 الخاص بـNuno».

وعادةً سترسل طلبًا إلى نقطة نهاية الرمز من شاشة «تسجيل الدخول» في تطبيق الجوال. وستُرجع نقطة النهاية رمز API بصيغته النصية الصريحة، ويمكن بعد ذلك تخزينه على الجهاز المحمول واستخدامه لإجراء طلبات API إضافية:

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

وعندما يستخدم تطبيق الجوال الرمز لإجراء طلب API إلى تطبيقك، ينبغي أن يمرّره في الترويسة `Authorization` بوصفه رمز `Bearer`.

> [!NOTE]
> عند إصدار الرموز لتطبيق جوال، يمكنك أيضًا تحديد [قدرات الرموز](#token-abilities).

<a name="protecting-mobile-api-routes"></a>
### حماية المسارات

كما سبق ذكره، يمكنك حماية المسارات بحيث يجب مصادقة جميع الطلبات الواردة، بإرفاق حارس المصادقة `sanctum` بالمسارات:

```php
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
```

<a name="revoking-mobile-api-tokens"></a>
### إلغاء الرموز

للسماح للمستخدمين بإلغاء رموز API الصادرة للأجهزة المحمولة، يمكنك عرضها بأسمائها، مع زر «إلغاء» (Revoke)، في جزء «إعدادات الحساب» من واجهة تطبيق الويب. وعندما ينقر المستخدم على زر «إلغاء»، يمكنك حذف الرمز من قاعدة البيانات. وتذكّر أنه يمكنك الوصول إلى رموز API الخاصة بالمستخدم عبر العلاقة `tokens` التي توفرها السمة (trait) `Laravel\Sanctum\HasApiTokens`:

```php
// Revoke all tokens...
$user->tokens()->delete();

// Revoke a specific token...
$user->tokens()->where('id', $tokenId)->delete();
```

<a name="testing"></a>
## الاختبار

أثناء الاختبار، يمكن استخدام التابع `Sanctum::actingAs` لمصادقة مستخدم وتحديد القدرات التي ينبغي منحها لرمزه:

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

وإذا أردت منح الرمز جميع القدرات، فينبغي أن تضمّن `*` في قائمة القدرات الممرَّرة إلى التابع `actingAs`:

```php
Sanctum::actingAs(
    User::factory()->create(),
    ['*']
);
```
