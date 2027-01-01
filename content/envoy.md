# Laravel Envoy

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [كتابة المهام](#writing-tasks)
    - [تعريف المهام](#defining-tasks)
    - [الخوادم المتعددة](#multiple-servers)
    - [الإعداد المسبق](#setup)
    - [المتغيرات](#variables)
    - [القصص](#stories)
    - [الـ hooks](#completion-hooks)
- [تشغيل المهام](#running-tasks)
    - [تأكيد تنفيذ المهمة](#confirming-task-execution)
- [الإشعارات](#notifications)
    - [Slack](#slack)
    - [Discord](#discord)
    - [Telegram](#telegram)
    - [Microsoft Teams](#microsoft-teams)

<a name="introduction"></a>
## مقدمة

[Laravel Envoy](https://github.com/laravel/envoy) أداة لتنفيذ المهام الشائعة التي تشغّلها على خوادمك (server) البعيدة. باستخدام صياغة (syntax) على غرار [Blade](/docs/{{version}}/blade)، يمكنك بسهولة إعداد مهام للنشر وأوامر Artisan وغيرها. يدعم Envoy حاليًا نظامي التشغيل Mac وLinux فقط، لكن يمكن تشغيله على Windows باستخدام [WSL2](https://docs.microsoft.com/en-us/windows/wsl/install-win10).

<a name="installation"></a>
## التثبيت

ثبّت Envoy أولًا في مشروعك باستخدام مدير الـ packages Composer:

```shell
composer require laravel/envoy --dev
```

بعد تثبيت Envoy، سيتوفر الملف التنفيذي الخاص به في المجلد `vendor/bin` في تطبيقك:

```shell
php vendor/bin/envoy
```

<a name="writing-tasks"></a>
## كتابة المهام

<a name="defining-tasks"></a>
### تعريف المهام

المهام هي اللبنة الأساسية في Envoy. تحدّد المهمة أوامر الصدفة (shell) التي يجب أن تُنفَّذ على خوادمك (server) البعيدة عند استدعاء المهمة. فمثلًا، يمكنك تعريف مهمة تنفّذ الأمر `php artisan queue:restart` على جميع الخوادم التي تشغّل الـ queue workers في تطبيقك.

يجب تعريف جميع مهام Envoy في ملف `Envoy.blade.php` في جذر تطبيقك. إليك مثالًا للبدء:

```blade
@servers(['web' => ['user@192.168.1.1'], 'workers' => ['user@192.168.1.2']])

@task('restart-queues', ['on' => 'workers'])
    cd /home/user/example.com
    php artisan queue:restart
@endtask
```

كما ترى، تُعرَّف مصفوفة `@servers` في أعلى الملف، مما يتيح لك الإشارة إلى هذه الخوادم عبر الخيار `on` في تعريفات المهام. يجب أن يكون التصريح `@servers` دائمًا في سطر واحد. ضع داخل التصريحات `@task` أوامر الصدفة التي يجب تنفيذها على خوادمك عند استدعاء المهمة.

<a name="local-tasks"></a>
#### المهام المحلية

يمكنك إجبار سكربت على العمل على حاسوبك المحلي بتحديد عنوان IP الخاص بالخادم (server) على أنه `127.0.0.1`:

```blade
@servers(['localhost' => '127.0.0.1'])
```

<a name="importing-envoy-tasks"></a>
#### استيراد مهام Envoy

باستخدام الـ directive `@import` يمكنك استيراد ملفات Envoy أخرى لتُضاف قصصها (stories) ومهامها إلى ملفك. بعد استيراد الملفات، يمكنك تنفيذ المهام التي تحتوي عليها كما لو كانت معرّفة في ملف Envoy الخاص بك:

```blade
@import('vendor/package/Envoy.blade.php')
```

<a name="multiple-servers"></a>
### الخوادم المتعددة

يتيح لك Envoy تشغيل مهمة على عدة خوادم (server) بسهولة. أضف أولًا خوادم إضافية إلى التصريح `@servers`، وأعطِ كل خادم اسمًا فريدًا. بعد تعريف الخوادم الإضافية، يمكنك سرد كل خادم في المصفوفة `on` الخاصة بالمهمة:

```blade
@servers(['web-1' => '192.168.1.1', 'web-2' => '192.168.1.2'])

@task('deploy', ['on' => ['web-1', 'web-2']])
    cd /home/user/example.com
    git pull origin {{ $branch }}
    php artisan migrate --force
@endtask
```

<a name="parallel-execution"></a>
#### التنفيذ المتوازي

افتراضيًا، تُنفَّذ المهام على كل خادم (server) بالتسلسل. أي إن المهمة تنتهي من العمل على الخادم الأول قبل أن تبدأ على الخادم الثاني. إذا أردت تشغيل مهمة على عدة خوادم بالتوازي، فأضف الخيار `parallel` إلى تعريف المهمة:

```blade
@servers(['web-1' => '192.168.1.1', 'web-2' => '192.168.1.2'])

@task('deploy', ['on' => ['web-1', 'web-2'], 'parallel' => true])
    cd /home/user/example.com
    git pull origin {{ $branch }}
    php artisan migrate --force
@endtask
```

<a name="setup"></a>
### الإعداد المسبق

قد تحتاج أحيانًا إلى تنفيذ شيفرة PHP أيًّا كانت قبل تشغيل مهام Envoy. يمكنك استخدام الـ directive `@setup` لتعريف كتلة من شيفرة PHP تُنفَّذ قبل مهامك:

```blade
@setup
    $now = new DateTime;
@endsetup
```

إذا احتجت إلى تضمين ملفات PHP أخرى قبل تنفيذ مهمتك، فيمكنك استخدام الـ directive `@include` في أعلى ملف `Envoy.blade.php`:

```blade
@include('vendor/autoload.php')

@task('restart-queues')
    # ...
@endtask
```

<a name="variables"></a>
### المتغيرات

عند الحاجة، يمكنك تمرير وسائط (argument) إلى مهام Envoy بتحديدها في سطر الأوامر عند استدعاء Envoy:

```shell
php vendor/bin/envoy run deploy --branch=master
```

يمكنك الوصول إلى هذه الخيارات داخل مهامك باستخدام صياغة (syntax) «الطباعة» (echo) في Blade. ويمكنك أيضًا تعريف عبارات `if` وحلقات تكرار من Blade داخل مهامك. فمثلًا، لنتحقق من وجود المتغير `$branch` قبل تنفيذ الأمر `git pull`:

```blade
@servers(['web' => ['user@192.168.1.1']])

@task('deploy', ['on' => 'web'])
    cd /home/user/example.com

    @if ($branch)
        git pull origin {{ $branch }}
    @endif

    php artisan migrate --force
@endtask
```

<a name="stories"></a>
### القصص

تجمع القصص (stories) مجموعة من المهام تحت اسم واحد مناسب. فمثلًا، قد تشغّل القصة `deploy` المهمتين `update-code` و`install-dependencies` بسرد اسمي المهمتين داخل تعريفها:

```blade
@servers(['web' => ['user@192.168.1.1']])

@story('deploy')
    update-code
    install-dependencies
@endstory

@task('update-code')
    cd /home/user/example.com
    git pull origin master
@endtask

@task('install-dependencies')
    cd /home/user/example.com
    composer install
@endtask
```

بعد كتابة القصة، يمكنك استدعاؤها بالطريقة نفسها التي تستدعي بها المهمة:

```shell
php vendor/bin/envoy run deploy
```

<a name="completion-hooks"></a>
### الـ hooks

تُنفَّذ عدة hooks عند تشغيل المهام والقصص. أنواع الـ hooks التي يدعمها Envoy هي `@before` و`@after` و`@error` و`@success` و`@finished`. تُفسَّر كل الشيفرة داخل هذه الـ hooks على أنها PHP وتُنفَّذ محليًا، لا على الخوادم (server) البعيدة التي تتعامل معها مهامك.

يمكنك تعريف أي عدد تريده من كل نوع من هذه الـ hooks. وستُنفَّذ بالترتيب الذي تظهر به في سكربت Envoy.

<a name="hook-before"></a>
#### `@before`

قبل تنفيذ كل مهمة، تُنفَّذ جميع الـ hooks `@before` المسجلة في سكربت Envoy. تتلقى الـ hooks `@before` اسم المهمة التي ستُنفَّذ:

```blade
@before
    if ($task === 'deploy') {
        // ...
    }
@endbefore
```

<a name="completion-after"></a>
#### `@after`

بعد تنفيذ كل مهمة، تُنفَّذ جميع الـ hooks `@after` المسجلة في سكربت Envoy. تتلقى الـ hooks `@after` اسم المهمة التي نُفِّذت:

```blade
@after
    if ($task === 'deploy') {
        // ...
    }
@endafter
```

<a name="completion-error"></a>
#### `@error`

بعد كل فشل لمهمة (أي انتهائها برمز حالة أكبر من `0`)، تُنفَّذ جميع الـ hooks `@error` المسجلة في سكربت Envoy. تتلقى الـ hooks `@error` اسم المهمة التي نُفِّذت:

```blade
@error
    if ($task === 'deploy') {
        // ...
    }
@enderror
```

<a name="completion-success"></a>
#### `@success`

إذا نُفِّذت جميع المهام دون أخطاء، تُنفَّذ جميع الـ hooks `@success` المسجلة في سكربت Envoy:

```blade
@success
    // ...
@endsuccess
```

<a name="completion-finished"></a>
#### `@finished`

بعد تنفيذ جميع المهام (بصرف النظر عن حالة الخروج)، تُنفَّذ جميع الـ hooks `@finished`. تتلقى الـ hooks `@finished` رمز حالة المهمة المنتهية، وقد يكون `null` أو عددًا صحيحًا (`integer`) أكبر من أو يساوي `0`:

```blade
@finished
    if ($exitCode > 0) {
        // There were errors in one of the tasks...
    }
@endfinished
```

<a name="running-tasks"></a>
## تشغيل المهام

لتشغيل مهمة أو قصة معرّفة في ملف `Envoy.blade.php` في تطبيقك، نفّذ الأمر `run` في Envoy ومرّر إليه اسم المهمة أو القصة التي تريد تنفيذها. سينفّذ Envoy المهمة ويعرض المخرجات القادمة من خوادمك (server) البعيدة أثناء تشغيلها:

```shell
php vendor/bin/envoy run deploy
```

<a name="confirming-task-execution"></a>
### تأكيد تنفيذ المهمة

إذا أردت أن يُطلب منك التأكيد قبل تشغيل مهمة معينة على خوادمك (server)، فأضف الـ directive `confirm` إلى تعريف المهمة. هذا الخيار مفيد خصوصًا في العمليات المدمّرة:

```blade
@task('deploy', ['on' => 'web', 'confirm' => true])
    cd /home/user/example.com
    git pull origin {{ $branch }}
    php artisan migrate
@endtask
```

<a name="notifications"></a>
## الإشعارات

<a name="slack"></a>
### Slack

يدعم Envoy إرسال الإشعارات إلى [Slack](https://slack.com) بعد تنفيذ كل مهمة. يقبل الـ directive `@slack` رابط URL لـ webhook في Slack واسم channel أو مستخدم. يمكنك الحصول على رابط URL الخاص بالـ webhook بإنشاء تكامل «Incoming WebHooks» من لوحة تحكم Slack.

يجب أن تمرّر رابط URL الكامل للـ webhook وسيطًا (argument) أول إلى الـ directive `@slack`. أما الوسيط الثاني فيجب أن يكون اسم channel (`#channel`) أو اسم مستخدم (`@user`):

```blade
@finished
    @slack('webhook-url', '#bots')
@endfinished
```

افتراضيًا، سيرسل Envoy إلى الـ channel الخاص بالإشعارات رسالة تصف المهمة التي نُفِّذت. لكن يمكنك استبدال هذه الرسالة برسالة مخصصة من عندك بتمرير وسيط ثالث إلى الـ directive `@slack`:

```blade
@finished
    @slack('webhook-url', '#bots', 'Hello, Slack.')
@endfinished
```

<a name="discord"></a>
### Discord

يدعم Envoy أيضًا إرسال الإشعارات إلى [Discord](https://discord.com) بعد تنفيذ كل مهمة. يقبل الـ directive `@discord` رابط URL لـ webhook في Discord ورسالة. يمكنك الحصول على رابط URL الخاص بالـ webhook بإنشاء «Webhook» في إعدادات الخادم (Server Settings) واختيار الـ channel الذي سينشر فيه. يجب أن تمرّر رابط URL الكامل للـ webhook إلى الـ directive `@discord`:

```blade
@finished
    @discord('discord-webhook-url')
@endfinished
```

<a name="telegram"></a>
### Telegram

يدعم Envoy أيضًا إرسال الإشعارات إلى [Telegram](https://telegram.org) بعد تنفيذ كل مهمة. يقبل الـ directive `@telegram` معرّف بوت Telegram (Bot ID) ومعرّف محادثة (Chat ID). يمكنك الحصول على معرّف البوت بإنشاء بوت جديد باستخدام [BotFather](https://t.me/botfather). ويمكنك الحصول على معرّف محادثة صالح باستخدام [@username_to_id_bot](https://t.me/username_to_id_bot). يجب أن تمرّر معرّف البوت ومعرّف المحادثة كاملين إلى الـ directive `@telegram`:

```blade
@finished
    @telegram('bot-id','chat-id')
@endfinished
```

<a name="microsoft-teams"></a>
### Microsoft Teams

يدعم Envoy أيضًا إرسال الإشعارات إلى [Microsoft Teams](https://www.microsoft.com/en-us/microsoft-teams) بعد تنفيذ كل مهمة. يقبل الـ directive `@microsoftTeams` رابط Teams Webhook (مطلوب)، ورسالة، ولون المظهر (success أو info أو warning أو error)، ومصفوفة (array) خيارات. يمكنك الحصول على رابط Teams Webhook بإنشاء [incoming webhook](https://docs.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/how-to/add-incoming-webhook) جديد. ويوفّر الـ Teams API سمات (attribute) كثيرة أخرى لتخصيص مربع الرسالة، مثل العنوان والملخص والأقسام. يمكنك الاطلاع على مزيد من المعلومات في [توثيق Microsoft Teams](https://docs.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/how-to/connectors-using?tabs=cURL#example-of-connector-message). يجب أن تمرّر رابط URL الكامل للـ webhook إلى الـ directive `@microsoftTeams`:

```blade
@finished
    @microsoftTeams('webhook-url')
@endfinished
```
