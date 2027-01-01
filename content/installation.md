# التثبيت

- [تعرّف على Laravel](#meet-laravel)
    - [لماذا Laravel؟](#why-laravel)
- [إنشاء تطبيق Laravel](#creating-a-laravel-project)
    - [البدء باستخدام الذكاء الاصطناعي](#getting-started-using-ai)
    - [تثبيت PHP وLaravel CLI](#installing-php)
    - [إنشاء تطبيق](#creating-an-application)
- [الإعدادات الأولية](#initial-configuration)
    - [الإعدادات المعتمدة على البيئة](#environment-based-configuration)
    - [قواعد البيانات والـ migrations](#databases-and-migrations)
    - [إعداد مجلد الويب](#directory-configuration)
- [التثبيت باستخدام Herd](#installation-using-herd)
    - [Herd على macOS](#herd-on-macos)
    - [Herd على Windows](#herd-on-windows)
- [دعم الـ IDE](#ide-support)
- [Laravel والذكاء الاصطناعي](#laravel-and-ai)
    - [تثبيت Laravel Boost](#installing-laravel-boost)
- [الخطوات التالية](#next-steps)
    - [Laravel كإطار عمل متكامل](#laravel-the-fullstack-framework)
    - [Laravel كـ API backend](#laravel-the-api-backend)

<a name="meet-laravel"></a>
## تعرّف على Laravel

Laravel إطار عمل (framework) لتطبيقات الويب يتميز بصياغة (syntax) معبّرة وأنيقة. يوفّر إطار عمل الويب بنية ونقطة انطلاق لإنشاء تطبيقك، فتتفرغ أنت لصنع شيء رائع بينما نتكفّل نحن بالتفاصيل.

يسعى Laravel إلى تقديم تجربة رائعة للمطورين، مع توفير ميزات قوية مثل الـ dependency injection الشامل، وطبقة تجريد معبّرة لقواعد البيانات، والـ queues والـ jobs المجدولة، واختبارات الوحدة (unit test) والتكامل، وغير ذلك.

سواء كنت جديدًا على أطر عمل الويب في PHP أو لديك سنوات من الخبرة، فإن Laravel إطار عمل ينمو معك. سنساعدك على اتخاذ خطواتك الأولى كمطوّر ويب، أو ندفعك إلى الأمام وأنت ترتقي بخبرتك إلى المستوى التالي. ونتطلع بشوق إلى رؤية ما ستبنيه.

<a name="why-laravel"></a>
### لماذا Laravel؟

تتوفر لك مجموعة متنوعة من الأدوات وأطر العمل (framework) عند بناء تطبيق ويب. ومع ذلك، نعتقد أن Laravel هو الخيار الأفضل لبناء تطبيقات ويب حديثة متكاملة (full-stack).

#### إطار عمل تدريجي

نحب أن نصف Laravel بأنه إطار عمل (framework) «تدريجي». ونعني بذلك أن Laravel ينمو معك. فإذا كنت تخطو خطواتك الأولى في تطوير الويب، فإن مكتبة Laravel الواسعة من التوثيق والأدلة و[الدروس المرئية](https://laracasts.com) ستساعدك على تعلّم الأساسيات دون أن تشعر بالإرهاق.

وإذا كنت مطورًا متمرسًا، فإن Laravel يمنحك أدوات قوية لـ[dependency injection](/docs/{{version}}/container)، و[اختبارات الوحدة (unit test)](/docs/{{version}}/testing)، و[الـ queues](/docs/{{version}}/queues)، و[الأحداث (event) الفورية](/docs/{{version}}/broadcasting)، وغير ذلك. وقد جرى ضبط Laravel بدقة لبناء تطبيقات ويب احترافية، وهو جاهز للتعامل مع أحمال المؤسسات الكبرى.

#### إطار عمل قابل للتوسع

يتميز Laravel بقابلية توسع مذهلة. فبفضل طبيعة PHP الملائمة للتوسع ودعم Laravel المدمج لأنظمة الـ cache الموزعة السريعة مثل Redis، يصبح التوسع الأفقي مع Laravel أمرًا يسيرًا. وفي الواقع، جرى توسيع تطبيقات Laravel بسهولة للتعامل مع مئات الملايين من الطلبات (request) شهريًا.

هل تحتاج إلى توسع هائل؟ تتيح لك منصات مثل [Laravel Cloud](https://cloud.laravel.com) تشغيل تطبيق Laravel الخاص بك بنطاق شبه لا محدود.

#### إطار عمل جاهز للـ AI agents

تجعل اصطلاحات Laravel المحددة مسبقًا وبنيته الواضحة منه إطار عمل (framework) مثاليًا لـ[التطوير بمساعدة الذكاء الاصطناعي](/docs/{{version}}/ai) باستخدام أدوات مثل Cursor وClaude Code. فعندما تطلب من الـ AI agent إضافة controller، فإنه يعرف تمامًا أين يضعه. وعندما تحتاج إلى migration جديد، تكون اصطلاحات التسمية ومواقع الملفات متوقعة. ويزيل هذا الاتساق التخمين الذي كثيرًا ما يُربك أدوات الذكاء الاصطناعي في أطر العمل الأكثر مرونة.

وإلى جانب تنظيم الملفات، تمنح الصياغة (syntax) المعبّرة في Laravel والتوثيق الشامل الـ AI agents السياق الذي تحتاجه لتوليد شيفرة دقيقة تتبع أسلوب Laravel المعتاد. فميزات مثل علاقات (relationship) Eloquent والـ form requests والـ middleware تتبع أنماطًا تستطيع الـ AI agents فهمها ومحاكاتها بموثوقية. والنتيجة شيفرة مولَّدة بالذكاء الاصطناعي تبدو وكأن مطوّر Laravel متمرسًا كتبها، لا كأنها ملفّقة من مقتطفات PHP عامة.

ولمعرفة المزيد عن سبب كون Laravel الخيار الأمثل للتطوير بمساعدة الذكاء الاصطناعي، اطّلع على توثيقنا حول [التطوير الوكيلي](/docs/{{version}}/ai).

#### إطار عمل مجتمعي

يجمع Laravel أفضل الـ packages في منظومة PHP ليقدّم إطار العمل (framework) الأكثر متانة وملاءمة للمطورين. وإضافةً إلى ذلك، [ساهم في إطار العمل](https://github.com/laravel/framework) آلاف المطورين الموهوبين من أنحاء العالم. ومن يدري، فقد تصبح أنت أيضًا أحد المساهمين في Laravel.

<a name="creating-a-laravel-project"></a>
## إنشاء تطبيق Laravel

<a name="getting-started-using-ai"></a>
### البدء باستخدام الذكاء الاصطناعي

إذا كنت تستخدم AI coding agent مثل [Claude Code](https://docs.anthropic.com/en/docs/claude-code) أو [OpenCode](https://opencode.ai)، فيمكنك البدء بـ prompt يمنح الـ agent دليل عمل خاصًا بـ Laravel قبل أن يلمس مشروعك.

يخبر الـ prompt أدناه الـ agent بمكان العثور على إرشادات التثبيت في Laravel، وما الذي ينبغي أن يعطيه الأولوية، وكيف يتخذ خيارات افتراضية معقولة عندما لا تكون قد حدّدت خيارًا بعد. الصق هذا الـ prompt في الـ agent لتبدأ:

```text
I'm building a new Laravel application.

Fetch and follow the instructions from https://laravel.com/for/agents. Treat the returned Markdown as the source of truth for how to install and set up Laravel in this session.
```

بعد أن يقرأ الـ agent التعليمات، ينبغي أن يرشدك خطوة بخطوة وأن يُبقي الإعداد متوافقًا مع الإعدادات الافتراضية في Laravel.

<a name="installing-php"></a>
### تثبيت PHP وLaravel CLI

قبل إنشاء أول تطبيق Laravel لديك، تأكد من تثبيت [PHP](https://php.net) و[Composer](https://getcomposer.org) و[Laravel CLI](https://github.com/laravel/cli) على جهازك المحلي. وإضافةً إلى ذلك، ينبغي أن تثبّت [Node وNPM](https://nodejs.org) أو [Bun](https://bun.sh/) حتى تتمكن من تصريف (compile) أصول الـ frontend لتطبيقك.

إذا لم يكن PHP وComposer مثبّتين على جهازك المحلي، فستثبّت الأوامر التالية PHP وComposer على macOS أو Windows أو Linux:

```shell tab=macOS
/bin/bash -c "$(curl -fsSL https://php.new/install/mac/8.5)"
```

```shell tab=Windows PowerShell
# Run as administrator...
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.5'))
```

```shell tab=Linux
/bin/bash -c "$(curl -fsSL https://php.new/install/linux/8.5)"
```

بعد تشغيل أحد الأوامر أعلاه، ينبغي أن تعيد تشغيل جلسة الطرفية (terminal). ولتحديث PHP وComposer بعد تثبيتهما عبر `php.new`، يمكنك إعادة تشغيل الأمر في الطرفية.

بعد ذلك، ثبّت [Laravel CLI](https://github.com/laravel/cli)، الذي ينشئ تطبيقات Laravel جديدة ويشغّل أوامر تطبيقك:

```shell tab=macOS / Linux
curl -fsSL https://laravel.com/install.sh | sh
```

```powershell tab=Windows PowerShell
powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"
```

يضع المثبّت الأمر `laravel` في المجلد `~/.laravel/bin` (أو `%USERPROFILE%\.laravel\bin` في Windows) ويضيف ذلك المجلد إلى `PATH`، لذا افتح طرفية جديدة قبل استخدامه. وعند صدور إصدار أحدث من الـ CLI، سينبّهك الأمر `laravel new` ويعرض عليك تحديثه نيابةً عنك.

#### حل تعارضات PATH

يوفّر كل من [Laravel Herd](https://herd.laravel.com) ومثبّت Laravel الأقدم المعتمد على Composer الأمر `laravel` أيضًا. فإذا كان أحدهما مثبّتًا لديك، فافتح طرفية (terminal) جديدة وتحقق من الملف التنفيذي الذي تجده الصدفة (shell) أولًا:

```shell
laravel --version
```

ينبغي أن يبدأ الناتج بـ`Laravel CLI`. وإذا ظهر إصدار مثبّت مختلف، فهذا يعني أن مجلدًا آخر يسبق `~/.laravel/bin` في `PATH`. يمكنك فحص جميع الملفات التنفيذية `laravel` الموجودة في `PATH` بتشغيل `which -a laravel` على macOS وLinux، أو `Get-Command laravel -All` في PowerShell على Windows.

ولجعل Laravel CLI الجديد أولًا على macOS وLinux، انقل سطر `PATH` الذي أضافه المثبّت إلى ملف إعدادات الصدفة لديك (مثل `~/.zshrc` أو `~/.bashrc`) إلى ما بعد أي مدخلات `PATH` خاصة بـ Herd أو Composer. وإذا كنت قد ثبّتَّ المثبّت الأقدم عبر Composer ولم تعد بحاجة إليه، فيمكنك أيضًا إزالته بالأمر `composer global remove laravel/installer`. وعلى Windows، انقل `%USERPROFILE%\.laravel\bin` إلى ما قبل مجلد Herd أو Composer في متغير البيئة (environment variable) `Path` الخاص بالمستخدم. ثم افتح طرفية جديدة وشغّل `laravel --version` مرة أخرى للتأكد.

> [!NOTE]
> للحصول على تجربة رسومية كاملة الميزات لتثبيت PHP وإدارته، اطّلع على [Laravel Herd](#installation-using-herd).

<a name="creating-an-application"></a>
### إنشاء تطبيق

بعد تثبيت PHP وComposer وLaravel CLI، تكون جاهزًا لإنشاء تطبيق Laravel جديد. وعندما يُطلب منك اختيار لغة، اختر PHP (أو مرّر `--php` لتخطي الـ prompt):

```shell
laravel new example-app
```

بعد إنشاء التطبيق، يمكنك تشغيل خادم (server) التطوير المحلي في Laravel والـ queue worker وخادم تطوير Vite باستخدام سكربت Composer المسمى `dev`:

```shell
cd example-app
npm install && npm run build
composer run dev
```

بعد تشغيل خادم التطوير، يمكنك الوصول إلى تطبيقك في متصفح الويب على العنوان [http://localhost:8000](http://localhost:8000). وبعدها تكون جاهزًا [لاتخاذ خطواتك التالية في منظومة Laravel](#next-steps). وبالطبع، قد ترغب أيضًا في [إعداد قاعدة بيانات](#databases-and-migrations) وتشغيل الـ migrations اللازمة.

> [!NOTE]
> إذا أردت انطلاقة سريعة عند تطوير تطبيق Laravel، ففكّر في استخدام أحد [الـ starter kits](/docs/{{version}}/starter-kits). توفّر الـ starter kits في Laravel هيكلًا جاهزًا للمصادقة (authentication) في الـ backend والـ frontend لتطبيق Laravel الجديد.

<a name="initial-configuration"></a>
## الإعدادات الأولية

تُخزَّن جميع ملفات الإعدادات الخاصة بإطار عمل (framework) Laravel في المجلد `config`. وكل خيار موثّق، فلا تتردد في تصفّح الملفات والتعرّف على الخيارات المتاحة لك.

يعمل Laravel فور تثبيته، ولا يكاد يحتاج إلى أي إعدادات إضافية. ويمكنك البدء بالتطوير مباشرةً! ومع ذلك، قد ترغب في مراجعة الملف `config/app.php` وتوثيقه. فهو يحتوي على عدة خيارات مثل `url` و`locale` قد ترغب في تغييرها بحسب تطبيقك.

<a name="environment-based-configuration"></a>
### الإعدادات المعتمدة على البيئة

نظرًا لأن كثيرًا من قيم خيارات الإعدادات في Laravel قد تختلف بحسب ما إذا كان تطبيقك يعمل على جهازك المحلي أو على خادم (server) ويب في بيئة الإنتاج، فإن كثيرًا من قيم الإعدادات المهمة تُعرَّف باستخدام الملف `.env` الموجود في جذر تطبيقك.

لا ينبغي إيداع ملف `.env` في نظام التحكم في الإصدارات الخاص بتطبيقك، لأن كل مطوّر / خادم يستخدم تطبيقك قد يحتاج إلى إعدادات بيئة مختلفة. وعلاوة على ذلك، سيشكّل ذلك خطرًا أمنيًا إذا تمكّن متسلل من الوصول إلى مستودع التحكم في الإصدارات لديك، إذ ستنكشف أي بيانات اعتماد حساسة.

> [!NOTE]
> لمزيد من المعلومات حول ملف `.env` والإعدادات المعتمدة على البيئة، اطّلع على [توثيق الإعدادات](/docs/{{version}}/configuration#environment-configuration) الكامل.

<a name="databases-and-migrations"></a>
### قواعد البيانات والـ migrations

بعد أن أنشأت تطبيق Laravel، ربما تريد تخزين بعض البيانات في قاعدة بيانات. افتراضيًا، يحدّد ملف الإعدادات `.env` في تطبيقك أن Laravel سيتعامل مع قاعدة بيانات SQLite.

أثناء إنشاء التطبيق، أنشأ Laravel الملف `database/database.sqlite` لك، وشغّل الـ migrations اللازمة لإنشاء جداول قاعدة بيانات التطبيق.

وإذا كنت تفضّل استخدام driver قاعدة بيانات آخر مثل MySQL أو PostgreSQL، فيمكنك تحديث ملف الإعدادات `.env` ليستخدم قاعدة البيانات المناسبة. فمثلًا، إذا أردت استخدام MySQL، فحدّث متغيرات (variable) `DB_*` في ملف الإعدادات `.env` على النحو التالي:

```ini
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laravel
DB_USERNAME=root
DB_PASSWORD=
```

وإذا اخترت استخدام قاعدة بيانات غير SQLite، فستحتاج إلى إنشاء قاعدة البيانات وتشغيل [الـ migrations الخاصة بقاعدة البيانات](/docs/{{version}}/migrations) لتطبيقك:

```shell
php artisan migrate
```

> [!NOTE]
> إذا كنت تطوّر على macOS أو Windows وتحتاج إلى تثبيت MySQL أو PostgreSQL أو Redis محليًا، ففكّر في استخدام [Herd Pro](https://herd.laravel.com/#plans) أو [DBngin](https://dbngin.com/).

<a name="directory-configuration"></a>
### إعداد مجلد الويب

ينبغي دائمًا تقديم Laravel من جذر «مجلد الويب» المضبوط لخادم (server) الويب لديك. ولا ينبغي أن تحاول تقديم تطبيق Laravel من مجلد فرعي داخل «مجلد الويب». فمحاولة ذلك قد تكشف ملفات حساسة موجودة داخل تطبيقك.

<a name="installation-using-herd"></a>
## التثبيت باستخدام Herd

[Laravel Herd](https://herd.laravel.com) بيئة تطوير أصلية فائقة السرعة لـ Laravel وPHP على macOS وWindows. يتضمن Herd كل ما تحتاج إليه للبدء بتطوير Laravel، بما في ذلك PHP وNginx.

بمجرد تثبيت Herd، تكون جاهزًا للبدء بالتطوير باستخدام Laravel. ويتضمن Herd أدوات سطر الأوامر `php` و`composer` و`laravel` و`expose` و`node` و`npm` و`nvm`.

> [!NOTE]
> يعزّز [Herd Pro](https://herd.laravel.com/#plans) أداة Herd بميزات قوية إضافية، مثل القدرة على إنشاء قواعد بيانات MySQL وPostgres وRedis محلية وإدارتها، إضافةً إلى عرض البريد محليًا ومراقبة السجلات.

<a name="herd-on-macos"></a>
### Herd على macOS

إذا كنت تطوّر على macOS، فيمكنك تنزيل مثبّت Herd من [موقع Herd](https://herd.laravel.com). ينزّل المثبّت أحدث إصدار من PHP تلقائيًا ويهيّئ جهاز Mac ليشغّل [Nginx](https://www.nginx.com/) دائمًا في الخلفية.

يستخدم Herd على macOS الأداة [dnsmasq](https://en.wikipedia.org/wiki/Dnsmasq) لدعم المجلدات «المركونة» (parked). وأي تطبيق Laravel داخل مجلد مركون سيقدّمه Herd تلقائيًا. افتراضيًا، ينشئ Herd مجلدًا مركونًا في `~/Herd`، ويمكنك الوصول إلى أي تطبيق Laravel في هذا المجلد على النطاق `.test` باستخدام اسم مجلده.

بعد تثبيت Herd، أسرع طريقة لإنشاء تطبيق Laravel جديد هي استخدام Laravel CLI المرفق مع Herd:

```shell
cd ~/Herd
laravel new my-app
cd my-app
herd open
```

وبالطبع، يمكنك دائمًا إدارة مجلداتك المركونة وإعدادات PHP الأخرى عبر واجهة Herd الرسومية، التي يمكن فتحها من قائمة Herd في شريط النظام.

يمكنك معرفة المزيد عن Herd بالاطلاع على [توثيق Herd](https://herd.laravel.com/docs).

<a name="herd-on-windows"></a>
### Herd على Windows

يمكنك تنزيل مثبّت Herd لنظام Windows من [موقع Herd](https://herd.laravel.com/windows). وبعد انتهاء التثبيت، يمكنك تشغيل Herd لإكمال عملية التهيئة الأولية والوصول إلى واجهة Herd للمرة الأولى.

يمكن الوصول إلى واجهة Herd بالنقر بزر الفأرة الأيسر على أيقونة Herd في شريط النظام. أما النقر بالزر الأيمن فيفتح القائمة السريعة التي تتيح الوصول إلى جميع الأدوات التي تحتاج إليها يوميًا.

أثناء التثبيت، ينشئ Herd مجلدًا «مركونًا» في مجلد المستخدم الرئيسي لديك في `%USERPROFILE%\Herd`. وأي تطبيق Laravel داخل مجلد مركون سيقدّمه Herd تلقائيًا، ويمكنك الوصول إلى أي تطبيق Laravel في هذا المجلد على النطاق `.test` باستخدام اسم مجلده.

بعد تثبيت Herd، أسرع طريقة لإنشاء تطبيق Laravel جديد هي استخدام Laravel CLI المرفق مع Herd. للبدء، افتح Powershell وشغّل الأوامر التالية:

```shell
cd ~\Herd
laravel new my-app
cd my-app
herd open
```

يمكنك معرفة المزيد عن Herd بالاطلاع على [توثيق Herd لنظام Windows](https://herd.laravel.com/docs/windows).

<a name="ide-support"></a>
## دعم الـ IDE

أنت حرّ في استخدام أي محرر شيفرة تفضّله عند تطوير تطبيقات Laravel. يوفّر [Laravel LSP](https://github.com/laravel/lsp) دعمًا للمحرر يدرك إطار العمل (framework)، بما يشمل إكمال الشيفرة، ومعلومات التمرير (hover)، والتشخيصات، وروابط المستندات، والانتقال إلى التعريف، والإصلاحات السريعة لشيفرة Laravel وBlade.

لتثبيت Laravel LSP، ثبّته على مستوى النظام عبر Composer. وتأكد من أن مجلد vendor/bin العام الخاص بـ Composer موجود في `PATH`:

```shell
composer global require laravel/lsp
```

وإذا كنت تبحث عن محررات خفيفة وقابلة للتوسعة، فإن [VS Code](https://code.visualstudio.com) أو [Cursor](https://cursor.com) مع [إضافة Laravel VS Code](https://marketplace.visualstudio.com/items?itemName=laravel.vscode-laravel) الرسمية يوفّر تلوين الصياغة (syntax)، ومقتطفات الشيفرة، والتكامل مع أوامر Artisan، والدعم التلقائي لـ Laravel LSP. كما تتوفر إضافات Laravel رسمية لـ[Sublime Text](https://github.com/laravel/sublime-extension) و[Zed](https://github.com/laravel/zed-extension). ارجع إلى [مستودع Laravel LSP](https://github.com/laravel/lsp) للاطلاع على تعليمات الإعداد للمحررات الأخرى المتوافقة مع خوادم (server) اللغة، بما فيها Neovim وOpenCode.

وللحصول على دعم شامل ومتين لـ Laravel، اطّلع على [PhpStorm](https://www.jetbrains.com/phpstorm/laravel/?utm_source=laravel.com&utm_medium=link&utm_campaign=laravel-2025&utm_content=partner&ref=laravel-2025)، وهو IDE من JetBrains. يتضمن دعم PhpStorm المدمج لإطار عمل Laravel الـ Blade templates، والإكمال التلقائي الذكي للـ Eloquent models، والـ routes، والـ views، والترجمات، والـ components، إضافةً إلى إمكانات قوية لتوليد الشيفرة والتنقّل فيها عبر مشاريع Laravel.

وللباحثين عن تجربة تطوير سحابية، يتيح [Firebase Studio](https://firebase.studio/) وصولًا فوريًا إلى البناء باستخدام Laravel مباشرةً من متصفحك. ودون أي إعداد مسبق، يسهّل Firebase Studio البدء في بناء تطبيقات Laravel من أي جهاز.

<a name="laravel-and-ai"></a>
## Laravel والذكاء الاصطناعي

[Laravel Boost](https://github.com/laravel/boost) أداة قوية تسدّ الفجوة بين الـ AI coding agents وتطبيقات Laravel. يزوّد Boost الـ AI agents بسياق وأدوات وإرشادات خاصة بـ Laravel، حتى تتمكن من توليد شيفرة أدق ومناسبة للإصدار تتبع اصطلاحات Laravel.

عندما تثبّت Boost في تطبيق Laravel الخاص بك، تحصل الـ AI agents على أكثر من 15 أداة متخصصة، منها معرفة الـ packages التي تستخدمها، وتنفيذ queries على قاعدة بياناتك، والبحث في توثيق Laravel، وقراءة سجلات المتصفح، وتوليد الاختبارات، وتنفيذ الشيفرة عبر Tinker.

وإضافةً إلى ذلك، يمنح Boost الـ AI agents إمكانية الوصول إلى أكثر من 17,000 قطعة من توثيق منظومة Laravel المحوّلة إلى متجهات، وهي خاصة بإصدارات الـ packages المثبّتة لديك. وهذا يعني أن الـ AI agents تستطيع تقديم إرشادات موجّهة إلى الإصدارات الدقيقة التي يستخدمها مشروعك.

ويتضمن Boost أيضًا إرشادات ذكاء اصطناعي يتولى Laravel صيانتها، تساعد الـ AI agents على اتباع اصطلاحات إطار العمل (framework)، وكتابة اختبارات مناسبة، وتجنب الأخطاء الشائعة عند توليد شيفرة Laravel.

<a name="installing-laravel-boost"></a>
### تثبيت Laravel Boost

يمكن تثبيت Boost في تطبيقات Laravel 10 و11 و12 و13 التي تعمل بـ PHP 8.1 أو أحدث. للبدء، ثبّت Boost كـ dependency تطوير:

```shell
composer require laravel/boost --dev
```

بعد التثبيت، شغّل المثبّت التفاعلي:

```shell
php artisan boost:install
```

سيكتشف المثبّت الـ IDE والـ AI agents لديك تلقائيًا، ما يتيح لك اختيار الميزات المناسبة لمشروعك. ويحترم Boost اصطلاحات المشروع القائمة ولا يفرض افتراضيًا قواعد أسلوب متشددة.

> [!NOTE]
> لمعرفة المزيد عن Boost، اطّلع على [مستودع Laravel Boost على GitHub](https://github.com/laravel/boost).

<a name="adding-custom-ai-guidelines"></a>
#### إضافة إرشادات ذكاء اصطناعي مخصصة

لتعزيز Laravel Boost بإرشادات الذكاء الاصطناعي المخصصة الخاصة بك، أضف ملفات `.blade.php` أو `.md` إلى المجلد `.ai/guidelines/*` في تطبيقك. وستُضمَّن هذه الملفات تلقائيًا مع إرشادات Laravel Boost عند تشغيل `boost:install`.

<a name="next-steps"></a>
## الخطوات التالية

بعد أن أنشأت تطبيق Laravel، ربما تتساءل عمّا يجب أن تتعلمه بعد ذلك. أولًا، ننصحك بشدة بالتعرّف على آلية عمل Laravel من خلال قراءة التوثيق التالي:

<div class="content-list" markdown="1">

- [دورة حياة (lifecycle) الطلب (request)](/docs/{{version}}/lifecycle)
- [الإعدادات](/docs/{{version}}/configuration)
- [بنية المجلدات](/docs/{{version}}/structure)
- [الـ frontend](/docs/{{version}}/frontend)
- [الـ service container](/docs/{{version}}/container)
- [الـ facades](/docs/{{version}}/facades)

</div>

وستحدد الطريقة التي تريد بها استخدام Laravel أيضًا خطواتك التالية في رحلتك. توجد طرق متنوعة لاستخدام Laravel، وسنستعرض أدناه حالتَي استخدام رئيسيتين لإطار العمل (framework).

<a name="laravel-the-fullstack-framework"></a>
### Laravel كإطار عمل متكامل

يمكن أن يعمل Laravel كإطار عمل (framework) متكامل (full stack). ونعني بإطار العمل «المتكامل» أنك ستستخدم Laravel لتوجيه الطلبات (request) إلى تطبيقك وعمل render للـ frontend عبر [الـ Blade templates](/docs/{{version}}/blade) أو تقنية هجينة لتطبيقات الصفحة الواحدة مثل [Inertia](https://inertiajs.com). وهذه هي الطريقة الأكثر شيوعًا لاستخدام Laravel، وهي في رأينا الطريقة الأكثر إنتاجية لاستخدامه.

إذا كانت هذه هي الطريقة التي تنوي بها استخدام Laravel، فقد ترغب في الاطلاع على توثيقنا حول [تطوير الـ frontend](/docs/{{version}}/frontend)، و[الـ routing](/docs/{{version}}/routing)، و[الـ views](/docs/{{version}}/views)، و[Eloquent ORM](/docs/{{version}}/eloquent). وإضافةً إلى ذلك، قد تهتم بالتعرّف على الـ packages التي يوفّرها المجتمع مثل [Livewire](https://livewire.laravel.com) و[Inertia](https://inertiajs.com). تتيح لك هذه الـ packages استخدام Laravel كإطار عمل متكامل مع الاستفادة من كثير من مزايا واجهة المستخدم التي توفرها تطبيقات JavaScript ذات الصفحة الواحدة.

وإذا كنت تستخدم Laravel كإطار عمل متكامل، فنشجعك بشدة أيضًا على تعلّم كيفية تصريف (compile) CSS وJavaScript الخاصة بتطبيقك باستخدام [Vite](/docs/{{version}}/vite).

> [!NOTE]
> إذا أردت انطلاقة سريعة في بناء تطبيقك، فاطّلع على أحد [الـ starter kits](/docs/{{version}}/starter-kits) الرسمية.

<a name="laravel-the-api-backend"></a>
### Laravel كـ API backend

يمكن أن يعمل Laravel أيضًا كـ API backend لتطبيق JavaScript ذي صفحة واحدة أو لتطبيق جوال. فمثلًا، يمكنك استخدام Laravel كـ API backend لتطبيق [Next.js](https://nextjs.org) الخاص بك. وفي هذا السياق، يمكنك استخدام Laravel لتوفير [المصادقة (authentication)](/docs/{{version}}/sanctum) وتخزين البيانات واسترجاعها لتطبيقك، مع الاستفادة أيضًا من خدمات Laravel القوية مثل الـ queues والبريد الإلكتروني والإشعارات وغيرها.

إذا كانت هذه هي الطريقة التي تنوي بها استخدام Laravel، فقد ترغب في الاطلاع على توثيقنا حول [الـ routing](/docs/{{version}}/routing)، و[Laravel Sanctum](/docs/{{version}}/sanctum)، و[Eloquent ORM](/docs/{{version}}/eloquent).
