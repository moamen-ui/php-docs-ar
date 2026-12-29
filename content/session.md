# جلسة HTTP

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للمشغّلات](#driver-prerequisites)
- [التعامل مع الجلسة](#interacting-with-the-session)
    - [استرجاع البيانات](#retrieving-data)
    - [تخزين البيانات](#storing-data)
    - [بيانات الومضة (Flash Data)](#flash-data)
    - [حذف البيانات](#deleting-data)
    - [إعادة توليد معرّف الجلسة](#regenerating-the-session-id)
- [التخزين المؤقت للجلسة](#session-cache)
- [قفل الجلسة (Session Blocking)](#session-blocking)
- [إضافة مشغّلات جلسة مخصصة](#adding-custom-session-drivers)
    - [تنفيذ المشغّل](#implementing-the-driver)
    - [تسجيل المشغّل](#registering-the-driver)

<a name="introduction"></a>
## مقدمة

بما أن التطبيقات المبنية على HTTP لا تحتفظ بالحالة (stateless)، توفّر الجلسات طريقة لتخزين معلومات عن المستخدم عبر عدة طلبات. وتوضع هذه المعلومات عادةً في مخزن دائم أو خلفية تخزين (backend) يمكن الوصول إليها من الطلبات اللاحقة.

يأتي Laravel مع مجموعة متنوعة من خلفيات تخزين الجلسات، يمكن الوصول إليها عبر واجهة برمجية معبّرة وموحدة. ويشمل الدعم خلفيات شائعة مثل [Memcached](https://memcached.org) و[Redis](https://redis.io) وقواعد البيانات.

<a name="configuration"></a>
### الإعدادات

يوجد ملف إعدادات الجلسة في تطبيقك عند `config/session.php`. احرص على مراجعة الخيارات المتاحة لك في هذا الملف. افتراضيًا، يُضبط Laravel لاستخدام مشغّل (driver) الجلسة `database`.

يحدد خيار الإعدادات `driver` للجلسة المكان الذي ستُخزَّن فيه بيانات الجلسة لكل طلب. ويتضمن Laravel مجموعة متنوعة من المشغّلات:

<div class="content-list" markdown="1">

- `file` - تُخزَّن الجلسات في `storage/framework/sessions`.
- `cookie` - تُخزَّن الجلسات في ملفات تعريف ارتباط (cookies) آمنة ومشفّرة.
- `database` - تُخزَّن الجلسات في قاعدة بيانات علائقية.
- `memcached` / `redis` - تُخزَّن الجلسات في أحد هذين المخزنين السريعين القائمين على التخزين المؤقت.
- `dynamodb` - تُخزَّن الجلسات في AWS DynamoDB.
- `array` - تُخزَّن الجلسات في مصفوفة PHP ولا تُحفظ بشكل دائم.

</div>

> [!NOTE]
> يُستخدم مشغّل array أساسًا أثناء [الاختبار](/docs/{{version}}/testing)، ويمنع حفظ البيانات المخزنة في الجلسة بشكل دائم.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للمشغّلات

<a name="database"></a>
#### قاعدة البيانات

عند استخدام مشغّل الجلسة `database`، عليك التأكد من وجود جدول في قاعدة البيانات يحتوي على بيانات الجلسة. وعادةً يكون هذا الجدول ضمن [تهجير قاعدة البيانات (migration)](/docs/{{version}}/migrations) الافتراضي في Laravel المسمى `0001_01_01_000000_create_users_table.php`؛ لكن إن لم يكن لديك جدول `sessions` لأي سبب، فيمكنك استخدام أمر Artisan `make:session-table` لإنشاء هذا التهجير:

```shell
php artisan make:session-table

php artisan migrate
```

<a name="redis"></a>
#### Redis

قبل استخدام جلسات Redis مع Laravel، عليك إما تثبيت امتداد PHP المسمى PhpRedis عبر PECL، أو تثبيت حزمة `predis/predis` عبر Composer. وللمزيد من المعلومات حول إعداد Redis، راجع [توثيق Redis](/docs/{{version}}/redis#configuration) في Laravel.

> [!NOTE]
> يمكن استخدام متغير البيئة `SESSION_CONNECTION`، أو الخيار `connection` في ملف الإعدادات `session.php`، لتحديد اتصال Redis المستخدم في تخزين الجلسات.

<a name="interacting-with-the-session"></a>
## التعامل مع الجلسة

<a name="retrieving-data"></a>
### استرجاع البيانات

هناك طريقتان أساسيتان للتعامل مع بيانات الجلسة في Laravel: الدالة المساعدة العامة `session`، والتعامل عبر نسخة من `Request`. لنبدأ بالوصول إلى الجلسة عبر نسخة من `Request`، التي يمكن تحديد نوعها (type-hint) في دالة مغلقة (closure) للمسار أو في تابع المتحكّم. تذكّر أن تبعيات توابع المتحكّم تُحقن تلقائيًا عبر [حاوية الخدمات (service container)](/docs/{{version}}/container) في Laravel:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\View\View;

class UserController extends Controller
{
    /**
     * Show the profile for the given user.
     */
    public function show(Request $request, string $id): View
    {
        $value = $request->session()->get('key');

        // ...

        $user = $this->users->find($id);

        return view('user.profile', ['user' => $user]);
    }
}
```

عند استرجاع عنصر من الجلسة، يمكنك أيضًا تمرير قيمة افتراضية وسيطًا ثانيًا إلى التابع `get`. وتُرجع هذه القيمة الافتراضية إذا لم يكن المفتاح المطلوب موجودًا في الجلسة. وإذا مررت دالة مغلقة كقيمة افتراضية إلى التابع `get` ولم يكن المفتاح المطلوب موجودًا، فستُنفَّذ الدالة المغلقة وتُرجع نتيجتها:

```php
$value = $request->session()->get('key', 'default');

$value = $request->session()->get('key', function () {
    return 'default';
});
```

<a name="the-global-session-helper"></a>
#### الدالة المساعدة العامة session

يمكنك أيضًا استخدام دالة PHP العامة `session` لاسترجاع البيانات وتخزينها في الجلسة. فعند استدعاء الدالة المساعدة `session` بوسيط واحد من نوع سلسلة نصية، تُرجع قيمة مفتاح الجلسة هذا. وعند استدعائها بمصفوفة من أزواج المفتاح / القيمة، تُخزَّن هذه القيم في الجلسة:

```php
Route::get('/home', function () {
    // Retrieve a piece of data from the session...
    $value = session('key');

    // Specifying a default value...
    $value = session('key', 'default');

    // Store a piece of data in the session...
    session(['key' => 'value']);
});
```

> [!NOTE]
> هناك فرق عملي ضئيل بين استخدام الجلسة عبر نسخة من طلب HTTP واستخدام الدالة المساعدة العامة `session`. فكلتا الطريقتين [قابلة للاختبار](/docs/{{version}}/testing) عبر التابع `assertSessionHas` المتاح في جميع حالات الاختبار لديك.

<a name="retrieving-all-session-data"></a>
#### استرجاع جميع بيانات الجلسة

إذا أردت استرجاع جميع البيانات في الجلسة، فيمكنك استخدام التابع `all`:

```php
$data = $request->session()->all();
```

<a name="retrieving-a-portion-of-the-session-data"></a>
#### استرجاع جزء من بيانات الجلسة

يمكن استخدام التابعين `only` و`except` لاسترجاع مجموعة فرعية من بيانات الجلسة:

```php
$data = $request->session()->only(['username', 'email']);

$data = $request->session()->except(['username', 'email']);
```

<a name="determining-if-an-item-exists-in-the-session"></a>
#### التحقق من وجود عنصر في الجلسة

لمعرفة ما إذا كان عنصر موجودًا في الجلسة، يمكنك استخدام التابع `has`. يُرجع التابع `has` القيمة `true` إذا كان العنصر موجودًا وليس `null`:

```php
if ($request->session()->has('users')) {
    // ...
}
```

ولمعرفة ما إذا كان العنصر موجودًا في الجلسة حتى لو كانت قيمته `null`، يمكنك استخدام التابع `exists`:

```php
if ($request->session()->exists('users')) {
    // ...
}
```

ولمعرفة ما إذا كان العنصر غير موجود في الجلسة، يمكنك استخدام التابع `missing`. يُرجع التابع `missing` القيمة `true` إذا لم يكن العنصر موجودًا:

```php
if ($request->session()->missing('users')) {
    // ...
}
```

<a name="storing-data"></a>
### تخزين البيانات

لتخزين البيانات في الجلسة، ستستخدم عادةً التابع `put` في نسخة الطلب أو الدالة المساعدة العامة `session`:

```php
// Via a request instance...
$request->session()->put('key', 'value');

// Via the global "session" helper...
session(['key' => 'value']);
```

<a name="pushing-to-array-session-values"></a>
#### الإضافة إلى قيم الجلسة من نوع مصفوفة

يمكن استخدام التابع `push` لإضافة قيمة جديدة إلى قيمة في الجلسة هي مصفوفة. فمثلًا، إذا كان المفتاح `user.teams` يحتوي على مصفوفة بأسماء الفرق، فيمكنك إضافة قيمة جديدة إلى المصفوفة هكذا:

```php
$request->session()->push('user.teams', 'developers');
```

<a name="retrieving-deleting-an-item"></a>
#### استرجاع عنصر وحذفه

يسترجع التابع `pull` عنصرًا من الجلسة ويحذفه في عبارة واحدة:

```php
$value = $request->session()->pull('key', 'default');
```

<a name="incrementing-and-decrementing-session-values"></a>
#### زيادة قيم الجلسة وإنقاصها

إذا كانت بيانات الجلسة تحتوي على عدد صحيح تريد زيادته أو إنقاصه، فيمكنك استخدام التابعين `increment` و`decrement`:

```php
$request->session()->increment('count');

$request->session()->increment('count', $incrementBy = 2);

$request->session()->decrement('count');

$request->session()->decrement('count', $decrementBy = 2);
```

<a name="flash-data"></a>
### بيانات الومضة (Flash Data)

قد ترغب أحيانًا في تخزين عناصر في الجلسة للطلب التالي. يمكنك ذلك باستخدام التابع `flash`. فالبيانات المخزنة في الجلسة بهذه الطريقة تكون متاحة فورًا وخلال طلب HTTP التالي. وبعد طلب HTTP التالي تُحذف بيانات الومضة. وتفيد بيانات الومضة أساسًا في رسائل الحالة قصيرة العمر:

```php
$request->session()->flash('status', 'Task was successful!');
```

إذا احتجت إلى إبقاء بيانات الومضة لعدة طلبات، فيمكنك استخدام التابع `reflash`، الذي يُبقي جميع بيانات الومضة لطلب إضافي. وإذا أردت إبقاء بيانات ومضة محددة فقط، فيمكنك استخدام التابع `keep`:

```php
$request->session()->reflash();

$request->session()->keep(['username', 'email']);
```

ولإبقاء بيانات الومضة للطلب الحالي فقط، يمكنك استخدام التابع `now`:

```php
$request->session()->now('status', 'Task was successful!');
```

<a name="deleting-data"></a>
### حذف البيانات

يزيل التابع `forget` جزءًا من البيانات من الجلسة. وإذا أردت إزالة جميع البيانات من الجلسة، فيمكنك استخدام التابع `flush`:

```php
// Forget a single key...
$request->session()->forget('name');

// Forget multiple keys...
$request->session()->forget(['name', 'status']);

$request->session()->flush();
```

<a name="regenerating-the-session-id"></a>
### إعادة توليد معرّف الجلسة

كثيرًا ما يُعاد توليد معرّف الجلسة لمنع المستخدمين الخبثاء من شنّ هجوم [تثبيت الجلسة (session fixation)](https://owasp.org/www-community/attacks/Session_fixation) على تطبيقك.

يعيد Laravel توليد معرّف الجلسة تلقائيًا أثناء المصادقة إذا كنت تستخدم إحدى [حزم بداية التطبيقات (starter kits)](/docs/{{version}}/starter-kits) في Laravel أو [Laravel Fortify](/docs/{{version}}/fortify)؛ لكن إذا احتجت إلى إعادة توليد معرّف الجلسة يدويًا، فيمكنك استخدام التابع `regenerate`:

```php
$request->session()->regenerate();
```

وإذا احتجت إلى إعادة توليد معرّف الجلسة وإزالة جميع البيانات من الجلسة في عبارة واحدة، فيمكنك استخدام التابع `invalidate`:

```php
$request->session()->invalidate();
```

<a name="session-cache"></a>
## التخزين المؤقت للجلسة

يوفّر التخزين المؤقت للجلسة في Laravel طريقة مريحة لتخزين بيانات مؤقتًا يقتصر نطاقها على جلسة مستخدم واحدة. وخلافًا لذاكرة التخزين المؤقت العامة للتطبيق، تُعزل بيانات التخزين المؤقت للجلسة تلقائيًا لكل جلسة، وتُنظَّف عند انتهاء الجلسة أو إتلافها. ويدعم التخزين المؤقت للجلسة جميع [توابع التخزين المؤقت في Laravel](/docs/{{version}}/cache) المألوفة مثل `get` و`put` و`remember` و`forget` وغيرها، لكن بنطاق يقتصر على الجلسة الحالية.

والتخزين المؤقت للجلسة مثالي لحفظ بيانات مؤقتة خاصة بالمستخدم تريد أن تبقى عبر عدة طلبات ضمن الجلسة نفسها، دون الحاجة إلى حفظها بشكل دائم. ويشمل ذلك أشياء مثل بيانات النماذج والحسابات المؤقتة واستجابات API أو أي بيانات عابرة أخرى ينبغي ربطها بجلسة مستخدم محدد.

يمكنك الوصول إلى التخزين المؤقت للجلسة عبر التابع `cache` في الجلسة:

```php
$discount = $request->session()->cache()->get('discount');

$request->session()->cache()->put(
    'discount', 10, now()->plus(minutes: 5)
);
```

وللمزيد من المعلومات حول توابع التخزين المؤقت في Laravel، راجع [توثيق التخزين المؤقت](/docs/{{version}}/cache).

<a name="session-blocking"></a>
## قفل الجلسة (Session Blocking)

> [!WARNING]
> لاستخدام قفل الجلسة، يجب أن يستخدم تطبيقك مشغّل ذاكرة تخزين مؤقت يدعم [الأقفال الذرّية (atomic locks)](/docs/{{version}}/cache#atomic-locks). وتشمل هذه المشغّلات حاليًا: `memcached` و`dynamodb` و`redis` و`mongodb` (المضمّن في الحزمة الرسمية `mongodb/laravel-mongodb`) و`database` و`file` و`array`. كما لا يمكنك استخدام مشغّل الجلسة `cookie`.

افتراضيًا، يسمح Laravel بتنفيذ الطلبات التي تستخدم الجلسة نفسها بالتزامن (concurrently). فمثلًا، إذا استخدمت مكتبة HTTP بلغة JavaScript لإرسال طلبي HTTP إلى تطبيقك، فسيُنفَّذان في الوقت نفسه. وهذا ليس مشكلة في كثير من التطبيقات؛ لكن قد يحدث فقدان لبيانات الجلسة في عدد قليل من التطبيقات التي ترسل طلبات متزامنة إلى نقطتي نهاية مختلفتين في التطبيق تكتب كلتاهما بيانات في الجلسة.

للتخفيف من ذلك، يوفّر Laravel ميزة تتيح لك تقييد الطلبات المتزامنة لجلسة معينة. وللبدء، يمكنك ببساطة استدعاء التابع `block` على تعريف المسار. في هذا المثال، سيحصل الطلب الوارد إلى نقطة النهاية `/profile` على قفل للجلسة. وما دام هذا القفل محتجزًا، فإن أي طلبات واردة إلى نقطتي النهاية `/profile` أو `/order` تشترك في معرّف الجلسة نفسه ستنتظر حتى ينتهي الطلب الأول من التنفيذ قبل أن تتابع تنفيذها:

```php
Route::post('/profile', function () {
    // ...
})->block($lockSeconds = 10, $waitSeconds = 10);

Route::post('/order', function () {
    // ...
})->block($lockSeconds = 10, $waitSeconds = 10);
```

يقبل التابع `block` وسيطين اختياريين. الوسيط الأول هو الحد الأقصى لعدد الثواني التي يُحتجز فيها قفل الجلسة قبل تحريره. وبالطبع، إذا انتهى تنفيذ الطلب قبل هذه المدة، فسيُحرَّر القفل قبل ذلك.

والوسيط الثاني هو عدد الثواني التي ينتظرها الطلب أثناء محاولة الحصول على قفل الجلسة. وسيُرمى الاستثناء `Illuminate\Contracts\Cache\LockTimeoutException` إذا لم يتمكن الطلب من الحصول على قفل الجلسة خلال عدد الثواني المحدد.

وإذا لم يُمرَّر أي من هذين الوسيطين، فسيُحتجز القفل لمدة أقصاها 10 ثوانٍ، وستنتظر الطلبات 10 ثوانٍ كحد أقصى أثناء محاولة الحصول على القفل:

```php
Route::post('/profile', function () {
    // ...
})->block();
```

<a name="adding-custom-session-drivers"></a>
## إضافة مشغّلات جلسة مخصصة

<a name="implementing-the-driver"></a>
### تنفيذ المشغّل

إذا لم يناسب أيٌّ من مشغّلات الجلسة الموجودة احتياجات تطبيقك، فإن Laravel يتيح لك كتابة معالج جلسة (session handler) خاص بك. ينبغي أن ينفّذ (implement) مشغّل الجلسة المخصص الواجهة `SessionHandlerInterface` المضمّنة في PHP. وتحتوي هذه الواجهة على بضعة توابع بسيطة فقط. وفيما يلي تنفيذ هيكلي لـMongoDB:

```php
<?php

namespace App\Extensions;

class MongoSessionHandler implements \SessionHandlerInterface
{
    public function open($savePath, $sessionName) {}
    public function close() {}
    public function read($sessionId) {}
    public function write($sessionId, $data) {}
    public function destroy($sessionId) {}
    public function gc($lifetime) {}
}
```

بما أن Laravel لا يتضمن مجلدًا افتراضيًا لاحتواء امتداداتك، فأنت حر في وضعها في أي مكان تشاء. في هذا المثال أنشأنا مجلدًا باسم `Extensions` ليحتوي على `MongoSessionHandler`.

ولأن الغرض من هذه التوابع ليس مفهومًا بسهولة، إليك نظرة عامة على الغرض من كل تابع:

<div class="content-list" markdown="1">

- يُستخدم التابع `open` عادةً في أنظمة تخزين الجلسات القائمة على الملفات. وبما أن Laravel يأتي مع مشغّل الجلسة `file`، فنادرًا ما ستحتاج إلى وضع أي شيء في هذا التابع. ويمكنك ببساطة تركه فارغًا.
- يمكن عادةً تجاهل التابع `close` أيضًا، مثل التابع `open`. فهو غير مطلوب في معظم المشغّلات.
- ينبغي أن يُرجع التابع `read` النسخة النصية لبيانات الجلسة المرتبطة بـ`$sessionId` المعطى. ولا حاجة إلى أي تسلسل (serialization) أو ترميز آخر عند استرجاع بيانات الجلسة أو تخزينها في مشغّلك، لأن Laravel سيتولى التسلسل نيابةً عنك.
- ينبغي أن يكتب التابع `write` السلسلة النصية `$data` المعطاة والمرتبطة بـ`$sessionId` في نظام تخزين دائم ما، مثل MongoDB أو أي نظام تخزين آخر تختاره. ومرة أخرى، لا ينبغي أن تجري أي تسلسل، فقد تولى Laravel ذلك نيابةً عنك.
- ينبغي أن يزيل التابع `destroy` البيانات المرتبطة بـ`$sessionId` من التخزين الدائم.
- ينبغي أن يتلف التابع `gc` جميع بيانات الجلسات الأقدم من `$lifetime` المعطى، وهو عدد من الثواني. وفي الأنظمة ذاتية انتهاء الصلاحية مثل Memcached وRedis، يمكن ترك هذا التابع فارغًا.

</div>

<a name="registering-the-driver"></a>
### تسجيل المشغّل

بعد تنفيذ مشغّلك، تصبح جاهزًا لتسجيله في Laravel. ولإضافة مشغّلات إضافية إلى خلفية الجلسات في Laravel، يمكنك استخدام التابع `extend` الذي توفره [الواجهة الساكنة (facade)](/docs/{{version}}/facades) `Session`. ينبغي أن تستدعي التابع `extend` من التابع `boot` في [مزوّد خدمة (service provider)](/docs/{{version}}/providers). ويمكنك فعل ذلك من `App\Providers\AppServiceProvider` الموجود، أو بإنشاء مزوّد جديد كليًا:

```php
<?php

namespace App\Providers;

use App\Extensions\MongoSessionHandler;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\ServiceProvider;

class SessionServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Session::extend('mongo', function (Application $app) {
            // Return an implementation of SessionHandlerInterface...
            return new MongoSessionHandler;
        });
    }
}
```

بعد تسجيل مشغّل الجلسة، يمكنك تحديد المشغّل `mongo` ليكون مشغّل الجلسة في تطبيقك باستخدام متغير البيئة `SESSION_DRIVER` أو داخل ملف الإعدادات `config/session.php` في التطبيق.
