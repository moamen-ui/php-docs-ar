# التزامن

- [مقدمة](#introduction)
- [تشغيل المهام المتزامنة](#running-concurrent-tasks)
    - [النتائج المسمّاة](#named-results)
    - [مهلات المهام](#task-timeouts)
- [تأجيل المهام المتزامنة](#deferring-concurrent-tasks)

<a name="introduction"></a>
## مقدمة

قد تحتاج أحيانًا إلى تنفيذ عدة مهام بطيئة لا يعتمد بعضها على بعض. وفي حالات كثيرة يمكن تحقيق تحسّن كبير في الأداء عند تنفيذ هذه المهام بالتزامن (concurrently). يوفّر Laravel عبر الواجهة الساكنة `Concurrency` واجهة برمجية بسيطة ومريحة لتنفيذ الدوال المغلقة (closures) بالتزامن.

<a name="how-it-works"></a>
#### كيف يعمل

يحقق Laravel التزامن عن طريق تسلسل (serialization) الدوال المغلقة المعطاة وإرسالها إلى أمر Artisan مخفي في سطر الأوامر، يفكّ تسلسل كل دالة مغلقة ويستدعيها داخل عملية PHP مستقلة خاصة بها. وبعد استدعاء الدالة المغلقة، تُسلسَل القيمة الناتجة وتُعاد إلى العملية الأم.

تدعم الواجهة الساكنة `Concurrency` ثلاثة مشغّلات (drivers): `process` (وهو الافتراضي) و`fork` و`sync`.

يوفّر المشغّل `fork` أداءً أفضل من المشغّل الافتراضي `process`، لكن لا يمكن استخدامه إلا في سياق سطر الأوامر (CLI) في PHP، لأن PHP لا تدعم تفرّع العمليات (forking) أثناء طلبات الويب. وقبل استخدام المشغّل `fork` عليك تثبيت الحزمة `spatie/fork`:

```shell
composer require spatie/fork
```

أما المشغّل `sync` فهو مفيد أساسًا أثناء الاختبار، عندما تريد تعطيل التزامن كليًا وتنفيذ الدوال المغلقة المعطاة بالتتابع داخل العملية الأم.

<a name="running-concurrent-tasks"></a>
## تشغيل المهام المتزامنة

لتشغيل مهام متزامنة، يمكنك استدعاء التابع `run` في الواجهة الساكنة `Concurrency`. يقبل التابع `run` مصفوفة من الدوال المغلقة التي ينبغي تنفيذها في وقت واحد داخل عمليات PHP فرعية:

```php
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;

[$userCount, $orderCount] = Concurrency::run([
    fn () => DB::table('users')->count(),
    fn () => DB::table('orders')->count(),
]);
```

ولاستخدام مشغّل محدد، يمكنك استخدام التابع `driver`:

```php
$results = Concurrency::driver('fork')->run(...);
```

أو، لتغيير مشغّل التزامن الافتراضي، انشر ملف الإعدادات `concurrency` عبر أمر Artisan `config:publish` ثم عدّل الخيار `default` داخل الملف:

```shell
php artisan config:publish concurrency
```

<a name="named-results"></a>
### النتائج المسمّاة

إذا أردت الوصول إلى نتائج المهام المتزامنة بالاسم بدلًا من الموضع، فيمكنك تمرير مصفوفة ترابطية (associative array) من الدوال المغلقة. وستُرجَع كل نتيجة بالمفتاح نفسه الذي يقابل دالتها المغلقة:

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
### مهلات المهام

عند استخدام المشغّل `process` (وهو الافتراضي)، يمكنك تحديد أقصى عدد من الثواني يُسمح لمهمة متزامنة بالعمل خلاله قبل إنهائها، وذلك بتمرير مهلة (timeout) إلى التابع `run`:

```php
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Facades\DB;

[$userCount, $orderCount] = Concurrency::run([
    fn () => DB::table('users')->count(),
    fn () => DB::table('orders')->count(),
], timeout: 30);
```

ويمكنك أيضًا تمرير نسخة من `CarbonInterval` إذا كنت تفضّل تعريفًا أكثر تعبيرًا للمهلة:

```php
use Illuminate\Support\Facades\Concurrency;

use function Illuminate\Support\seconds;

Concurrency::run([...], timeout: seconds(30));
```

<a name="deferring-concurrent-tasks"></a>
## تأجيل المهام المتزامنة

إذا أردت تنفيذ مصفوفة من الدوال المغلقة بالتزامن ولم تكن مهتمًا بالنتائج التي تُرجعها، ففكّر في استخدام التابع `defer`. عند استدعاء التابع `defer` لا تُنفَّذ الدوال المغلقة المعطاة فورًا، بل ينفّذها Laravel بالتزامن بعد إرسال استجابة HTTP إلى المستخدم:

```php
use App\Services\Metrics;
use Illuminate\Support\Facades\Concurrency;

Concurrency::defer([
    fn () => Metrics::report('users'),
    fn () => Metrics::report('orders'),
]);
```
