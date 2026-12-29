# جدولة المهام

- [مقدمة](#introduction)
- [تعريف الجداول](#defining-schedules)
    - [جدولة أوامر Artisan](#scheduling-artisan-commands)
    - [جدولة المهام في قائمة الانتظار](#scheduling-queued-jobs)
    - [جدولة أوامر الصدفة](#scheduling-shell-commands)
    - [خيارات تكرار الجدولة](#schedule-frequency-options)
    - [المناطق الزمنية](#timezones)
    - [منع تداخل المهام](#preventing-task-overlaps)
    - [تشغيل المهام على خادم واحد](#running-tasks-on-one-server)
    - [المهام في الخلفية](#background-tasks)
    - [وضع الصيانة](#maintenance-mode)
    - [إيقاف المهام المجدولة مؤقتًا](#pausing-scheduled-tasks)
    - [مجموعات الجدولة](#schedule-groups)
- [تشغيل المجدول](#running-the-scheduler)
    - [المهام المجدولة بتكرار أقل من دقيقة](#sub-minute-scheduled-tasks)
    - [تشغيل المجدول محليًا](#running-the-scheduler-locally)
- [مخرجات المهام](#task-output)
- [خطافات المهام](#task-hooks)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

ربما كنت في الماضي تكتب إدخال إعداد cron لكل مهمة تحتاج إلى جدولتها على خادمك. لكن هذا قد يصبح مزعجًا بسرعة، لأن جدول مهامك لم يعد ضمن نظام التحكم في الإصدارات، وعليك الدخول إلى خادمك عبر SSH لعرض إدخالات cron الحالية أو إضافة إدخالات جديدة.

يقدّم مجدول الأوامر (command scheduler) في Laravel أسلوبًا جديدًا لإدارة المهام المجدولة على خادمك. فهو يتيح لك تعريف جدول أوامرك بأسلوب سلس (fluent) ومعبّر داخل تطبيق Laravel نفسه. وعند استخدام المجدول، لا تحتاج على خادمك إلا إلى إدخال cron واحد. ويُعرَّف جدول مهامك عادةً في الملف `routes/console.php` في تطبيقك.

<a name="defining-schedules"></a>
## تعريف الجداول

يمكنك تعريف جميع مهامك المجدولة في الملف `routes/console.php` في تطبيقك. وللبدء، لنلقِ نظرة على مثال. في هذا المثال سنجدول دالة مغلقة (closure) لتُستدعى كل يوم عند منتصف الليل. وداخل الدالة المغلقة سننفّذ استعلام قاعدة بيانات لتفريغ جدول:

```php
<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    DB::table('recent_users')->delete();
})->daily();
```

وإلى جانب الجدولة باستخدام الدوال المغلقة، يمكنك أيضًا جدولة [كائنات قابلة للاستدعاء (invokable objects)](https://secure.php.net/manual/en/language.oop5.magic.php#object.invoke). وهي أصناف PHP بسيطة تحتوي على التابع `__invoke`:

```php
Schedule::call(new DeleteRecentUsers)->daily();
```

وإذا كنت تفضّل تخصيص الملف `routes/console.php` لتعريفات الأوامر فقط، فيمكنك استخدام التابع `withSchedule` في الملف `bootstrap/app.php` في تطبيقك لتعريف مهامك المجدولة. يقبل هذا التابع دالة مغلقة تتلقى نسخة من المجدول:

```php
use Illuminate\Console\Scheduling\Schedule;

->withSchedule(function (Schedule $schedule) {
    $schedule->call(new DeleteRecentUsers)->daily();
})
```

وإذا أردت عرض نظرة عامة على مهامك المجدولة والموعد التالي لتشغيل كل منها، فيمكنك استخدام أمر Artisan `schedule:list`:

```shell
php artisan schedule:list
```

<a name="scheduling-artisan-commands"></a>
### جدولة أوامر Artisan

وإلى جانب جدولة الدوال المغلقة، يمكنك أيضًا جدولة [أوامر Artisan](/docs/{{version}}/artisan) وأوامر النظام. فمثلًا، يمكنك استخدام التابع `command` لجدولة أمر Artisan باستخدام اسم الأمر أو صنفه.

وعند جدولة أوامر Artisan باستخدام اسم صنف الأمر، يمكنك تمرير مصفوفة من وسائط سطر الأوامر الإضافية التي ينبغي تزويد الأمر بها عند استدعائه:

```php
use App\Console\Commands\SendEmailsCommand;
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send Taylor --force')->daily();

Schedule::command(SendEmailsCommand::class, ['Taylor', '--force'])->daily();
```

<a name="scheduling-artisan-closure-commands"></a>
#### جدولة أوامر Artisan المعرّفة بدوال مغلقة

إذا أردت جدولة أمر Artisan معرّف بدالة مغلقة، فيمكنك استدعاء توابع الجدولة بالتسلسل بعد تعريف الأمر:

```php
Artisan::command('delete:recent-users', function () {
    DB::table('recent_users')->delete();
})->purpose('Delete recent users')->daily();
```

وإذا احتجت إلى تمرير وسائط إلى أمر الدالة المغلقة، فيمكنك تزويده بها عبر التابع `schedule`:

```php
Artisan::command('emails:send {user} {--force}', function ($user) {
    // ...
})->purpose('Send emails to the specified user')->schedule(['Taylor', '--force'])->daily();
```

<a name="scheduling-queued-jobs"></a>
### جدولة المهام في قائمة الانتظار

يمكن استخدام التابع `job` لجدولة [مهمة (job) في قائمة الانتظار (queue)](/docs/{{version}}/queues). يوفّر هذا التابع طريقة مريحة لجدولة مهام قائمة الانتظار دون استخدام التابع `call` لتعريف دوال مغلقة تضع المهمة في القائمة:

```php
use App\Jobs\Heartbeat;
use Illuminate\Support\Facades\Schedule;

Schedule::job(new Heartbeat)->everyFiveMinutes();
```

ويمكن تمرير وسيطين ثانٍ وثالث اختياريين إلى التابع `job` لتحديد اسم قائمة الانتظار واتصالها اللذين ينبغي استخدامهما لوضع المهمة في القائمة:

```php
use App\Jobs\Heartbeat;
use Illuminate\Support\Facades\Schedule;

// Dispatch the job to the "heartbeats" queue on the "sqs" connection...
Schedule::job(new Heartbeat, 'heartbeats', 'sqs')->everyFiveMinutes();
```

<a name="scheduling-shell-commands"></a>
### جدولة أوامر الصدفة

يمكن استخدام التابع `exec` لإصدار أمر إلى نظام التشغيل:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::exec('node /home/forge/script.js')->daily();
```

<a name="schedule-frequency-options"></a>
### خيارات تكرار الجدولة

رأينا بالفعل بضعة أمثلة على كيفية ضبط مهمة لتعمل على فترات محددة. لكن هناك تكرارات جدولة أخرى كثيرة يمكنك إسنادها إلى المهمة:

<div class="overflow-auto">

| التابع                             | الوصف                                                    |
| ---------------------------------- | -------------------------------------------------------- |
| `->cron('* * * * *');`             | تشغيل المهمة وفق جدول cron مخصص.                         |
| `->everySecond();`                 | تشغيل المهمة كل ثانية.                                   |
| `->everyTwoSeconds();`             | تشغيل المهمة كل ثانيتين.                                 |
| `->everyFiveSeconds();`            | تشغيل المهمة كل خمس ثوانٍ.                               |
| `->everyTenSeconds();`             | تشغيل المهمة كل عشر ثوانٍ.                               |
| `->everyFifteenSeconds();`         | تشغيل المهمة كل خمس عشرة ثانية.                          |
| `->everyTwentySeconds();`          | تشغيل المهمة كل عشرين ثانية.                             |
| `->everyThirtySeconds();`          | تشغيل المهمة كل ثلاثين ثانية.                            |
| `->everyMinute();`                 | تشغيل المهمة كل دقيقة.                                   |
| `->everyTwoMinutes();`             | تشغيل المهمة كل دقيقتين.                                 |
| `->everyThreeMinutes();`           | تشغيل المهمة كل ثلاث دقائق.                              |
| `->everyFourMinutes();`            | تشغيل المهمة كل أربع دقائق.                              |
| `->everyFiveMinutes();`            | تشغيل المهمة كل خمس دقائق.                               |
| `->everyTenMinutes();`             | تشغيل المهمة كل عشر دقائق.                               |
| `->everyFifteenMinutes();`         | تشغيل المهمة كل خمس عشرة دقيقة.                          |
| `->everyThirtyMinutes();`          | تشغيل المهمة كل ثلاثين دقيقة.                            |
| `->hourly();`                      | تشغيل المهمة كل ساعة.                                    |
| `->hourlyAt(17);`                  | تشغيل المهمة كل ساعة عند الدقيقة 17 من الساعة.           |
| `->everyOddHour($minutes = 0);`    | تشغيل المهمة كل ساعة فردية.                              |
| `->everyTwoHours($minutes = 0);`   | تشغيل المهمة كل ساعتين.                                  |
| `->everyThreeHours($minutes = 0);` | تشغيل المهمة كل ثلاث ساعات.                              |
| `->everyFourHours($minutes = 0);`  | تشغيل المهمة كل أربع ساعات.                              |
| `->everySixHours($minutes = 0);`   | تشغيل المهمة كل ست ساعات.                                |
| `->daily();`                       | تشغيل المهمة كل يوم عند منتصف الليل.                     |
| `->dailyAt('13:00');`              | تشغيل المهمة كل يوم عند الساعة 13:00.                    |
| `->twiceDaily(1, 13);`             | تشغيل المهمة يوميًا عند الساعة 1:00 والساعة 13:00.       |
| `->twiceDailyAt(1, 13, 15);`       | تشغيل المهمة يوميًا عند 1:15 و13:15.                     |
| `->daysOfMonth([1, 10, 20]);`      | تشغيل المهمة في أيام محددة من الشهر.                     |
| `->weekly();`                      | تشغيل المهمة كل يوم أحد عند الساعة 00:00.                |
| `->weeklyOn(1, '8:00');`           | تشغيل المهمة كل أسبوع يوم الاثنين عند الساعة 8:00.       |
| `->monthly();`                     | تشغيل المهمة في اليوم الأول من كل شهر عند الساعة 00:00.  |
| `->monthlyOn(4, '15:00');`         | تشغيل المهمة كل شهر في اليوم الرابع عند الساعة 15:00.    |
| `->twiceMonthly(1, 16, '13:00');`  | تشغيل المهمة شهريًا في اليوم الأول والسادس عشر عند 13:00. |
| `->lastDayOfMonth('15:00');`       | تشغيل المهمة في آخر يوم من الشهر عند الساعة 15:00.       |
| `->quarterly();`                   | تشغيل المهمة في اليوم الأول من كل ربع سنة عند 00:00.     |
| `->quarterlyOn(4, '14:00');`       | تشغيل المهمة كل ربع سنة في اليوم الرابع عند الساعة 14:00. |
| `->yearly();`                      | تشغيل المهمة في اليوم الأول من كل سنة عند الساعة 00:00.  |
| `->yearlyOn(6, 1, '17:00');`       | تشغيل المهمة كل سنة في 1 يونيو عند الساعة 17:00.         |
| `->timezone('America/New_York');`  | ضبط المنطقة الزمنية للمهمة.                              |

</div>

يمكن دمج هذه التوابع مع قيود إضافية لإنشاء جداول أدق تعمل في أيام معينة من الأسبوع فقط. فمثلًا، يمكنك جدولة أمر ليعمل أسبوعيًا يوم الاثنين:

```php
use Illuminate\Support\Facades\Schedule;

// Run once per week on Monday at 1 PM...
Schedule::call(function () {
    // ...
})->weekly()->mondays()->at('13:00');

// Run hourly from 8 AM to 5 PM on weekdays...
Schedule::command('foo')
    ->weekdays()
    ->hourly()
    ->timezone('America/Chicago')
    ->between('8:00', '17:00');
```

وفيما يلي قائمة بقيود الجدولة الإضافية:

<div class="overflow-auto">

| التابع                                   | الوصف                                                  |
| ---------------------------------------- | ------------------------------------------------------ |
| `->weekdays();`                          | حصر المهمة في أيام العمل.                              |
| `->weekends();`                          | حصر المهمة في عطلة نهاية الأسبوع.                      |
| `->sundays();`                           | حصر المهمة في يوم الأحد.                               |
| `->mondays();`                           | حصر المهمة في يوم الاثنين.                             |
| `->tuesdays();`                          | حصر المهمة في يوم الثلاثاء.                            |
| `->wednesdays();`                        | حصر المهمة في يوم الأربعاء.                            |
| `->thursdays();`                         | حصر المهمة في يوم الخميس.                              |
| `->fridays();`                           | حصر المهمة في يوم الجمعة.                              |
| `->saturdays();`                         | حصر المهمة في يوم السبت.                               |
| `->days(array\|mixed);`                  | حصر المهمة في أيام محددة.                              |
| `->between($startTime, $endTime);`       | حصر تشغيل المهمة بين وقتي بداية ونهاية.                |
| `->unlessBetween($startTime, $endTime);` | منع تشغيل المهمة بين وقتي بداية ونهاية.                |
| `->when(Closure);`                       | حصر المهمة بناءً على اختبار صحة.                       |
| `->environments($env);`                  | حصر المهمة في بيئات محددة.                             |

</div>

<a name="day-constraints"></a>
#### قيود الأيام

يمكن استخدام التابع `days` لحصر تنفيذ المهمة في أيام محددة من الأسبوع. فمثلًا، يمكنك جدولة أمر ليعمل كل ساعة أيام الأحد والأربعاء:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')
    ->hourly()
    ->days([0, 3]);
```

وبدلًا من ذلك، يمكنك استخدام الثوابت المتاحة في الصنف `Illuminate\Console\Scheduling\Schedule` عند تحديد الأيام التي ينبغي أن تعمل فيها المهمة:

```php
use Illuminate\Support\Facades;
use Illuminate\Console\Scheduling\Schedule;

Facades\Schedule::command('emails:send')
    ->hourly()
    ->days([Schedule::SUNDAY, Schedule::WEDNESDAY]);
```

<a name="between-time-constraints"></a>
#### قيود الفترة الزمنية

يمكن استخدام التابع `between` لحصر تنفيذ المهمة بحسب وقت اليوم:

```php
Schedule::command('emails:send')
    ->hourly()
    ->between('7:00', '22:00');
```

وبالمثل، يمكن استخدام التابع `unlessBetween` لمنع تنفيذ المهمة خلال فترة زمنية:

```php
Schedule::command('emails:send')
    ->hourly()
    ->unlessBetween('23:00', '4:00');
```

<a name="truth-test-constraints"></a>
#### قيود اختبار الصحة

يمكن استخدام التابع `when` لحصر تنفيذ المهمة بحسب نتيجة اختبار صحة معيّن. وبعبارة أخرى، إذا أرجعت الدالة المغلقة المعطاة القيمة `true`، فستُنفَّذ المهمة ما دامت لا توجد شروط تقييد أخرى تمنعها من العمل:

```php
Schedule::command('emails:send')->daily()->when(function () {
    return true;
});
```

ويمكن اعتبار التابع `skip` عكس `when`. فإذا أرجع التابع `skip` القيمة `true`، فلن تُنفَّذ المهمة المجدولة:

```php
Schedule::command('emails:send')->daily()->skip(function () {
    return true;
});
```

وعند استخدام توابع `when` المتسلسلة، لن يُنفَّذ الأمر المجدول إلا إذا أرجعت جميع شروط `when` القيمة `true`.

<a name="environment-constraints"></a>
#### قيود البيئة

يمكن استخدام التابع `environments` لتنفيذ المهام في البيئات المعطاة فقط (كما يحددها [متغير البيئة](/docs/{{version}}/configuration#environment-configuration) `APP_ENV`):

```php
Schedule::command('emails:send')
    ->daily()
    ->environments(['staging', 'production']);
```

<a name="timezones"></a>
### المناطق الزمنية

باستخدام التابع `timezone`، يمكنك تحديد أن وقت المهمة المجدولة يُفسَّر ضمن منطقة زمنية معينة:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('report:generate')
    ->timezone('America/New_York')
    ->at('2:00');
```

وإذا كنت تسند المنطقة الزمنية نفسها إلى جميع مهامك المجدولة مرارًا، فيمكنك تحديد المنطقة الزمنية التي ينبغي إسنادها إلى جميع الجداول بتعريف الخيار `schedule_timezone` في ملف الإعدادات `app` في تطبيقك:

```php
'timezone' => 'UTC',

'schedule_timezone' => 'America/Chicago',
```

> [!WARNING]
> تذكّر أن بعض المناطق الزمنية تعتمد التوقيت الصيفي. وعند حدوث تغييرات التوقيت الصيفي، قد تعمل مهمتك المجدولة مرتين أو قد لا تعمل إطلاقًا. ولهذا السبب ننصح بتجنب الجدولة بحسب المنطقة الزمنية متى أمكن.

<a name="preventing-task-overlaps"></a>
### منع تداخل المهام

افتراضيًا، ستعمل المهام المجدولة حتى لو كانت النسخة السابقة من المهمة لا تزال قيد التشغيل. ولمنع ذلك، يمكنك استخدام التابع `withoutOverlapping`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')->withoutOverlapping();
```

في هذا المثال، سيعمل [أمر Artisan](/docs/{{version}}/artisan) `emails:send` كل دقيقة إذا لم يكن قيد التشغيل بالفعل. ويفيد التابع `withoutOverlapping` خصوصًا إذا كانت لديك مهام تتفاوت مدة تنفيذها تفاوتًا كبيرًا، مما يمنعك من التنبؤ بدقة بالمدة التي ستستغرقها مهمة معينة.

وإذا لزم الأمر، يمكنك تحديد عدد الدقائق التي يجب أن تمر قبل انتهاء صلاحية قفل «منع التداخل». افتراضيًا، تنتهي صلاحية القفل بعد 24 ساعة:

```php
Schedule::command('emails:send')->withoutOverlapping(10);
```

خلف الكواليس، يستخدم التابع `withoutOverlapping` [ذاكرة التخزين المؤقت](/docs/{{version}}/cache) في تطبيقك للحصول على الأقفال. وإذا لزم الأمر، يمكنك مسح هذه الأقفال من ذاكرة التخزين المؤقت باستخدام أمر Artisan `schedule:clear-cache`. وعادةً لا يلزم ذلك إلا إذا علقت مهمة بسبب مشكلة غير متوقعة في الخادم.

<a name="running-tasks-on-one-server"></a>
### تشغيل المهام على خادم واحد

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يستخدم تطبيقك أحد مشغّلات ذاكرة التخزين المؤقت `database` أو `memcached` أو `dynamodb` أو `redis` بوصفه مشغّل ذاكرة التخزين المؤقت الافتراضي لتطبيقك. بالإضافة إلى ذلك، يجب أن تتصل جميع الخوادم بخادم ذاكرة التخزين المؤقت المركزي نفسه.

إذا كان مجدول تطبيقك يعمل على عدة خوادم، فيمكنك حصر مهمة مجدولة بحيث تُنفَّذ على خادم واحد فقط. فمثلًا، افترض أن لديك مهمة مجدولة تنشئ تقريرًا جديدًا مساء كل يوم جمعة. إذا كان مجدول المهام يعمل على ثلاثة خوادم تشغّل العمّال (workers)، فستعمل المهمة المجدولة على الخوادم الثلاثة جميعها وتنشئ التقرير ثلاث مرات. وهذا غير مرغوب!

وللإشارة إلى أن المهمة ينبغي أن تعمل على خادم واحد فقط، استخدم التابع `onOneServer` عند تعريف المهمة المجدولة. وسيحصل أول خادم يتسلم المهمة على قفل ذرّي (atomic lock) عليها لمنع الخوادم الأخرى من تشغيل المهمة نفسها في الوقت نفسه:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('report:generate')
    ->fridays()
    ->at('17:00')
    ->onOneServer();
```

ولتطبيق `onOneServer` على جميع المهام المجدولة، يمكنك استدعاء التابع `alwaysOnOneServer` في التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

public function boot(): void
{
    Schedule::alwaysOnOneServer();
}
```

وتُستثنى الدوال المغلقة المجدولة التي ليس لها [اسم](#naming-unique-jobs)، وستستمر في العمل على كل خادم.

ويمكنك استخدام التابع `useCache` لتخصيص مخزن ذاكرة التخزين المؤقت الذي يستخدمه المجدول للحصول على الأقفال الذرّية اللازمة لمهام الخادم الواحد:

```php
Schedule::useCache('database');
```

<a name="naming-unique-jobs"></a>
#### تسمية مهام الخادم الواحد

قد تحتاج أحيانًا إلى جدولة المهمة نفسها لتُرسَل بمعاملات مختلفة، مع الاستمرار في توجيه Laravel إلى تشغيل كل تركيبة من المهمة على خادم واحد. ولتحقيق ذلك، يمكنك إسناد اسم فريد إلى كل تعريف جدولة عبر التابع `name`:

```php
Schedule::job(new CheckUptime('https://laravel.com'))
    ->name('check_uptime:laravel.com')
    ->everyFiveMinutes()
    ->onOneServer();

Schedule::job(new CheckUptime('https://vapor.laravel.com'))
    ->name('check_uptime:vapor.laravel.com')
    ->everyFiveMinutes()
    ->onOneServer();
```

وبالمثل، يجب إسناد اسم إلى الدوال المغلقة المجدولة إذا كان المقصود تشغيلها على خادم واحد:

```php
Schedule::call(fn () => User::resetApiRequestCount())
    ->name('reset-api-request-count')
    ->daily()
    ->onOneServer();
```

<a name="background-tasks"></a>
### المهام في الخلفية

افتراضيًا، تُنفَّذ المهام المتعددة المجدولة في الوقت نفسه بالتتابع بحسب ترتيب تعريفها في التابع `schedule`. وإذا كانت لديك مهام طويلة التشغيل، فقد يؤدي ذلك إلى بدء المهام اللاحقة في وقت متأخر كثيرًا عمّا هو متوقع. وإذا أردت تشغيل المهام في الخلفية كي تعمل جميعها في آن واحد، فيمكنك استخدام التابع `runInBackground`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('analytics:report')
    ->daily()
    ->runInBackground();
```

> [!WARNING]
> لا يمكن استخدام التابع `runInBackground` إلا عند جدولة المهام عبر التابعين `command` و`exec`.

<a name="maintenance-mode"></a>
### وضع الصيانة

لن تعمل المهام المجدولة في تطبيقك حين يكون التطبيق في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لأننا لا نريد أن تتداخل مهامك مع أي صيانة غير مكتملة تجريها على خادمك. لكن إذا أردت إجبار مهمة على العمل حتى في وضع الصيانة، فيمكنك استدعاء التابع `evenInMaintenanceMode` عند تعريف المهمة:

```php
Schedule::command('emails:send')->evenInMaintenanceMode();
```

<a name="pausing-scheduled-tasks"></a>
### إيقاف المهام المجدولة مؤقتًا

يمكنك إيقاف معالجة المهام المجدولة مؤقتًا دون تغيير الشيفرة المنشورة، باستخدام أمر Artisan `schedule:pause`:

```shell
php artisan schedule:pause
```

وما دام المجدول متوقفًا مؤقتًا، فلن تعمل أي مهمة مجدولة. ويمكنك استئناف معالجة المهام المجدولة باستخدام الأمر `schedule:continue`:

```shell
php artisan schedule:continue
```

وإذا كان ينبغي لمهمة ما أن تعمل رغم إيقاف المجدول مؤقتًا، فيمكنك وسمها بالتابع `evenWhenPaused`:

```php
Schedule::command('emails:send')->evenWhenPaused();
```

<a name="schedule-groups"></a>
### مجموعات الجدولة

عند تعريف عدة مهام مجدولة بإعدادات متشابهة، يمكنك استخدام ميزة تجميع المهام في Laravel لتجنب تكرار الإعدادات نفسها لكل مهمة. ويبسّط تجميع المهام شيفرتك ويضمن الاتساق بين المهام المترابطة.

ولإنشاء مجموعة من المهام المجدولة، استدعِ توابع إعداد المهمة المطلوبة، ثم التابع `group`. يقبل التابع `group` دالة مغلقة مسؤولة عن تعريف المهام التي تشترك في الإعدادات المحددة:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::daily()
    ->onOneServer()
    ->timezone('America/New_York')
    ->group(function () {
        Schedule::command('emails:send --force');
        Schedule::command('emails:prune');
    });
```

<a name="running-the-scheduler"></a>
## تشغيل المجدول

بعد أن تعلمنا كيفية تعريف المهام المجدولة، لنناقش كيفية تشغيلها فعليًا على خادمنا. يقيّم أمر Artisan `schedule:run` جميع مهامك المجدولة ويحدد ما إذا كان ينبغي تشغيلها بناءً على الوقت الحالي للخادم.

لذا، عند استخدام مجدول Laravel، لا نحتاج إلا إلى إضافة إدخال إعداد cron واحد إلى خادمنا يشغّل الأمر `schedule:run` كل دقيقة. وإذا كنت لا تعرف كيفية إضافة إدخالات cron إلى خادمك، ففكّر في استخدام منصة مُدارة مثل [Laravel Cloud](https://cloud.laravel.com) التي يمكنها إدارة تنفيذ المهام المجدولة نيابةً عنك:

```shell
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

<a name="sub-minute-scheduled-tasks"></a>
### المهام المجدولة بتكرار أقل من دقيقة

في معظم أنظمة التشغيل، تقتصر مهام cron على العمل مرة واحدة في الدقيقة على الأكثر. لكن مجدول Laravel يتيح لك جدولة المهام لتعمل على فترات أقصر، قد تصل إلى مرة كل ثانية:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    DB::table('recent_users')->delete();
})->everySecond();
```

وعند تعريف مهام بتكرار أقل من دقيقة في تطبيقك، يستمر الأمر `schedule:run` في العمل حتى نهاية الدقيقة الحالية بدلًا من الخروج فورًا. وهذا يتيح للأمر استدعاء جميع هذه المهام المطلوبة على مدار الدقيقة.

ولأن المهام ذات التكرار الأقل من دقيقة التي تستغرق وقتًا أطول من المتوقع قد تؤخر تنفيذ المهام اللاحقة منها، يُنصح بأن ترسل جميع هذه المهام مهامَّ إلى قائمة الانتظار أو تشغّل أوامر في الخلفية لتتولى المعالجة الفعلية للمهمة:

```php
use App\Jobs\DeleteRecentUsers;

Schedule::job(new DeleteRecentUsers)->everyTenSeconds();

Schedule::command('users:delete')->everyTenSeconds()->runInBackground();
```

<a name="interrupting-sub-minute-tasks"></a>
#### مقاطعة المهام ذات التكرار الأقل من دقيقة

بما أن الأمر `schedule:run` يعمل طوال الدقيقة التي استُدعي فيها عند تعريف مهام بتكرار أقل من دقيقة، فقد تحتاج أحيانًا إلى مقاطعة الأمر عند نشر تطبيقك. وإلا فإن نسخة الأمر `schedule:run` التي تعمل بالفعل ستواصل استخدام شيفرة تطبيقك المنشورة سابقًا حتى تنتهي الدقيقة الحالية.

ولمقاطعة استدعاءات `schedule:run` الجارية، يمكنك إضافة الأمر `schedule:interrupt` إلى سكربت نشر تطبيقك. وينبغي استدعاء هذا الأمر بعد انتهاء نشر تطبيقك:

```shell
php artisan schedule:interrupt
```

<a name="running-the-scheduler-locally"></a>
### تشغيل المجدول محليًا

عادةً لا تضيف إدخال cron للمجدول إلى جهاز التطوير المحلي. وبدلًا من ذلك، يمكنك استخدام أمر Artisan `schedule:work`. يعمل هذا الأمر في المقدمة ويستدعي المجدول كل دقيقة إلى أن تنهي الأمر. وعند تعريف مهام بتكرار أقل من دقيقة، سيواصل المجدول العمل داخل كل دقيقة لمعالجة تلك المهام:

```shell
php artisan schedule:work
```

<a name="task-output"></a>
## مخرجات المهام

يوفّر مجدول Laravel عدة توابع مريحة للتعامل مع المخرجات التي تولّدها المهام المجدولة. أولًا، باستخدام التابع `sendOutputTo`، يمكنك إرسال المخرجات إلى ملف لفحصها لاحقًا:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')
    ->daily()
    ->sendOutputTo($filePath);
```

وإذا أردت إلحاق المخرجات بملف معيّن، فيمكنك استخدام التابع `appendOutputTo`:

```php
Schedule::command('emails:send')
    ->daily()
    ->appendOutputTo($filePath);
```

وباستخدام التابع `emailOutputTo`، يمكنك إرسال المخرجات بالبريد الإلكتروني إلى عنوان بريد تختاره. وقبل إرسال مخرجات مهمة بالبريد، ينبغي أن تُعِدّ [خدمات البريد الإلكتروني](/docs/{{version}}/mail) في Laravel:

```php
Schedule::command('report:generate')
    ->daily()
    ->sendOutputTo($filePath)
    ->emailOutputTo('taylor@example.com');
```

وإذا أردت إرسال المخرجات بالبريد فقط عندما ينتهي أمر Artisan أو أمر النظام المجدول برمز خروج غير صفري، فاستخدم التابع `emailOutputOnFailure`:

```php
Schedule::command('report:generate')
    ->daily()
    ->emailOutputOnFailure('taylor@example.com');
```

> [!WARNING]
> التوابع `emailOutputTo` و`emailOutputOnFailure` و`sendOutputTo` و`appendOutputTo` خاصة بالتابعين `command` و`exec` فقط.

<a name="task-hooks"></a>
## خطافات المهام

باستخدام التابعين `before` و`after`، يمكنك تحديد شيفرة تُنفَّذ قبل تنفيذ المهمة المجدولة وبعده:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')
    ->daily()
    ->before(function () {
        // The task is about to execute...
    })
    ->after(function () {
        // The task has executed...
    });
```

يتيح لك التابعان `onSuccess` و`onFailure` تحديد شيفرة تُنفَّذ إذا نجحت المهمة المجدولة أو فشلت. ويعني الفشل أن أمر Artisan أو أمر النظام المجدول انتهى برمز خروج غير صفري:

```php
Schedule::command('emails:send')
    ->daily()
    ->onSuccess(function () {
        // The task succeeded...
    })
    ->onFailure(function () {
        // The task failed...
    });
```

وإذا كانت هناك مخرجات متاحة من أمرك، فيمكنك الوصول إليها في الخطافات `after` أو `onSuccess` أو `onFailure` بتحديد النوع (type-hint) `Illuminate\Support\Stringable` للوسيط `$output` في تعريف الدالة المغلقة للخطاف:

```php
use Illuminate\Support\Stringable;

Schedule::command('emails:send')
    ->daily()
    ->onSuccess(function (Stringable $output) {
        // The task succeeded...
    })
    ->onFailure(function (Stringable $output) {
        // The task failed...
    });
```

<a name="pinging-urls"></a>
#### إرسال ping إلى الروابط

باستخدام التابعين `pingBefore` و`thenPing`، يمكن للمجدول إرسال ping تلقائيًا إلى رابط URL معيّن قبل تنفيذ المهمة أو بعده. ويفيد ذلك في إخطار خدمة خارجية، مثل [Envoyer](https://envoyer.io)، بأن مهمتك المجدولة على وشك البدء أو انتهى تنفيذها:

```php
Schedule::command('emails:send')
    ->daily()
    ->pingBefore($url)
    ->thenPing($url);
```

ويمكن استخدام التابعين `pingOnSuccess` و`pingOnFailure` لإرسال ping إلى رابط URL معيّن فقط إذا نجحت المهمة أو فشلت. ويعني الفشل أن أمر Artisan أو أمر النظام المجدول انتهى برمز خروج غير صفري:

```php
Schedule::command('emails:send')
    ->daily()
    ->pingOnSuccess($successUrl)
    ->pingOnFailure($failureUrl);
```

ويمكن استخدام التوابع `pingBeforeIf` و`thenPingIf` و`pingOnSuccessIf` و`pingOnFailureIf` لإرسال ping إلى رابط URL معيّن فقط إذا كان شرط معيّن `true`:

```php
Schedule::command('emails:send')
    ->daily()
    ->pingBeforeIf($condition, $url)
    ->thenPingIf($condition, $url);

Schedule::command('emails:send')
    ->daily()
    ->pingOnSuccessIf($condition, $successUrl)
    ->pingOnFailureIf($condition, $failureUrl);
```

<a name="events"></a>
## الأحداث

يُطلق Laravel مجموعة متنوعة من [الأحداث](/docs/{{version}}/events) أثناء عملية الجدولة. ويمكنك [تعريف مستمعين](/docs/{{version}}/events) لأي من الأحداث التالية:

<div class="overflow-auto">

| اسم الحدث                                                   |
| ----------------------------------------------------------- |
| `Illuminate\Console\Events\ScheduledTaskStarting`           |
| `Illuminate\Console\Events\ScheduledTaskFinished`           |
| `Illuminate\Console\Events\ScheduledBackgroundTaskFinished` |
| `Illuminate\Console\Events\ScheduledTaskSkipped`            |
| `Illuminate\Console\Events\ScheduledTaskFailed`             |

</div>
