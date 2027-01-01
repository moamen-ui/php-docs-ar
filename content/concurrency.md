# التزامن

- [مقدمة](#introduction)
- [تشغيل المهام المتزامنة](#running-concurrent-tasks)
    - [النتائج المسمّاة](#named-results)
    - [الـ timeouts للمهام](#task-timeouts)
- [تأجيل المهام المتزامنة](#deferring-concurrent-tasks)

<a name="introduction"></a>
## مقدمة

قد تحتاج أحيانًا إلى تنفيذ عدة مهام بطيئة لا يعتمد بعضها على بعض. وفي حالات كثيرة يمكن تحقيق تحسّن كبير في الأداء عند تنفيذ هذه المهام بالتزامن (concurrently). يوفّر الـ facade `Concurrency` في Laravel الـ API البسيط والمريح لتنفيذ الـ closures بالتزامن.

<a name="how-it-works"></a>
#### كيف يعمل

يحقق Laravel التزامن عن طريق عمل serialization للـ closures المعطاة وعمل dispatch لها إلى أمر Artisan مخفي في الـ CLI، يفكّ الـ serialization عن كل closure ويستدعيها داخل عملية PHP مستقلة خاصة بها. وبعد استدعاء الـ closure، يُعمل serialization للقيمة الناتجة وتُعاد إلى العملية الأم.

يدعم الـ facade `Concurrency` ثلاثة drivers: `process` (وهو الافتراضي) و`fork` و`sync`.

يوفّر الـ driver `fork` أداءً أفضل من الـ driver الافتراضي `process`، لكن لا يمكن استخدامه إلا في سياق الـ CLI في PHP، لأن PHP لا تدعم تفرّع العمليات (forking) أثناء طلبات (request) الويب. وقبل استخدام الـ driver `fork` عليك تثبيت الـ package `spatie/fork`:

```shell
composer require spatie/fork
```

أما الـ driver `sync` فهو مفيد أساسًا أثناء الاختبار، عندما تريد تعطيل التزامن كليًا وتنفيذ الـ closures المعطاة بالتتابع داخل العملية الأم.

<a name="running-concurrent-tasks"></a>
## تشغيل المهام المتزامنة

لتشغيل مهام متزامنة، يمكنك استدعاء الدالة `run` في الـ facade `Concurrency`. تقبل الدالة `run` مصفوفة (array) من الـ closures التي ينبغي تنفيذها في وقت واحد داخل عمليات PHP فرعية:

```php
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;

[$userCount, $orderCount] = Concurrency::run([
    fn () => DB::table('users')->count(),
    fn () => DB::table('orders')->count(),
]);
```

ولاستخدام driver محدد، يمكنك استخدام الدالة `driver`:

```php
$results = Concurrency::driver('fork')->run(...);
```

أو، لتغيير الـ driver الافتراضي للتزامن، انشر ملف الإعدادات `concurrency` عبر أمر Artisan `config:publish` ثم عدّل الخيار `default` داخل الملف:

```shell
php artisan config:publish concurrency
```

<a name="named-results"></a>
### النتائج المسمّاة

إذا أردت الوصول إلى نتائج المهام المتزامنة بالاسم بدلًا من الموضع، فيمكنك تمرير مصفوفة ترابطية (associative array) من الـ closures. وستُرجَع كل نتيجة بالمفتاح نفسه الخاص بالـ closure المقابل لها:

```php
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;

$results = Concurrency::run([
    'users' => fn () => DB::table('users')->count(),
    'orders' => fn () => DB::table('orders')->count(),
]);

$userCount = $results['users'];
$orderCount = $results['orders'];
```

<a name="task-timeouts"></a>
### الـ timeouts للمهام

عند استخدام الـ driver `process` (وهو الافتراضي)، يمكنك تحديد أقصى عدد من الثواني يُسمح لمهمة متزامنة بالعمل خلاله قبل إنهائها، وذلك بتمرير timeout إلى الدالة `run`:

```php
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;

[$userCount, $orderCount] = Concurrency::run([
    fn () => DB::table('users')->count(),
    fn () => DB::table('orders')->count(),
], timeout: 30);
```

ويمكنك أيضًا تمرير نسخة (instance) من `CarbonInterval` إذا كنت تفضّل تعريفًا أكثر تعبيرًا للـ timeout:

```php
use Illuminate\Support\Facades\Concurrency;

use function Illuminate\Support\seconds;

Concurrency::run([...], timeout: seconds(30));
```

<a name="deferring-concurrent-tasks"></a>
## تأجيل المهام المتزامنة

إذا أردت تنفيذ مصفوفة (array) من الـ closures بالتزامن ولم تكن مهتمًا بالنتائج التي تُرجعها، ففكّر في استخدام الدالة `defer`. عند استدعاء الدالة `defer` لا تُنفَّذ الـ closures المعطاة فورًا، بل ينفّذها Laravel بالتزامن بعد إرسال استجابة (response) HTTP إلى المستخدم:

```php
use App\Services\Metrics;
use Illuminate\Support\Facades\Concurrency;

Concurrency::defer([
    fn () => Metrics::report('users'),
    fn () => Metrics::report('orders'),
]);
```
