# جدولة المهام

- [مقدمة](#introduction)
- [تعريف الجداول](#defining-schedules)
    - [جدولة أوامر Artisan](#scheduling-artisan-commands)
    - [جدولة الـ jobs في الـ queue](#scheduling-queued-jobs)
    - [جدولة أوامر الصدفة](#scheduling-shell-commands)
    - [خيارات تكرار الجدولة](#schedule-frequency-options)
    - [المناطق الزمنية](#timezones)
    - [منع تداخل المهام](#preventing-task-overlaps)
    - [تشغيل المهام على خادم واحد](#running-tasks-on-one-server)
    - [المهام في الخلفية](#background-tasks)
    - [وضع الصيانة](#maintenance-mode)
    - [إيقاف المهام المجدولة مؤقتًا](#pausing-scheduled-tasks)
    - [مجموعات الجدولة](#schedule-groups)
- [تشغيل الـ scheduler](#running-the-scheduler)
    - [المهام المجدولة بتكرار أقل من دقيقة](#sub-minute-scheduled-tasks)
    - [تشغيل الـ scheduler محليًا](#running-the-scheduler-locally)
- [مخرجات المهام](#task-output)
- [الـ hooks الخاصة بالمهام](#task-hooks)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

ربما كنت في الماضي تكتب إدخال إعداد cron لكل مهمة تحتاج إلى جدولتها على خادمك (server). لكن هذا قد يصبح مزعجًا بسرعة، لأن جدول مهامك لم يعد ضمن نظام التحكم في الإصدارات، وعليك الدخول إلى خادمك عبر SSH لعرض إدخالات cron الحالية أو إضافة إدخالات جديدة.

يقدّم الـ scheduler في Laravel أسلوبًا جديدًا لإدارة المهام المجدولة على خادمك. فهو يتيح لك تعريف جدول أوامرك بأسلوب سلس (fluent) ومعبّر داخل تطبيق Laravel نفسه. وعند استخدام الـ scheduler، لا تحتاج على خادمك إلا إلى إدخال cron واحد. ويُعرَّف جدول مهامك عادةً في الملف `routes/console.php` في تطبيقك.

<a name="defining-schedules"></a>
## تعريف الجداول

يمكنك تعريف جميع مهامك المجدولة في الملف `routes/console.php` في تطبيقك. وللبدء، لنلقِ نظرة على مثال. في هذا المثال سنجدول closure يُستدعى كل يوم عند منتصف الليل. وداخل الـ closure سننفّذ query على قاعدة البيانات لتفريغ جدول:

```php
<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    DB::table('recent_users')->delete();
})->daily();
```

وإلى جانب الجدولة باستخدام الـ closures، يمكنك أيضًا جدولة [كائنات (object) قابلة للاستدعاء (invokable)](https://secure.php.net/manual/en/language.oop5.magic.php#object.invoke). وهي أصناف (class) PHP بسيطة تحتوي على الدالة `__invoke`:

```php
Schedule::call(new DeleteRecentUsers)->daily();
```

وإذا كنت تفضّل تخصيص الملف `routes/console.php` لتعريفات الأوامر فقط، فيمكنك استخدام الدالة `withSchedule` في الملف `bootstrap/app.php` في تطبيقك لتعريف مهامك المجدولة. تقبل هذه الدالة closure يتلقى نسخة (instance) من الـ scheduler:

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

وإلى جانب جدولة الـ closures، يمكنك أيضًا جدولة [أوامر Artisan](/docs/{{version}}/artisan) وأوامر النظام. فمثلًا، يمكنك استخدام الدالة `command` لجدولة أمر Artisan باستخدام اسم الأمر أو صنفه (class).

وعند جدولة أوامر Artisan باستخدام اسم صنف الأمر، يمكنك تمرير مصفوفة (array) من وسائط (argument) سطر الأوامر الإضافية التي ينبغي تزويد الأمر بها عند استدعائه:

```php
use App\Console\Commands\SendEmailsCommand;
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send Taylor --force')->daily();

Schedule::command(SendEmailsCommand::class, ['Taylor', '--force'])->daily();
```

<a name="scheduling-artisan-closure-commands"></a>
#### جدولة أوامر Artisan المعرّفة بـ closures

إذا أردت جدولة أمر Artisan معرّف بـ closure، فيمكنك استدعاء دوال الجدولة بالتسلسل بعد تعريف الأمر:

```php
Artisan::command('delete:recent-users', function () {
    DB::table('recent_users')->delete();
})->purpose('Delete recent users')->daily();
```

وإذا احتجت إلى تمرير وسائط (argument) إلى أمر الـ closure، فيمكنك تزويده بها عبر الدالة `schedule`:

```php
Artisan::command('emails:send {user} {--force}', function ($user) {
    // ...
})->purpose('Send emails to the specified user')->schedule(['Taylor', '--force'])->daily();
```

<a name="scheduling-queued-jobs"></a>
### جدولة الـ jobs في الـ queue

يمكن استخدام الدالة `job` لجدولة [job في الـ queue](/docs/{{version}}/queues). توفّر هذه الدالة طريقة مريحة لجدولة الـ jobs في الـ queue دون استخدام الدالة `call` لتعريف closures تضع الـ job في الـ queue:

```php
use App\Jobs\Heartbeat;
use Illuminate\Support\Facades\Schedule;

Schedule::job(new Heartbeat)->everyFiveMinutes();
```

ويمكن تمرير وسيطين (argument) ثانٍ وثالث اختياريين إلى الدالة `job` لتحديد اسم الـ queue واتصاله اللذين ينبغي استخدامهما لوضع الـ job في الـ queue:

```php
use App\Jobs\Heartbeat;
use Illuminate\Support\Facades\Schedule;

// Dispatch the job to the "heartbeats" queue on the "sqs" connection...
Schedule::job(new Heartbeat, 'heartbeats', 'sqs')->everyFiveMinutes();
```

<a name="scheduling-shell-commands"></a>
### جدولة أوامر الصدفة

يمكن استخدام الدالة `exec` لإصدار أمر إلى نظام التشغيل:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::exec('node /home/forge/script.js')->daily();
```

<a name="schedule-frequency-options"></a>
### خيارات تكرار الجدولة

رأينا بالفعل بضعة أمثلة على كيفية ضبط مهمة لتعمل على فترات محددة. لكن هناك تكرارات جدولة أخرى كثيرة يمكنك إسنادها إلى المهمة:

<div class="overflow-auto">

| الدالة                             | الوصف                                                    |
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

يمكن دمج هذه الدوال مع قيود (constraint) إضافية لإنشاء جداول أدق تعمل في أيام معينة من الأسبوع فقط. فمثلًا، يمكنك جدولة أمر ليعمل أسبوعيًا يوم الاثنين:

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

| الدالة                                   | الوصف                                                  |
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

يمكن استخدام الدالة `days` لحصر تنفيذ المهمة في أيام محددة من الأسبوع. فمثلًا، يمكنك جدولة أمر ليعمل كل ساعة أيام الأحد والأربعاء:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')
    ->hourly()
    ->days([0, 3]);
```

وبدلًا من ذلك، يمكنك استخدام الثوابت (constant) المتاحة في الصنف `Illuminate\Console\Scheduling\Schedule` عند تحديد الأيام التي ينبغي أن تعمل فيها المهمة:

```php
use Illuminate\Support\Facades;
use Illuminate\Console\Scheduling\Schedule;

Facades\Schedule::command('emails:send')
    ->hourly()
    ->days([Schedule::SUNDAY, Schedule::WEDNESDAY]);
```

<a name="between-time-constraints"></a>
#### قيود الفترة الزمنية

يمكن استخدام الدالة `between` لحصر تنفيذ المهمة بحسب وقت اليوم:

```php
Schedule::command('emails:send')
    ->hourly()
    ->between('7:00', '22:00');
```

وبالمثل، يمكن استخدام الدالة `unlessBetween` لمنع تنفيذ المهمة خلال فترة زمنية:

```php
Schedule::command('emails:send')
    ->hourly()
    ->unlessBetween('23:00', '4:00');
```

<a name="truth-test-constraints"></a>
#### قيود اختبار الصحة

يمكن استخدام الدالة `when` لحصر تنفيذ المهمة بحسب نتيجة اختبار صحة معيّن. وبعبارة أخرى، إذا أرجع الـ closure المعطى القيمة `true`، فستُنفَّذ المهمة ما دامت لا توجد شروط تقييد أخرى تمنعها من العمل:

```php
Schedule::command('emails:send')->daily()->when(function () {
    return true;
});
```

ويمكن اعتبار الدالة `skip` عكس `when`. فإذا أرجعت الدالة `skip` القيمة `true`، فلن تُنفَّذ المهمة المجدولة:

```php
Schedule::command('emails:send')->daily()->skip(function () {
    return true;
});
```

وعند استخدام الدوال `when` المتسلسلة، لن يُنفَّذ الأمر المجدول إلا إذا أرجعت جميع شروط `when` القيمة `true`.

<a name="environment-constraints"></a>
#### قيود البيئة

يمكن استخدام الدالة `environments` لتنفيذ المهام في البيئات المعطاة فقط (كما يحددها [متغير البيئة](/docs/{{version}}/configuration#environment-configuration) `APP_ENV`):

```php
Schedule::command('emails:send')
    ->daily()
    ->environments(['staging', 'production']);
```

<a name="timezones"></a>
### المناطق الزمنية

باستخدام الدالة `timezone`، يمكنك تحديد أن وقت المهمة المجدولة يُفسَّر ضمن منطقة زمنية معينة:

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

افتراضيًا، ستعمل المهام المجدولة حتى لو كانت النسخة (instance) السابقة من المهمة لا تزال قيد التشغيل. ولمنع ذلك، يمكنك استخدام الدالة `withoutOverlapping`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')->withoutOverlapping();
```

في هذا المثال، سيعمل [أمر Artisan](/docs/{{version}}/artisan) `emails:send` كل دقيقة إذا لم يكن قيد التشغيل بالفعل. وتفيد الدالة `withoutOverlapping` خصوصًا إذا كانت لديك مهام تتفاوت مدة تنفيذها تفاوتًا كبيرًا، مما يمنعك من التنبؤ بدقة بالمدة التي ستستغرقها مهمة معينة.

وإذا لزم الأمر، يمكنك تحديد عدد الدقائق التي يجب أن تمر قبل انتهاء صلاحية قفل «منع التداخل». افتراضيًا، تنتهي صلاحية القفل بعد 24 ساعة:

```php
Schedule::command('emails:send')->withoutOverlapping(10);
```

خلف الكواليس، تستخدم الدالة `withoutOverlapping` [الـ cache](/docs/{{version}}/cache) في تطبيقك للحصول على الأقفال. وإذا لزم الأمر، يمكنك مسح هذه الأقفال من الـ cache باستخدام أمر Artisan `schedule:clear-cache`. وعادةً لا يلزم ذلك إلا إذا علقت مهمة بسبب مشكلة غير متوقعة في الخادم (server).

<a name="running-tasks-on-one-server"></a>
### تشغيل المهام على خادم واحد

> [!WARNING]
> لاستخدام هذه الميزة، يجب أن يستخدم تطبيقك أحد الـ cache drivers `database` أو `memcached` أو `dynamodb` أو `redis` بوصفه الـ cache driver الافتراضي لتطبيقك. بالإضافة إلى ذلك، يجب أن تتصل جميع الخوادم (server) بخادم الـ cache المركزي نفسه.

إذا كان الـ scheduler في تطبيقك يعمل على عدة خوادم، فيمكنك حصر job مجدول بحيث يُنفَّذ على خادم واحد فقط. فمثلًا، افترض أن لديك مهمة مجدولة تنشئ تقريرًا جديدًا مساء كل يوم جمعة. إذا كان الـ scheduler يعمل على ثلاثة خوادم تشغّل الـ workers، فستعمل المهمة المجدولة على الخوادم الثلاثة جميعها وتنشئ التقرير ثلاث مرات. وهذا غير مرغوب!

وللإشارة إلى أن المهمة ينبغي أن تعمل على خادم واحد فقط، استخدم الدالة `onOneServer` عند تعريف المهمة المجدولة. وسيحصل أول خادم يتسلم المهمة على الـ atomic lock الخاص بها لمنع الخوادم الأخرى من تشغيل المهمة نفسها في الوقت نفسه:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('report:generate')
    ->fridays()
    ->at('17:00')
    ->onOneServer();
```

ولتطبيق `onOneServer` على جميع المهام المجدولة، يمكنك استدعاء الدالة `alwaysOnOneServer` في الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Schedule;

public function boot(): void
{
    Schedule::alwaysOnOneServer();
}
```

وتُستثنى الـ closures المجدولة التي ليس لها [اسم](#naming-unique-jobs)، وستستمر في العمل على كل خادم.

ويمكنك استخدام الدالة `useCache` لتخصيص الـ cache store الذي يستخدمه الـ scheduler للحصول على الـ atomic locks اللازمة لمهام الخادم الواحد:

```php
Schedule::useCache('database');
```

<a name="naming-unique-jobs"></a>
#### تسمية الـ jobs التي تعمل على خادم واحد

قد تحتاج أحيانًا إلى جدولة الـ job نفسه بحيث يعمل dispatch له بمعاملات (parameter) مختلفة، مع الاستمرار في توجيه Laravel إلى تشغيل كل تركيبة من الـ job على خادم واحد (server). ولتحقيق ذلك، يمكنك إسناد اسم فريد إلى كل تعريف جدولة عبر الدالة `name`:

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

وبالمثل، يجب إسناد اسم إلى الـ closures المجدولة إذا كان المقصود تشغيلها على خادم واحد:

```php
Schedule::call(fn () => User::resetApiRequestCount())
    ->name('reset-api-request-count')
    ->daily()
    ->onOneServer();
```

<a name="background-tasks"></a>
### المهام في الخلفية

افتراضيًا، تُنفَّذ المهام المتعددة المجدولة في الوقت نفسه بالتتابع بحسب ترتيب تعريفها في الدالة `schedule`. وإذا كانت لديك مهام طويلة التشغيل، فقد يؤدي ذلك إلى بدء المهام اللاحقة في وقت متأخر كثيرًا عمّا هو متوقع. وإذا أردت تشغيل المهام في الخلفية كي تعمل جميعها في آن واحد، فيمكنك استخدام الدالة `runInBackground`:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('analytics:report')
    ->daily()
    ->runInBackground();
```

> [!WARNING]
> لا يمكن استخدام الدالة `runInBackground` إلا عند جدولة المهام عبر الدالتين `command` و`exec`.

<a name="maintenance-mode"></a>
### وضع الصيانة

لن تعمل المهام المجدولة في تطبيقك حين يكون التطبيق في [وضع الصيانة](/docs/{{version}}/configuration#maintenance-mode)، لأننا لا نريد أن تتداخل مهامك مع أي صيانة غير مكتملة تجريها على خادمك (server). لكن إذا أردت إجبار مهمة على العمل حتى في وضع الصيانة، فيمكنك استدعاء الدالة `evenInMaintenanceMode` عند تعريف المهمة:

```php
Schedule::command('emails:send')->evenInMaintenanceMode();
```

<a name="pausing-scheduled-tasks"></a>
### إيقاف المهام المجدولة مؤقتًا

يمكنك إيقاف معالجة المهام المجدولة مؤقتًا دون تغيير الشيفرة المنشورة، باستخدام أمر Artisan `schedule:pause`:

```shell
php artisan schedule:pause
```

وما دام الـ scheduler متوقفًا مؤقتًا، فلن تعمل أي مهمة مجدولة. ويمكنك استئناف معالجة المهام المجدولة باستخدام الأمر `schedule:continue`:

```shell
php artisan schedule:continue
```

وإذا كان ينبغي لمهمة ما أن تعمل رغم إيقاف الـ scheduler مؤقتًا، فيمكنك وسمها بالدالة `evenWhenPaused`:

```php
Schedule::command('emails:send')->evenWhenPaused();
```

<a name="schedule-groups"></a>
### مجموعات الجدولة

عند تعريف عدة مهام مجدولة بإعدادات متشابهة، يمكنك استخدام ميزة تجميع المهام في Laravel لتجنب تكرار الإعدادات نفسها لكل مهمة. ويبسّط تجميع المهام شيفرتك ويضمن الاتساق بين المهام المترابطة.

ولإنشاء مجموعة من المهام المجدولة، استدعِ دوال إعداد المهمة المطلوبة، ثم الدالة `group`. تقبل الدالة `group` closure مسؤول عن تعريف المهام التي تشترك في الإعدادات المحددة:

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
## تشغيل الـ scheduler

بعد أن تعلمنا كيفية تعريف المهام المجدولة، لنناقش كيفية تشغيلها فعليًا على خادمنا (server). يقيّم أمر Artisan `schedule:run` جميع مهامك المجدولة ويحدد ما إذا كان ينبغي تشغيلها بناءً على الوقت الحالي للخادم.

لذا، عند استخدام الـ scheduler في Laravel، لا نحتاج إلا إلى إضافة إدخال إعداد cron واحد إلى خادمنا يشغّل الأمر `schedule:run` كل دقيقة. وإذا كنت لا تعرف كيفية إضافة إدخالات cron إلى خادمك، ففكّر في استخدام منصة مُدارة مثل [Laravel Cloud](https://cloud.laravel.com) التي يمكنها إدارة تنفيذ المهام المجدولة نيابةً عنك:

```shell
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

<a name="sub-minute-scheduled-tasks"></a>
### المهام المجدولة بتكرار أقل من دقيقة

في معظم أنظمة التشغيل، تقتصر الـ cron jobs على العمل مرة واحدة في الدقيقة على الأكثر. لكن الـ scheduler في Laravel يتيح لك جدولة المهام لتعمل على فترات أقصر، قد تصل إلى مرة كل ثانية:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::call(function () {
    DB::table('recent_users')->delete();
})->everySecond();
```

وعند تعريف مهام بتكرار أقل من دقيقة في تطبيقك، يستمر الأمر `schedule:run` في العمل حتى نهاية الدقيقة الحالية بدلًا من الخروج فورًا. وهذا يتيح للأمر استدعاء جميع هذه المهام المطلوبة على مدار الدقيقة.

ولأن المهام ذات التكرار الأقل من دقيقة التي تستغرق وقتًا أطول من المتوقع قد تؤخر تنفيذ المهام اللاحقة منها، يُنصح بأن تعمل جميع هذه المهام dispatch للـ jobs في الـ queue أو للأوامر في الخلفية لتتولى المعالجة الفعلية للمهمة:

```php
use App\Jobs\DeleteRecentUsers;

Schedule::job(new DeleteRecentUsers)->everyTenSeconds();

Schedule::command('users:delete')->everyTenSeconds()->runInBackground();
```

<a name="interrupting-sub-minute-tasks"></a>
#### مقاطعة المهام ذات التكرار الأقل من دقيقة

بما أن الأمر `schedule:run` يعمل طوال الدقيقة التي استُدعي فيها عند تعريف مهام بتكرار أقل من دقيقة، فقد تحتاج أحيانًا إلى مقاطعة الأمر عند نشر تطبيقك. وإلا فإن نسخة (instance) من الأمر `schedule:run` التي تعمل بالفعل ستواصل استخدام شيفرة تطبيقك المنشورة سابقًا حتى تنتهي الدقيقة الحالية.

ولمقاطعة استدعاءات `schedule:run` الجارية، يمكنك إضافة الأمر `schedule:interrupt` إلى سكربت نشر تطبيقك. وينبغي استدعاء هذا الأمر بعد انتهاء نشر تطبيقك:

```shell
php artisan schedule:interrupt
```

<a name="running-the-scheduler-locally"></a>
### تشغيل الـ scheduler محليًا

عادةً لا تضيف إدخال cron للـ scheduler إلى جهاز التطوير المحلي. وبدلًا من ذلك، يمكنك استخدام أمر Artisan `schedule:work`. يعمل هذا الأمر في المقدمة ويستدعي الـ scheduler كل دقيقة إلى أن تنهي الأمر. وعند تعريف مهام بتكرار أقل من دقيقة، سيواصل الـ scheduler العمل داخل كل دقيقة لمعالجة تلك المهام:

```shell
php artisan schedule:work
```

<a name="task-output"></a>
## مخرجات المهام

يوفّر الـ scheduler في Laravel عدة دوال مريحة للتعامل مع المخرجات التي تولّدها المهام المجدولة. أولًا، باستخدام الدالة `sendOutputTo`، يمكنك إرسال المخرجات إلى ملف لفحصها لاحقًا:

```php
use Illuminate\Support\Facades\Schedule;

Schedule::command('emails:send')
    ->daily()
    ->sendOutputTo($filePath);
```

وإذا أردت إلحاق المخرجات بملف معيّن، فيمكنك استخدام الدالة `appendOutputTo`:

```php
Schedule::command('emails:send')
    ->daily()
    ->appendOutputTo($filePath);
```

وباستخدام الدالة `emailOutputTo`، يمكنك إرسال المخرجات بالبريد الإلكتروني إلى عنوان بريد تختاره. وقبل إرسال مخرجات مهمة بالبريد، ينبغي أن تُعِدّ [خدمات البريد الإلكتروني](/docs/{{version}}/mail) في Laravel:

```php
Schedule::command('report:generate')
    ->daily()
    ->sendOutputTo($filePath)
    ->emailOutputTo('taylor@example.com');
```

وإذا أردت إرسال المخرجات بالبريد فقط عندما ينتهي أمر Artisan أو أمر النظام المجدول برمز خروج غير صفري، فاستخدم الدالة `emailOutputOnFailure`:

```php
Schedule::command('report:generate')
    ->daily()
    ->emailOutputOnFailure('taylor@example.com');
```

> [!WARNING]
> الدوال `emailOutputTo` و`emailOutputOnFailure` و`sendOutputTo` و`appendOutputTo` خاصة بالدالتين `command` و`exec` فقط.

<a name="task-hooks"></a>
## الـ hooks الخاصة بالمهام

باستخدام الدالتين `before` و`after`، يمكنك تحديد شيفرة تُنفَّذ قبل تنفيذ المهمة المجدولة وبعده:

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

يتيح لك الدالتان `onSuccess` و`onFailure` تحديد شيفرة تُنفَّذ إذا نجحت المهمة المجدولة أو فشلت. ويعني الفشل أن أمر Artisan أو أمر النظام المجدول انتهى برمز خروج غير صفري:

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

وإذا كانت هناك مخرجات متاحة من أمرك، فيمكنك الوصول إليها في الـ hooks `after` أو `onSuccess` أو `onFailure` بتحديد النوع (type-hint) `Illuminate\Support\Stringable` للوسيط `$output` في تعريف الـ closure الخاص بالـ hook:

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
#### إرسال ping إلى الـ URLs

باستخدام الدالتين `pingBefore` و`thenPing`، يمكن للـ scheduler إرسال ping تلقائيًا إلى URL معيّن قبل تنفيذ المهمة أو بعده. ويفيد ذلك في إخطار خدمة خارجية، مثل [Envoyer](https://envoyer.io)، بأن مهمتك المجدولة على وشك البدء أو انتهى تنفيذها:

```php
Schedule::command('emails:send')
    ->daily()
    ->pingBefore($url)
    ->thenPing($url);
```

ويمكن استخدام الدالتين `pingOnSuccess` و`pingOnFailure` لإرسال ping إلى URL معيّن فقط إذا نجحت المهمة أو فشلت. ويعني الفشل أن أمر Artisan أو أمر النظام المجدول انتهى برمز خروج غير صفري:

```php
Schedule::command('emails:send')
    ->daily()
    ->pingOnSuccess($successUrl)
    ->pingOnFailure($failureUrl);
```

ويمكن استخدام الدوال `pingBeforeIf` و`thenPingIf` و`pingOnSuccessIf` و`pingOnFailureIf` لإرسال ping إلى URL معيّن فقط إذا كان شرط معيّن `true`:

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

يعمل Laravel dispatch لمجموعة متنوعة من [الأحداث (event)](/docs/{{version}}/events) أثناء عملية الجدولة. ويمكنك [تعريف listeners](/docs/{{version}}/events) لأي من الأحداث التالية:

<div class="overflow-auto">

| اسم الحدث                                                   |
| ----------------------------------------------------------- |
| `Illuminate\Console\Events\ScheduledTaskStarting`           |
| `Illuminate\Console\Events\ScheduledTaskFinished`           |
| `Illuminate\Console\Events\ScheduledBackgroundTaskFinished` |
| `Illuminate\Console\Events\ScheduledTaskSkipped`            |
| `Illuminate\Console\Events\ScheduledTaskFailed`             |

</div>
