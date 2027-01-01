# الـ HTTP session

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للـ drivers](#driver-prerequisites)
- [التعامل مع الـ session](#interacting-with-the-session)
    - [استرجاع البيانات](#retrieving-data)
    - [تخزين البيانات](#storing-data)
    - [الـ flash data](#flash-data)
    - [حذف البيانات](#deleting-data)
    - [إعادة توليد معرّف الـ session](#regenerating-the-session-id)
- [الـ session cache](#session-cache)
- [قفل الـ session](#session-blocking)
- [إضافة session drivers مخصصة](#adding-custom-session-drivers)
    - [تنفيذ الـ driver](#implementing-the-driver)
    - [تسجيل الـ driver](#registering-the-driver)

<a name="introduction"></a>
## مقدمة

بما أن التطبيقات المبنية على HTTP لا تحتفظ بالحالة (stateless)، توفّر الـ sessions طريقة لتخزين معلومات عن المستخدم عبر عدة طلبات (request). وتوضع هذه المعلومات عادةً في مخزن دائم أو backend يمكن الوصول إليه من الطلبات اللاحقة.

يأتي Laravel مع مجموعة متنوعة من الـ session backends، يمكن الوصول إليها عبر API معبّر وموحّد. ويشمل الدعم backends شائعة مثل [Memcached](https://memcached.org) و[Redis](https://redis.io) وقواعد البيانات.

<a name="configuration"></a>
### الإعدادات

يوجد ملف إعدادات الـ session في تطبيقك عند `config/session.php`. احرص على مراجعة الخيارات المتاحة لك في هذا الملف. افتراضيًا، يُضبط Laravel لاستخدام الـ session driver `database`.

يحدد خيار الإعدادات `driver` للـ session المكان الذي ستُخزَّن فيه بيانات الـ session لكل طلب (request). ويتضمن Laravel مجموعة متنوعة من الـ drivers:

<div class="content-list" markdown="1">

- `file` - تُخزَّن الـ sessions في `storage/framework/sessions`.
- `cookie` - تُخزَّن الـ sessions في cookies آمنة ومشفّرة.
- `database` - تُخزَّن الـ sessions في قاعدة بيانات علائقية.
- `memcached` / `redis` - تُخزَّن الـ sessions في أحد هذين المخزنين السريعين القائمين على الـ cache.
- `dynamodb` - تُخزَّن الـ sessions في AWS DynamoDB.
- `array` - تُخزَّن الـ sessions في مصفوفة (array) PHP ولا تُحفظ بشكل دائم.

</div>

> [!NOTE]
> يُستخدم الـ driver array أساسًا أثناء [الاختبار](/docs/{{version}}/testing)، ويمنع حفظ البيانات المخزنة في الـ session بشكل دائم.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للـ drivers

<a name="database"></a>
#### قاعدة البيانات

عند استخدام الـ session driver `database`، عليك التأكد من وجود جدول في قاعدة البيانات يحتوي على بيانات الـ session. وعادةً يكون هذا الجدول ضمن [الـ migration الافتراضي لقاعدة البيانات](/docs/{{version}}/migrations) في Laravel المسمى `0001_01_01_000000_create_users_table.php`؛ لكن إن لم يكن لديك جدول `sessions` لأي سبب، فيمكنك استخدام أمر Artisan المسمى `make:session-table` لإنشاء هذا الـ migration:

```shell
php artisan make:session-table

php artisan migrate
```

<a name="redis"></a>
#### Redis

قبل استخدام الـ sessions في Redis مع Laravel، عليك إما تثبيت امتداد PHP المسمى PhpRedis عبر PECL، أو تثبيت الـ package `predis/predis` عبر Composer. وللمزيد من المعلومات حول إعداد Redis، راجع [توثيق Redis](/docs/{{version}}/redis#configuration) في Laravel.

> [!NOTE]
> يمكن استخدام متغير البيئة `SESSION_CONNECTION`، أو الخيار `connection` في ملف الإعدادات `session.php`، لتحديد اتصال Redis المستخدم في تخزين الـ sessions.

<a name="interacting-with-the-session"></a>
## التعامل مع الـ session

<a name="retrieving-data"></a>
### استرجاع البيانات

هناك طريقتان أساسيتان للتعامل مع بيانات الـ session في Laravel: الـ helper العام `session`، والتعامل عبر نسخة (instance) من `Request`. لنبدأ بالوصول إلى الـ session عبر نسخة من `Request`، التي يمكن تحديد نوعها (type-hint) في closure لـ route أو في دالة في الـ controller. تذكّر أن الـ dependencies في دوال الـ controller تُحقن تلقائيًا عبر [الـ service container](/docs/{{version}}/container) في Laravel:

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

عند استرجاع عنصر من الـ session، يمكنك أيضًا تمرير قيمة افتراضية وسيطًا (argument) ثانيًا إلى الدالة `get`. وتُرجع هذه القيمة الافتراضية إذا لم يكن المفتاح المطلوب موجودًا في الـ session. وإذا مررت closure كقيمة افتراضية إلى الدالة `get` ولم يكن المفتاح المطلوب موجودًا، فسيُنفَّذ الـ closure وتُرجع نتيجته:

```php
$value = $request->session()->get('key', 'default');

$value = $request->session()->get('key', function () {
    return 'default';
});
```

<a name="the-global-session-helper"></a>
#### الـ helper العام session

يمكنك أيضًا استخدام دالة (function) PHP العامة `session` لاسترجاع البيانات وتخزينها في الـ session. فعند استدعاء الـ helper `session` بوسيط (argument) واحد من نوع سلسلة نصية (string)، تُرجع قيمة مفتاح الـ session هذا. وعند استدعاء الـ helper بمصفوفة (array) من أزواج المفتاح / القيمة، تُخزَّن هذه القيم في الـ session:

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
> هناك فرق عملي ضئيل بين استخدام الـ session عبر نسخة (instance) من طلب (request) HTTP واستخدام الـ helper العام `session`. فكلتا الطريقتين [قابلة للاختبار](/docs/{{version}}/testing) عبر الدالة `assertSessionHas` المتاحة في جميع حالات الاختبار لديك.

<a name="retrieving-all-session-data"></a>
#### استرجاع جميع بيانات الـ session

إذا أردت استرجاع جميع البيانات في الـ session، فيمكنك استخدام الدالة `all`:

```php
$data = $request->session()->all();
```

<a name="retrieving-a-portion-of-the-session-data"></a>
#### استرجاع جزء من بيانات الـ session

يمكن استخدام الدالتين `only` و`except` لاسترجاع مجموعة فرعية من بيانات الـ session:

```php
$data = $request->session()->only(['username', 'email']);

$data = $request->session()->except(['username', 'email']);
```

<a name="determining-if-an-item-exists-in-the-session"></a>
#### التحقق من وجود عنصر في الـ session

لمعرفة ما إذا كان عنصر موجودًا في الـ session، يمكنك استخدام الدالة `has`. تُرجع الدالة `has` القيمة `true` إذا كان العنصر موجودًا وليس `null`:

```php
if ($request->session()->has('users')) {
    // ...
}
```

ولمعرفة ما إذا كان العنصر موجودًا في الـ session حتى لو كانت قيمته `null`، يمكنك استخدام الدالة `exists`:

```php
if ($request->session()->exists('users')) {
    // ...
}
```

ولمعرفة ما إذا كان العنصر غير موجود في الـ session، يمكنك استخدام الدالة `missing`. تُرجع الدالة `missing` القيمة `true` إذا لم يكن العنصر موجودًا:

```php
if ($request->session()->missing('users')) {
    // ...
}
```

<a name="storing-data"></a>
### تخزين البيانات

لتخزين البيانات في الـ session، ستستخدم عادةً الدالة `put` في نسخة (instance) طلب (request) أو الـ helper العام `session`:

```php
// Via a request instance...
$request->session()->put('key', 'value');

// Via the global "session" helper...
session(['key' => 'value']);
```

<a name="pushing-to-array-session-values"></a>
#### الإضافة إلى قيم الـ session من نوع مصفوفة

يمكن استخدام الدالة `push` لإضافة قيمة جديدة إلى قيمة في الـ session هي مصفوفة (array). فمثلًا، إذا كان المفتاح `user.teams` يحتوي على مصفوفة بأسماء الفرق، فيمكنك إضافة قيمة جديدة إلى المصفوفة هكذا:

```php
$request->session()->push('user.teams', 'developers');
```

<a name="retrieving-deleting-an-item"></a>
#### استرجاع عنصر وحذفه

تسترجع الدالة `pull` عنصرًا من الـ session وتحذفه في عبارة واحدة:

```php
$value = $request->session()->pull('key', 'default');
```

<a name="incrementing-and-decrementing-session-values"></a>
#### زيادة قيم الـ session وإنقاصها

إذا كانت بيانات الـ session تحتوي على عدد صحيح (integer) تريد زيادته أو إنقاصه، فيمكنك استخدام الدالتين `increment` و`decrement`:

```php
$request->session()->increment('count');

$request->session()->increment('count', $incrementBy = 2);

$request->session()->decrement('count');

$request->session()->decrement('count', $decrementBy = 2);
```

<a name="flash-data"></a>
### الـ flash data

قد ترغب أحيانًا في تخزين عناصر في الـ session للطلب (request) التالي. يمكنك ذلك باستخدام الدالة `flash`. فالبيانات المخزنة في الـ session بهذه الطريقة تكون متاحة فورًا وخلال طلب HTTP التالي. وبعد طلب HTTP التالي تُحذف الـ flash data. وتفيد الـ flash data أساسًا في رسائل الحالة قصيرة العمر:

```php
$request->session()->flash('status', 'Task was successful!');
```

إذا احتجت إلى إبقاء الـ flash data لعدة طلبات، فيمكنك استخدام الدالة `reflash`، التي تُبقي جميع الـ flash data لطلب إضافي. وإذا أردت إبقاء flash data محددة فقط، فيمكنك استخدام الدالة `keep`:

```php
$request->session()->reflash();

$request->session()->keep(['username', 'email']);
```

ولإبقاء الـ flash data للطلب الحالي فقط، يمكنك استخدام الدالة `now`:

```php
$request->session()->now('status', 'Task was successful!');
```

<a name="deleting-data"></a>
### حذف البيانات

تزيل الدالة `forget` جزءًا من البيانات من الـ session. وإذا أردت إزالة جميع البيانات من الـ session، فيمكنك استخدام الدالة `flush`:

```php
// Forget a single key...
$request->session()->forget('name');

// Forget multiple keys...
$request->session()->forget(['name', 'status']);

$request->session()->flush();
```

<a name="regenerating-the-session-id"></a>
### إعادة توليد معرّف الـ session

كثيرًا ما يُعاد توليد معرّف الـ session لمنع المستخدمين الخبثاء من شنّ هجوم [session fixation](https://owasp.org/www-community/attacks/Session_fixation) على تطبيقك.

يعيد Laravel توليد معرّف الـ session تلقائيًا أثناء المصادقة (authentication) إذا كنت تستخدم إحدى [الـ starter kits لتطبيقات Laravel](/docs/{{version}}/starter-kits) في Laravel أو [Laravel Fortify](/docs/{{version}}/fortify)؛ لكن إذا احتجت إلى إعادة توليد معرّف الـ session يدويًا، فيمكنك استخدام الدالة `regenerate`:

```php
$request->session()->regenerate();
```

وإذا احتجت إلى إعادة توليد معرّف الـ session وإزالة جميع البيانات من الـ session في عبارة واحدة، فيمكنك استخدام الدالة `invalidate`:

```php
$request->session()->invalidate();
```

<a name="session-cache"></a>
## الـ session cache

يوفّر الـ session cache في Laravel طريقة مريحة لحفظ بيانات في الـ cache بحيث يقتصر نطاقها على session مستخدم واحد. وخلافًا للـ cache العام للتطبيق، تُعزل بيانات الـ session cache تلقائيًا لكل session، وتُنظَّف عند انتهاء الـ session أو إتلافه. ويدعم الـ session cache جميع [دوال الـ cache في Laravel](/docs/{{version}}/cache) المألوفة مثل `get` و`put` و`remember` و`forget` وغيرها، لكن بنطاق يقتصر على الـ session الحالي.

والـ session cache مثالي لحفظ بيانات مؤقتة خاصة بالمستخدم تريد أن تبقى عبر عدة طلبات (request) ضمن الـ session نفسه، دون الحاجة إلى حفظها بشكل دائم. ويشمل ذلك أشياء مثل بيانات النماذج والحسابات المؤقتة واستجابات (response) API أو أي بيانات عابرة أخرى ينبغي ربطها بـ session مستخدم محدد.

يمكنك الوصول إلى الـ session cache عبر الدالة `cache` في الـ session:

```php
$discount = $request->session()->cache()->get('discount');

$request->session()->cache()->put(
    'discount', 10, now()->plus(minutes: 5)
);
```

وللمزيد من المعلومات حول دوال الـ cache في Laravel، راجع [توثيق الـ cache](/docs/{{version}}/cache).

<a name="session-blocking"></a>
## قفل الـ session

> [!WARNING]
> لاستخدام قفل الـ session، يجب أن يستخدم تطبيقك cache driver يدعم [الـ atomic locks](/docs/{{version}}/cache#atomic-locks). وتشمل هذه الـ drivers حاليًا: `memcached` و`dynamodb` و`redis` و`mongodb` (المضمّن في الـ package الرسمي `mongodb/laravel-mongodb`) و`database` و`file` و`array`. كما لا يمكنك استخدام الـ session driver `cookie`.

افتراضيًا، يسمح Laravel بتنفيذ الطلبات (request) التي تستخدم الـ session نفسه في الوقت نفسه (concurrent). فمثلًا، إذا استخدمت مكتبة HTTP بلغة JavaScript لإرسال طلبي HTTP إلى تطبيقك، فسيُنفَّذان في الوقت نفسه. وهذا ليس مشكلة في كثير من التطبيقات؛ لكن قد يحدث فقدان لبيانات الـ session في عدد قليل من التطبيقات التي ترسل طلبات في الوقت نفسه إلى اثنين من الـ endpoints المختلفة في التطبيق، بحيث تُكتب بيانات في الـ session في كل منهما.

للتخفيف من ذلك، يوفّر Laravel ميزة تتيح لك تقييد الطلبات التي تُنفَّذ في الوقت نفسه لـ session معيّن. وللبدء، يمكنك ببساطة استدعاء الدالة `block` على تعريف الـ route. في هذا المثال، سيحصل الطلب الوارد إلى الـ endpoint `/profile` على قفل الـ session. وما دام هذا القفل محتجزًا، فإن أي طلبات واردة إلى الـ endpoints `/profile` أو `/order` التي تشترك في معرّف الـ session نفسه ستنتظر حتى ينتهي الطلب الأول من التنفيذ قبل أن تتابع تنفيذها:

```php
Route::post('/profile', function () {
    // ...
})->block($lockSeconds = 10, $waitSeconds = 10);

Route::post('/order', function () {
    // ...
})->block($lockSeconds = 10, $waitSeconds = 10);
```

تقبل الدالة `block` وسيطين (argument) اختياريين. الوسيط الأول هو الحد الأقصى لعدد الثواني التي يُحتجز فيها قفل الـ session قبل تحريره. وبالطبع، إذا انتهى تنفيذ الطلب قبل هذه المدة، فسيُحرَّر القفل قبل ذلك.

والوسيط الثاني هو عدد الثواني التي ينتظرها الطلب أثناء محاولة الحصول على قفل الـ session. وسيُرمى الاستثناء `Illuminate\Contracts\Cache\LockTimeoutException` إذا لم يتمكن الطلب من الحصول على قفل الـ session خلال عدد الثواني المحدد.

وإذا لم يُمرَّر أي من هذين الوسيطين، فسيُحتجز القفل لمدة أقصاها 10 ثوانٍ، وستنتظر الطلبات 10 ثوانٍ كحد أقصى أثناء محاولة الحصول على القفل:

```php
Route::post('/profile', function () {
    // ...
})->block();
```

<a name="adding-custom-session-drivers"></a>
## إضافة session drivers مخصصة

<a name="implementing-the-driver"></a>
### تنفيذ الـ driver

إذا لم يناسب أيٌّ من الـ session drivers الموجودة احتياجات تطبيقك، فإن Laravel يتيح لك كتابة معالج (handler) للـ sessions خاص بك. ينبغي أن ينفّذ (implement) الـ session driver المخصص الواجهة `SessionHandlerInterface` المضمّنة في PHP. وتحتوي هذه الواجهة (interface) على بضعة دوال بسيطة فقط. وفيما يلي تنفيذ هيكلي لـ MongoDB:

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

ولأن الغرض من هذه الدوال ليس مفهومًا بسهولة، إليك نظرة عامة على الغرض من كل دالة:

<div class="content-list" markdown="1">

- تُستخدم الدالة `open` عادةً في أنظمة تخزين الـ sessions القائمة على الملفات. وبما أن Laravel يأتي مع الـ session driver `file`، فنادرًا ما ستحتاج إلى وضع أي شيء في هذه الدالة. ويمكنك ببساطة تركها فارغة.
- يمكن عادةً تجاهل الدالة `close` أيضًا، مثل الدالة `open`. فهي غير مطلوبة في معظم الـ drivers.
- ينبغي أن تُرجع الدالة `read` النسخة النصية لبيانات الـ session المرتبطة بـ`$sessionId` المعطى. ولا حاجة إلى أي serialization أو ترميز آخر عند استرجاع بيانات الـ session أو تخزينها في الـ driver لديك، لأن Laravel سيتولى الـ serialization نيابةً عنك.
- ينبغي أن تكتب الدالة `write` السلسلة النصية `$data` المعطاة والمرتبطة بـ`$sessionId` في نظام تخزين دائم ما، مثل MongoDB أو أي نظام تخزين آخر تختاره. ومرة أخرى، لا ينبغي أن تجري أي serialization، فقد تولى Laravel ذلك نيابةً عنك.
- ينبغي أن تزيل الدالة `destroy` البيانات المرتبطة بـ`$sessionId` من التخزين الدائم.
- ينبغي أن تتلف الدالة `gc` جميع بيانات الـ sessions الأقدم من `$lifetime` المعطى، وهو عدد من الثواني. وفي الأنظمة ذاتية انتهاء الصلاحية مثل Memcached وRedis، يمكن ترك هذه الدالة فارغة.

</div>

<a name="registering-the-driver"></a>
### تسجيل الـ driver

بعد تنفيذ الـ driver لديك، تصبح جاهزًا لتسجيله في Laravel. ولإضافة drivers إضافية إلى الـ session backend في Laravel، يمكنك استخدام الدالة `extend` التي يوفّرها [الـ facade](/docs/{{version}}/facades) `Session`. ينبغي أن تستدعي الدالة `extend` من الدالة `boot` في [service provider](/docs/{{version}}/providers). ويمكنك فعل ذلك من `App\Providers\AppServiceProvider` الموجود، أو بإنشاء provider جديد كليًا:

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

بعد تسجيل الـ session driver، يمكنك تحديد الـ driver `mongo` ليكون الـ session driver في تطبيقك باستخدام متغير البيئة `SESSION_DRIVER` أو داخل ملف الإعدادات `config/session.php` في التطبيق.
