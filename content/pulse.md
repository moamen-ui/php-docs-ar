# Laravel Pulse

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
- [لوحة التحكم](#dashboard)
    - [التفويض](#dashboard-authorization)
    - [التخصيص](#dashboard-customization)
    - [استخراج المستخدمين](#dashboard-resolving-users)
    - [البطاقات](#dashboard-cards)
- [التقاط الإدخالات](#capturing-entries)
    - [المسجّلات](#recorders)
    - [التصفية](#filtering)
- [الأداء](#performance)
    - [استخدام قاعدة بيانات مختلفة](#using-a-different-database)
    - [الاستيعاب عبر Redis](#ingest)
    - [أخذ العينات](#sampling)
    - [التقليم](#trimming)
    - [معالجة استثناءات Pulse](#pulse-exceptions)
- [البطاقات المخصصة](#custom-cards)
    - [الـ components الخاصة بالبطاقة](#custom-card-components)
    - [التنسيق](#custom-card-styling)
    - [التقاط البيانات وتجميعها](#custom-card-data)

<a name="introduction"></a>
## مقدمة

يقدّم [Laravel Pulse](https://github.com/laravel/pulse) رؤى سريعة عن أداء تطبيقك واستخدامه. باستخدام Pulse يمكنك تتبّع الاختناقات مثل الـ jobs والـ endpoints البطيئة، ومعرفة مستخدميك الأكثر نشاطًا، وغير ذلك.

ولتصحيح أخطاء الأحداث (event) الفردية بتعمّق، اطّلع على [Laravel Telescope](/docs/{{version}}/telescope).

<a name="installation"></a>
## التثبيت

> [!WARNING]
> يتطلب تنفيذ التخزين الرسمي في Pulse حاليًا قاعدة بيانات MySQL أو MariaDB أو PostgreSQL. إذا كنت تستخدم محرك قاعدة بيانات مختلفًا، فستحتاج إلى قاعدة بيانات MySQL أو MariaDB أو PostgreSQL منفصلة لبيانات Pulse.

يمكنك تثبيت Pulse باستخدام مدير الـ packages Composer:

```shell
composer require laravel/pulse
```

بعد ذلك، ينبغي أن تنشر ملفات إعدادات Pulse وملفات الـ migration باستخدام أمر Artisan `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Pulse\PulseServiceProvider"
```

وأخيرًا، ينبغي أن تشغّل الأمر `migrate` لإنشاء الجداول اللازمة لتخزين بيانات Pulse:

```shell
php artisan migrate
```

بعد تشغيل الـ migrations الخاصة بقاعدة بيانات Pulse، يمكنك الوصول إلى لوحة تحكم Pulse عبر الـ route `/pulse`.

> [!NOTE]
> إذا كنت لا تريد تخزين بيانات Pulse في قاعدة البيانات الرئيسية لتطبيقك، فيمكنك [تحديد اتصال قاعدة بيانات مخصص](#using-a-different-database).

<a name="configuration"></a>
### الإعدادات

يمكن التحكم في كثير من خيارات إعدادات Pulse باستخدام متغيرات البيئة (environment variable). للاطلاع على الخيارات المتاحة، أو لتسجيل مسجّلات (recorders) جديدة، أو لضبط الخيارات المتقدمة، يمكنك نشر ملف الإعدادات `config/pulse.php`:

```shell
php artisan vendor:publish --tag=pulse-config
```

إذا كانت إعدادات الـ cache لديك تعرّف مصفوفة `serializable_classes`، فستحتاج إلى إضافة هذه الأصناف (class) إلى تلك المصفوفة (array) لدعم بطاقات Pulse الافتراضية:

```php
'serializable_classes' => [
    // ...
    Carbon\CarbonImmutable::class,
    Illuminate\Support\Collection::class,
    stdClass::class,
],
```

<a name="dashboard"></a>
## لوحة التحكم

<a name="dashboard-authorization"></a>
### التفويض

يمكن الوصول إلى لوحة تحكم Pulse عبر الـ route `/pulse`. افتراضيًا، لن تتمكن من الوصول إليها إلا في بيئة `local`، لذا ستحتاج إلى ضبط التفويض (authorization) لبيئات الإنتاج عبر تخصيص الـ gate `'viewPulse'` الخاص بالتفويض. يمكنك ذلك داخل ملف `app/Providers/AppServiceProvider.php` في تطبيقك:

```php
use App\Models\User;
use Illuminate\Support\Facades\Gate;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Gate::define('viewPulse', function (User $user) {
        return $user->isAdmin();
    });

    // ...
}
```

<a name="dashboard-customization"></a>
### التخصيص

يمكن ضبط بطاقات لوحة تحكم Pulse والـ layout الخاص بها بنشر الـ view الخاص بلوحة التحكم. سيُنشر الـ view الخاص بلوحة التحكم في `resources/views/vendor/pulse/dashboard.blade.php`:

```shell
php artisan vendor:publish --tag=pulse-dashboard
```

تعمل لوحة التحكم بواسطة [Livewire](https://livewire.laravel.com/)، وتتيح لك تخصيص البطاقات والـ layout دون الحاجة إلى إعادة بناء أي أصول JavaScript.

داخل هذا الملف، يتولى الـ component `<x-pulse>` عمل render للوحة التحكم ويوفّر layout شبكيًا للبطاقات. إذا أردت أن تمتد لوحة التحكم على عرض الشاشة كاملًا، فيمكنك تمرير الـ prop `full-width` إلى الـ component:

```blade
<x-pulse full-width>
    ...
</x-pulse>
```

افتراضيًا، ينشئ الـ component `<x-pulse>` شبكة من 12 عمودًا، لكن يمكنك تخصيص ذلك باستخدام الـ prop `cols`:

```blade
<x-pulse cols="16">
    ...
</x-pulse>
```

تقبل كل بطاقة الـ props `cols` و`rows` للتحكم في المساحة والموضع:

```blade
<livewire:pulse.usage cols="4" rows="2" />
```

تقبل معظم البطاقات أيضًا الـ prop `expand` لعرض البطاقة كاملة بدلًا من التمرير:

```blade
<livewire:pulse.slow-queries expand />
```

<a name="dashboard-resolving-users"></a>
### استخراج المستخدمين

بالنسبة إلى البطاقات التي تعرض معلومات عن مستخدميك، مثل بطاقة استخدام التطبيق (Application Usage)، يسجّل Pulse معرّف المستخدم فقط. وعند عمل render للوحة التحكم، يستخرج Pulse الحقلين `name` و`email` من الـ model `Authenticatable` الافتراضي لديك، ويعرض الصور الرمزية (avatars) باستخدام خدمة الويب Gravatar.

يمكنك تخصيص الحقول والصورة الرمزية باستدعاء الدالة `Pulse::user` داخل الصنف `App\Providers\AppServiceProvider` في تطبيقك.

تقبل الدالة `user` closure يستقبل الـ model `Authenticatable` المراد عرضه، وينبغي أن تُرجع مصفوفة (array) تحتوي على معلومات `name` و`extra` و`avatar` للمستخدم:

```php
use Laravel\Pulse\Facades\Pulse;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Pulse::user(fn ($user) => [
        'name' => $user->name,
        'extra' => $user->email,
        'avatar' => $user->avatar_url,
    ]);

    // ...
}
```

> [!NOTE]
> يمكنك تخصيص طريقة التقاط المستخدم المصادَق عليه واسترجاعه بالكامل بتنفيذ الـ contract `Laravel\Pulse\Contracts\ResolvesUsers` وربطه في [الـ service container](/docs/{{version}}/container#binding-a-singleton) في Laravel.

<a name="dashboard-cards"></a>
### البطاقات

<a name="servers-card"></a>
#### الخوادم

تعرض البطاقة `<livewire:pulse.servers />` استخدام موارد النظام لجميع الخوادم (server) التي تشغّل الأمر `pulse:check`. راجع التوثيق الخاص بـ[مسجّل الخوادم](#servers-recorder) لمزيد من المعلومات عن الإبلاغ عن موارد النظام.

إذا استبدلت خادمًا في بنيتك التحتية، فقد ترغب في التوقف عن عرض الخادم غير النشط في لوحة تحكم Pulse بعد مدة معينة. يمكنك ذلك باستخدام الـ prop `ignore-after`، الذي يقبل عدد الثواني التي تُزال بعدها الخوادم غير النشطة من لوحة تحكم Pulse. وبدلًا من ذلك، يمكنك تمرير سلسلة نصية (string) بصيغة وقت نسبي، مثل `1 hour` أو `3 days and 1 hour`:

```blade
<livewire:pulse.servers ignore-after="3 hours" />
```

<a name="application-usage-card"></a>
#### استخدام التطبيق

تعرض البطاقة `<livewire:pulse.usage />` المستخدمين العشرة الأكثر إرسالًا للطلبات (request) إلى تطبيقك، وعمل dispatch للـ jobs، وتعرّضًا للطلبات البطيئة.

إذا أردت عرض جميع مقاييس الاستخدام على الشاشة في الوقت نفسه، فيمكنك تضمين البطاقة عدة مرات وتحديد السمة `type`:

```blade
<livewire:pulse.usage type="requests" />
<livewire:pulse.usage type="slow_requests" />
<livewire:pulse.usage type="jobs" />
```

لمعرفة كيفية تخصيص طريقة استرجاع Pulse لمعلومات المستخدم وعرضها، راجع توثيقنا حول [استخراج المستخدمين](#dashboard-resolving-users).

> [!NOTE]
> إذا كان تطبيقك يتلقى كثيرًا من الطلبات أو يعمل dispatch لكثير من الـ jobs، فقد ترغب في تفعيل [أخذ العينات](#sampling) (sampling). راجع توثيق [مسجّل طلبات المستخدم](#user-requests-recorder) و[مسجّل الـ jobs الخاصة بالمستخدم](#user-jobs-recorder) و[مسجّل الـ jobs البطيئة](#slow-jobs-recorder) لمزيد من المعلومات.

<a name="exceptions-card"></a>
#### الاستثناءات

تعرض البطاقة `<livewire:pulse.exceptions />` معدل تكرار الاستثناءات (exception) التي تحدث في تطبيقك ووقت آخر حدوث لها. افتراضيًا، تُجمَّع الاستثناءات بحسب صنف (class) الاستثناء والموضع الذي حدث فيه. راجع توثيق [مسجّل الاستثناءات](#exceptions-recorder) لمزيد من المعلومات.

<a name="queues-card"></a>
#### الـ queues

تعرض البطاقة `<livewire:pulse.queues />` معدل الإنجاز في الـ queues في تطبيقك، بما في ذلك عدد الـ jobs المنتظرة والجارية والمنجزة والمُعادة إلى الـ queue والفاشلة. راجع توثيق [مسجّل الـ queues](#queues-recorder) لمزيد من المعلومات.

<a name="slow-requests-card"></a>
#### الطلبات البطيئة

تعرض البطاقة `<livewire:pulse.slow-requests />` الطلبات (request) الواردة إلى تطبيقك التي تتجاوز الحد المضبوط، وهو 1,000ms افتراضيًا. راجع توثيق [مسجّل الطلبات البطيئة](#slow-requests-recorder) لمزيد من المعلومات.

<a name="slow-jobs-card"></a>
#### الـ jobs البطيئة

تعرض البطاقة `<livewire:pulse.slow-jobs />` الـ jobs الموضوعة في الـ queue في تطبيقك والتي تتجاوز الحد المضبوط، وهو 1,000ms افتراضيًا. راجع توثيق [مسجّل الـ jobs البطيئة](#slow-jobs-recorder) لمزيد من المعلومات.

<a name="slow-queries-card"></a>
#### الـ queries البطيئة

تعرض البطاقة `<livewire:pulse.slow-queries />` queries قاعدة البيانات في تطبيقك التي تتجاوز الحد المضبوط، وهو 1,000ms افتراضيًا.

افتراضيًا، تُجمَّع الـ queries البطيئة بحسب الـ SQL query (دون القيم المربوطة) والموضع الذي حدث فيه، لكن يمكنك اختيار عدم التقاط الموضع إذا أردت التجميع بحسب الـ SQL query وحده.

إذا واجهت مشكلات في أداء الـ render بسبب إبراز الصياغة (syntax) في SQL queries كبيرة جدًا، فيمكنك تعطيل الإبراز بإضافة الـ prop `without-highlighting`:

```blade
<livewire:pulse.slow-queries without-highlighting />
```

راجع توثيق [مسجّل الـ queries البطيئة](#slow-queries-recorder) لمزيد من المعلومات.

<a name="slow-outgoing-requests-card"></a>
#### الطلبات الصادرة البطيئة

تعرض البطاقة `<livewire:pulse.slow-outgoing-requests />` الطلبات (request) الصادرة التي أُجريت باستخدام [عميل (client) HTTP](/docs/{{version}}/http-client) في Laravel وتتجاوز الحد المضبوط، وهو 1,000ms افتراضيًا.

افتراضيًا، تُجمَّع الإدخالات بحسب الـ URL الكامل. ومع ذلك، قد ترغب في توحيد الطلبات الصادرة المتشابهة أو تجميعها باستخدام تعبيرات نمطية (regular expression). راجع توثيق [مسجّل الطلبات الصادرة البطيئة](#slow-outgoing-requests-recorder) لمزيد من المعلومات.

<a name="cache-card"></a>
#### الـ cache

تعرض البطاقة `<livewire:pulse.cache />` إحصاءات العثور وعدم العثور (hit / miss) في الـ cache لتطبيقك، على المستوى العام وعلى مستوى كل مفتاح.

افتراضيًا، تُجمَّع الإدخالات بحسب المفتاح. ومع ذلك، قد ترغب في توحيد المفاتيح المتشابهة أو تجميعها باستخدام تعبيرات نمطية (regular expression). راجع توثيق [مسجّل تفاعلات الـ cache](#cache-interactions-recorder) لمزيد من المعلومات.

<a name="capturing-entries"></a>
## التقاط الإدخالات

تلتقط معظم مسجّلات Pulse الإدخالات تلقائيًا بناءً على أحداث (event) إطار العمل (framework) التي يعمل Laravel dispatch لها. ومع ذلك، يجب على [مسجّل الخوادم (server)](#servers-recorder) وبعض البطاقات التابعة لجهات خارجية استطلاع المعلومات (polling) بانتظام. لاستخدام هذه البطاقات، يجب أن تشغّل الخدمة الخلفية (daemon) `pulse:check` على جميع خوادم تطبيقك:

```shell
php artisan pulse:check
```

> [!NOTE]
> للإبقاء على عملية `pulse:check` قيد التشغيل دائمًا في الخلفية، ينبغي أن تستخدم مراقب عمليات مثل Supervisor لضمان عدم توقف الأمر عن العمل.

وبما أن الأمر `pulse:check` عملية طويلة التشغيل، فلن يرى التغييرات التي تطرأ على شيفرة تطبيقك دون إعادة تشغيله. ينبغي أن تعيد تشغيل الأمر بسلاسة باستدعاء الأمر `pulse:restart` أثناء عملية نشر تطبيقك:

```shell
php artisan pulse:restart
```

> [!NOTE]
> يستخدم Pulse [الـ cache](/docs/{{version}}/cache) لتخزين إشارات إعادة التشغيل، لذا تأكد من ضبط الـ cache driver بشكل صحيح لتطبيقك قبل استخدام هذه الميزة.

<a name="recorders"></a>
### المسجّلات

المسجّلات (recorders) مسؤولة عن التقاط الإدخالات من تطبيقك لتسجيلها في قاعدة بيانات Pulse. تُسجَّل المسجّلات وتُضبط في قسم `recorders` من [ملف إعدادات Pulse](#configuration).

<a name="cache-interactions-recorder"></a>
#### تفاعلات الـ cache

يلتقط المسجّل `CacheInteractions` معلومات عن حالات العثور وعدم العثور في [الـ cache](/docs/{{version}}/cache) التي تحدث في تطبيقك لعرضها في بطاقة [الـ cache](#cache-card).

يمكنك اختياريًا ضبط [معدل أخذ العينات](#sampling) وأنماط المفاتيح المتجاهَلة.

ويمكنك أيضًا ضبط تجميع المفاتيح بحيث تُجمَّع المفاتيح المتشابهة في إدخال واحد. فمثلًا، قد ترغب في إزالة المعرّفات الفريدة من المفاتيح التي تخزّن النوع نفسه من المعلومات. تُضبط المجموعات باستخدام تعبير نمطي (regular expression) «للبحث والاستبدال» في أجزاء من المفتاح. يوجد مثال في ملف الإعدادات:

```php
Recorders\CacheInteractions::class => [
    // ...
    'groups' => [
        // '/:\d+/' => ':*',
    ],
],
```

يُستخدم أول نمط يتطابق. وإذا لم يتطابق أي نمط، يُلتقط المفتاح كما هو.

<a name="exceptions-recorder"></a>
#### الاستثناءات

يلتقط المسجّل `Exceptions` معلومات عن الاستثناءات (exception) القابلة للإبلاغ التي تحدث في تطبيقك لعرضها في بطاقة [الاستثناءات](#exceptions-card).

يمكنك اختياريًا ضبط [معدل أخذ العينات](#sampling) وأنماط الاستثناءات المتجاهَلة. ويمكنك أيضًا ضبط ما إذا كان سيُلتقط الموضع الذي نشأ منه الاستثناء. سيُعرض الموضع الملتقَط في لوحة تحكم Pulse، مما قد يساعد في تتبّع مصدر الاستثناء؛ لكن إذا حدث الاستثناء نفسه في عدة مواضع، فسيظهر عدة مرات، مرة لكل موضع فريد.

<a name="queues-recorder"></a>
#### الـ queues

يلتقط المسجّل `Queues` معلومات عن الـ queues في تطبيقك لعرضها في بطاقة [الـ queues](#queues-card).

يمكنك اختياريًا ضبط [معدل أخذ العينات](#sampling) وأنماط الـ jobs المتجاهَلة.

<a name="slow-jobs-recorder"></a>
#### الـ jobs البطيئة

يلتقط المسجّل `SlowJobs` معلومات عن الـ jobs البطيئة التي تحدث في تطبيقك لعرضها في بطاقة [الـ jobs البطيئة](#slow-jobs-recorder).

يمكنك اختياريًا ضبط حد الـ job البطيء و[معدل أخذ العينات](#sampling) وأنماط الـ jobs المتجاهَلة.

قد يكون لديك بعض الـ jobs التي تتوقع أن تستغرق وقتًا أطول من غيرها. في هذه الحالات، يمكنك ضبط حدود لكل job على حدة:

```php
Recorders\SlowJobs::class => [
    // ...
    'threshold' => [
        '#^App\\Jobs\\GenerateYearlyReports$#' => 5000,
        'default' => env('PULSE_SLOW_JOBS_THRESHOLD', 1000),
    ],
],
```

إذا لم يتطابق أي تعبير نمطي (regular expression) مع اسم صنف (class) الـ job، فستُستخدم القيمة `'default'`.

<a name="slow-outgoing-requests-recorder"></a>
#### الطلبات الصادرة البطيئة

يلتقط المسجّل `SlowOutgoingRequests` معلومات عن طلبات (request) HTTP الصادرة التي أُجريت باستخدام [عميل (client) HTTP](/docs/{{version}}/http-client) في Laravel وتتجاوز الحد المضبوط، لعرضها في بطاقة [الطلبات الصادرة البطيئة](#slow-outgoing-requests-card).

يمكنك اختياريًا ضبط حد الطلب الصادر البطيء و[معدل أخذ العينات](#sampling) وأنماط الـ URLs المتجاهَلة.

قد يكون لديك بعض الطلبات الصادرة التي تتوقع أن تستغرق وقتًا أطول من غيرها. في هذه الحالات، يمكنك ضبط حدود لكل طلب على حدة:

```php
Recorders\SlowOutgoingRequests::class => [
    // ...
    'threshold' => [
        '#backup.zip$#' => 5000,
        'default' => env('PULSE_SLOW_OUTGOING_REQUESTS_THRESHOLD', 1000),
    ],
],
```

إذا لم يتطابق أي تعبير نمطي (regular expression) مع الـ URL الخاص بالطلب، فستُستخدم القيمة `'default'`.

ويمكنك أيضًا ضبط تجميع الـ URLs بحيث تُجمَّع الـ URLs المتشابهة في إدخال واحد. فمثلًا، قد ترغب في إزالة المعرّفات الفريدة من مسارات الـ URLs أو التجميع بحسب النطاق (domain) فقط. تُضبط المجموعات باستخدام تعبير نمطي «للبحث والاستبدال» في أجزاء من الـ URL. توجد بعض الأمثلة في ملف الإعدادات:

```php
Recorders\SlowOutgoingRequests::class => [
    // ...
    'groups' => [
        // '#^https://api\.github\.com/repos/.*$#' => 'api.github.com/repos/*',
        // '#^https?://([^/]*).*$#' => '\1',
        // '#/\d+#' => '/*',
    ],
],
```

يُستخدم أول نمط يتطابق. وإذا لم يتطابق أي نمط، يُلتقط الـ URL كما هو.

<a name="slow-queries-recorder"></a>
#### الـ queries البطيئة

يلتقط المسجّل `SlowQueries` أي queries قاعدة بيانات في تطبيقك تتجاوز الحد المضبوط، لعرضها في بطاقة [الـ queries البطيئة](#slow-queries-card).

يمكنك اختياريًا ضبط حد الـ query البطيء و[معدل أخذ العينات](#sampling) وأنماط الـ queries المتجاهَلة. ويمكنك أيضًا ضبط ما إذا كان سيُلتقط موضع الـ query. سيُعرض الموضع الملتقَط في لوحة تحكم Pulse، مما قد يساعد في تتبّع مصدر الـ query؛ لكن إذا نُفّذ الـ query نفسه في عدة مواضع، فسيظهر عدة مرات، مرة لكل موضع فريد.

قد يكون لديك بعض الـ queries التي تتوقع أن تستغرق وقتًا أطول من غيرها. في هذه الحالات، يمكنك ضبط حدود لكل query على حدة:

```php
Recorders\SlowQueries::class => [
    // ...
    'threshold' => [
        '#^insert into `yearly_reports`#' => 5000,
        'default' => env('PULSE_SLOW_QUERIES_THRESHOLD', 1000),
    ],
],
```

إذا لم يتطابق أي تعبير نمطي (regular expression) مع نص SQL الخاص بالـ query، فستُستخدم القيمة `'default'`.

<a name="slow-requests-recorder"></a>
#### الطلبات البطيئة

يلتقط المسجّل `Requests` معلومات عن الطلبات (request) المرسلة إلى تطبيقك لعرضها في بطاقتَي [الطلبات البطيئة](#slow-requests-card) و[استخدام التطبيق](#application-usage-card).

يمكنك اختياريًا ضبط حد الـ route البطيء و[معدل أخذ العينات](#sampling) ومسارات URL المتجاهَلة.

قد يكون لديك بعض الطلبات التي تتوقع أن تستغرق وقتًا أطول من غيرها. في هذه الحالات، يمكنك ضبط حدود لكل طلب على حدة:

```php
Recorders\SlowRequests::class => [
    // ...
    'threshold' => [
        '#^/admin/#' => 5000,
        'default' => env('PULSE_SLOW_REQUESTS_THRESHOLD', 1000),
    ],
],
```

إذا لم يتطابق أي تعبير نمطي (regular expression) مع الـ URL الخاص بالطلب، فستُستخدم القيمة `'default'`.

<a name="servers-recorder"></a>
#### الخوادم

يلتقط المسجّل `Servers` استخدام المعالج والذاكرة والتخزين في الخوادم (server) التي يعمل عليها تطبيقك لعرضه في بطاقة [الخوادم](#servers-card). يتطلب هذا المسجّل تشغيل [الأمر pulse:check](#capturing-entries) على كل خادم تريد مراقبته.

يجب أن يكون لكل خادم يُبلّغ اسم فريد. افتراضيًا، يستخدم Pulse القيمة التي تُرجعها الدالة `gethostname` في PHP. إذا أردت تخصيص ذلك، فيمكنك ضبط متغير البيئة `PULSE_SERVER_NAME`:

```env
PULSE_SERVER_NAME=load-balancer
```

يتيح لك ملف إعدادات Pulse أيضًا تخصيص المجلدات التي تُراقَب.

<a name="user-jobs-recorder"></a>
#### الـ jobs الخاصة بالمستخدم

يلتقط المسجّل `UserJobs` معلومات عن المستخدمين الذين يعملون dispatch للـ jobs في تطبيقك لعرضها في بطاقة [استخدام التطبيق](#application-usage-card).

يمكنك اختياريًا ضبط [معدل أخذ العينات](#sampling) وأنماط الـ jobs المتجاهَلة.

<a name="user-requests-recorder"></a>
#### طلبات المستخدم

يلتقط المسجّل `UserRequests` معلومات عن المستخدمين الذين يرسلون طلبات (request) إلى تطبيقك لعرضها في بطاقة [استخدام التطبيق](#application-usage-card).

يمكنك اختياريًا ضبط [معدل أخذ العينات](#sampling) وأنماط الـ URLs المتجاهَلة.

<a name="filtering"></a>
### التصفية

كما رأينا، توفّر كثير من [المسجّلات](#recorders) إمكانية «تجاهل» الإدخالات الواردة عبر الإعدادات بناءً على قيمتها، مثل الـ URL الخاص بالطلب (request). ولكن قد يكون من المفيد أحيانًا استبعاد السجلات بناءً على عوامل أخرى، مثل المستخدم المصادَق عليه حاليًا. لاستبعاد هذه السجلات، يمكنك تمرير closure إلى الدالة `filter` في Pulse. وعادةً ينبغي استدعاء الدالة `filter` داخل الدالة `boot` في `AppServiceProvider` بتطبيقك:

```php
use Illuminate\Support\Facades\Auth;
use Laravel\Pulse\Entry;
use Laravel\Pulse\Facades\Pulse;
use Laravel\Pulse\Value;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Pulse::filter(function (Entry|Value $entry) {
        return Auth::user()->isNotAdmin();
    });

    // ...
}
```

<a name="performance"></a>
## الأداء

صُمّم Pulse ليُضاف إلى تطبيق قائم دون الحاجة إلى أي بنية تحتية إضافية. ومع ذلك، في التطبيقات ذات الزيارات الكثيفة، توجد عدة طرق لإزالة أي تأثير قد يتركه Pulse في أداء تطبيقك.

<a name="using-a-different-database"></a>
### استخدام قاعدة بيانات مختلفة

في التطبيقات ذات الزيارات الكثيفة، قد تفضّل استخدام اتصال قاعدة بيانات مخصص لـ Pulse لتجنّب التأثير في قاعدة بيانات تطبيقك.

يمكنك تخصيص [اتصال قاعدة البيانات](/docs/{{version}}/database#configuration) الذي يستخدمه Pulse بضبط متغير البيئة `PULSE_DB_CONNECTION`.

```env
PULSE_DB_CONNECTION=pulse
```

<a name="ingest"></a>
### الاستيعاب عبر Redis

> [!WARNING]
> يتطلب الاستيعاب عبر Redis (Redis Ingest) الإصدار 6.2 من Redis أو أحدث، و`phpredis` أو `predis` بوصفه الـ driver لعميل (client) Redis المضبوط في التطبيق.

افتراضيًا، يخزّن Pulse الإدخالات مباشرةً في [اتصال قاعدة البيانات المضبوط](#using-a-different-database) بعد إرسال استجابة (response) HTTP إلى العميل أو بعد معالجة الـ job؛ ومع ذلك، يمكنك استخدام الـ driver للاستيعاب عبر Redis في Pulse لإرسال الإدخالات إلى stream في Redis بدلًا من ذلك. يمكن تفعيل ذلك بضبط متغير البيئة `PULSE_INGEST_DRIVER`:

```ini
PULSE_INGEST_DRIVER=redis
```

سيستخدم Pulse [اتصال Redis](/docs/{{version}}/redis#configuration) الافتراضي لديك، لكن يمكنك تخصيص ذلك عبر متغير البيئة `PULSE_REDIS_CONNECTION`:

```ini
PULSE_REDIS_CONNECTION=pulse
```

> [!WARNING]
> عند استخدام الـ driver للاستيعاب عبر Redis، ينبغي أن يستخدم تثبيت Pulse لديك دائمًا اتصال Redis مختلفًا عن اتصال الـ queue الذي يعمل بـ Redis، إن وُجد.

عند استخدام الاستيعاب عبر Redis، ستحتاج إلى تشغيل الأمر `pulse:work` لمراقبة الـ stream ونقل الإدخالات من Redis إلى جداول قاعدة بيانات Pulse.

```shell
php artisan pulse:work
```

> [!NOTE]
> للإبقاء على عملية `pulse:work` قيد التشغيل دائمًا في الخلفية، ينبغي أن تستخدم مراقب عمليات مثل Supervisor لضمان عدم توقف الـ worker الخاص بـ Pulse عن العمل.

وبما أن الأمر `pulse:work` عملية طويلة التشغيل، فلن يرى التغييرات التي تطرأ على شيفرة تطبيقك دون إعادة تشغيله. ينبغي أن تعيد تشغيل الأمر بسلاسة باستدعاء الأمر `pulse:restart` أثناء عملية نشر تطبيقك:

```shell
php artisan pulse:restart
```

> [!NOTE]
> يستخدم Pulse [الـ cache](/docs/{{version}}/cache) لتخزين إشارات إعادة التشغيل، لذا تأكد من ضبط الـ cache driver بشكل صحيح لتطبيقك قبل استخدام هذه الميزة.

<a name="sampling"></a>
### أخذ العينات

افتراضيًا، يلتقط Pulse كل حدث (event) ذي صلة يقع في تطبيقك. وفي التطبيقات ذات الزيارات الكثيفة، قد يؤدي ذلك إلى الحاجة إلى تجميع ملايين الصفوف من قاعدة البيانات في لوحة التحكم، خصوصًا للفترات الزمنية الأطول.

يمكنك بدلًا من ذلك اختيار تفعيل «أخذ العينات» (sampling) في بعض مسجّلات بيانات Pulse. فمثلًا، ضبط معدل أخذ العينات على `0.1` في مسجّل [طلبات المستخدم](#user-requests-recorder) يعني أنك ستسجّل نحو 10% فقط من الطلبات (request) المرسلة إلى تطبيقك. وفي لوحة التحكم، ستُضخَّم القيم وتُسبق بالرمز `~` للإشارة إلى أنها تقريبية.

وبوجه عام، كلما زاد عدد الإدخالات لديك لمقياس معين، أمكنك خفض معدل أخذ العينات بأمان دون التضحية بكثير من الدقة.

<a name="trimming"></a>
### التقليم

يقلّم Pulse إدخالاته المخزّنة تلقائيًا بمجرد خروجها من نافذة لوحة التحكم. ويحدث التقليم أثناء استيعاب البيانات باستخدام نظام يانصيب (lottery) يمكن تخصيصه في [ملف إعدادات](#configuration) Pulse.

<a name="pulse-exceptions"></a>
### معالجة استثناءات Pulse

إذا حدث استثناء (exception) أثناء التقاط بيانات Pulse، مثل تعذّر الاتصال بقاعدة بيانات التخزين، فسيفشل Pulse بصمت لتجنّب التأثير في تطبيقك.

إذا أردت تخصيص طريقة معالجة هذه الاستثناءات، فيمكنك تمرير closure إلى الدالة `handleExceptionsUsing`:

```php
use Laravel\Pulse\Facades\Pulse;
use Illuminate\Support\Facades\Log;

Pulse::handleExceptionsUsing(function ($e) {
    Log::debug('An exception happened in Pulse', [
        'message' => $e->getMessage(),
        'stack' => $e->getTraceAsString(),
    ]);
});
```

<a name="custom-cards"></a>
## البطاقات المخصصة

يتيح لك Pulse بناء بطاقات مخصصة لعرض البيانات المرتبطة باحتياجات تطبيقك الخاصة. يستخدم Pulse إطار [Livewire](https://livewire.laravel.com)، لذا قد ترغب في [مراجعة توثيقه](https://livewire.laravel.com/docs) قبل بناء أول بطاقة مخصصة.

<a name="custom-card-components"></a>
### الـ components الخاصة بالبطاقة

يبدأ إنشاء بطاقة مخصصة في Laravel Pulse بتوسيع الـ component الأساسي `Card` في Livewire وتعريف الـ view المقابل له:

```php
namespace App\Livewire\Pulse;

use Laravel\Pulse\Livewire\Card;
use Livewire\Attributes\Lazy;

#[Lazy]
class TopSellers extends Card
{
    public function render()
    {
        return view('livewire.pulse.top-sellers');
    }
}
```

عند استخدام ميزة [الـ lazy loading](https://livewire.laravel.com/docs/lazy) في Livewire، سيوفّر الـ component `Card` تلقائيًا عنصرًا نائبًا يراعي السمتين `cols` و`rows` الممرَّرتين إلى الـ component.

عند كتابة الـ view المقابل لبطاقة Pulse، يمكنك الاستفادة من الـ Blade components الخاصة بـ Pulse للحصول على مظهر وأسلوب متسقين:

```blade
<x-pulse::card :cols="$cols" :rows="$rows" :class="$class" wire:poll.5s="">
    <x-pulse::card-header name="Top Sellers">
        <x-slot:icon>
            ...
        </x-slot:icon>
    </x-pulse::card-header>

    <x-pulse::scroll :expand="$expand">
        ...
    </x-pulse::scroll>
</x-pulse::card>
```

ينبغي تمرير المتغيرات `$cols` و`$rows` و`$class` و`$expand` إلى الـ Blade components المقابلة لها حتى يمكن تخصيص layout البطاقة من الـ view الخاص بلوحة التحكم. ويمكنك أيضًا تضمين السمة `wire:poll.5s=""` في الـ view لتحديث البطاقة تلقائيًا.

بعد تعريف الـ component والـ template في Livewire، يمكن تضمين البطاقة في [الـ view الخاص بلوحة التحكم](#dashboard-customization):

```blade
<x-pulse>
    ...

    <livewire:pulse.top-sellers cols="4" />
</x-pulse>
```

> [!NOTE]
> إذا كانت بطاقتك مضمّنة في package، فستحتاج إلى تسجيل الـ component في Livewire باستخدام الدالة `Livewire::component`.

<a name="custom-card-styling"></a>
### التنسيق

إذا كانت بطاقتك تتطلب تنسيقًا إضافيًا يتجاوز الأصناف (class) والـ components المضمّنة في Pulse، فهناك عدة خيارات لتضمين CSS مخصص لبطاقاتك.

<a name="custom-card-styling-vite"></a>
#### التكامل مع Laravel Vite

إذا كانت بطاقتك المخصصة موجودة ضمن شيفرة تطبيقك وكنت تستخدم [تكامل Vite](/docs/{{version}}/vite) في Laravel، فيمكنك تحديث ملف `vite.config.js` لتضمين نقطة دخول CSS مخصصة لبطاقتك:

```js
laravel({
    input: [
        'resources/css/pulse/top-sellers.css',
        // ...
    ],
}),
```

يمكنك بعد ذلك استخدام الـ Blade directive `@vite` في [الـ view الخاص بلوحة التحكم](#dashboard-customization)، مع تحديد نقطة دخول CSS الخاصة ببطاقتك:

```blade
<x-pulse>
    @vite('resources/css/pulse/top-sellers.css')

    ...
</x-pulse>
```

<a name="custom-card-styling-css"></a>
#### ملفات CSS

في حالات الاستخدام الأخرى، بما فيها بطاقات Pulse الموجودة داخل package، يمكنك توجيه Pulse إلى تحميل أوراق أنماط إضافية بتعريف دالة `css` في الـ component في Livewire تُرجع مسار ملف CSS:

```php
class TopSellers extends Card
{
    // ...

    protected function css()
    {
        return __DIR__.'/../../dist/top-sellers.css';
    }
}
```

عندما تُضمَّن هذه البطاقة في لوحة التحكم، سيضمّن Pulse محتويات هذا الملف تلقائيًا داخل وسم `<style>`، فلا حاجة إلى نشره في المجلد `public`.

<a name="custom-card-styling-tailwind"></a>
#### Tailwind CSS

عند استخدام Tailwind CSS، ينبغي أن تنشئ نقطة دخول CSS مخصصة. يستبعد المثال التالي أنماط [Preflight](https://tailwindcss.com/docs/preflight) الأساسية في Tailwind لأن Pulse يضمّنها مسبقًا، ويحصر نطاق Tailwind باستخدام محدّد CSS لتجنّب التعارض مع أصناف (class) Tailwind في Pulse:

```css
@import "tailwindcss/theme.css";

@custom-variant dark (&:where(.dark, .dark *));
@source "./../../views/livewire/pulse/top-sellers.blade.php";

@theme {
  /* ... */
}

#top-sellers {
  @import "tailwindcss/utilities.css" source(none);
}
```

ستحتاج أيضًا إلى تضمين السمة `id` أو `class` في view بطاقتك بحيث تطابق محدّد CSS في نقطة الدخول:

```blade
<x-pulse::card id="top-sellers" :cols="$cols" :rows="$rows" class="$class">
    ...
</x-pulse::card>
```

<a name="custom-card-data"></a>
### التقاط البيانات وتجميعها

يمكن للبطاقات المخصصة جلب البيانات وعرضها من أي مصدر؛ ومع ذلك، قد ترغب في الاستفادة من نظام Pulse القوي والفعّال لتسجيل البيانات وتجميعها.

<a name="custom-card-data-capture"></a>
#### التقاط الإدخالات

يتيح لك Pulse تسجيل «الإدخالات» (entries) باستخدام الدالة `Pulse::record`:

```php
use Laravel\Pulse\Facades\Pulse;

Pulse::record('user_sale', $user->id, $sale->amount)
    ->sum()
    ->count();
```

الوسيط (argument) الأول الممرَّر إلى الدالة `record` هو `type` الخاص بالإدخال الذي تسجّله، أما الوسيط الثاني فهو `key` الذي يحدد المجموعات التي تُقسَّم إليها البيانات المجمَّعة. وفي معظم دوال التجميع ستحتاج أيضًا إلى تحديد `value` ليجري تجميعها. في المثال أعلاه، القيمة المجمَّعة هي `$sale->amount`. يمكنك بعد ذلك استدعاء دالة تجميع واحدة أو أكثر (مثل `sum`) ليلتقط Pulse قيمًا مجمَّعة مسبقًا في «سلال» (buckets) لاسترجاعها بكفاءة لاحقًا.

دوال التجميع المتاحة هي:

* `avg`
* `count`
* `max`
* `min`
* `sum`

> [!NOTE]
> عند بناء package بطاقة تلتقط معرّف المستخدم المصادَق عليه حاليًا، ينبغي أن تستخدم الدالة `Pulse::resolveAuthenticatedUserId()`، التي تراعي أي [تخصيصات لمستخرج المستخدمين](#dashboard-resolving-users) أُجريت على التطبيق.

<a name="custom-card-data-retrieval"></a>
#### استرجاع البيانات المجمَّعة

عند توسيع الـ component `Card` الخاص بـ Pulse في Livewire، يمكنك استخدام الدالة `aggregate` لاسترجاع البيانات المجمَّعة للفترة المعروضة في لوحة التحكم:

```php
class TopSellers extends Card
{
    public function render()
    {
        return view('livewire.pulse.top-sellers', [
            'topSellers' => $this->aggregate('user_sale', ['sum', 'count'])
        ]);
    }
}
```

ترجع الدالة `aggregate` collection من كائنات `stdClass` في PHP. يحتوي كل كائن (object) على الخاصية `key` التي التُقطت سابقًا، إضافةً إلى مفاتيح لكل تجميع مطلوب:

```blade
@foreach ($topSellers as $seller)
    {{ $seller->key }}
    {{ $seller->sum }}
    {{ $seller->count }}
@endforeach
```

سيسترجع Pulse البيانات في المقام الأول من السلال المجمَّعة مسبقًا؛ لذلك يجب أن تكون التجميعات المحددة قد التُقطت مسبقًا باستخدام الدالة `Pulse::record`. وغالبًا ما تقع أقدم سلة جزئيًا خارج الفترة، لذا سيجمّع Pulse أقدم الإدخالات لسد الفجوة وإعطاء قيمة دقيقة للفترة كلها، دون الحاجة إلى تجميع الفترة بأكملها في كل طلب (request) استطلاع (polling).

يمكنك أيضًا استرجاع القيمة الإجمالية لنوع معين باستخدام الدالة `aggregateTotal`. فمثلًا، ستسترجع الدالة التالية إجمالي مبيعات جميع المستخدمين بدلًا من تجميعها بحسب المستخدم.

```php
$total = $this->aggregateTotal('user_sale', 'sum');
```

<a name="custom-card-displaying-users"></a>
#### عرض المستخدمين

عند العمل مع تجميعات تسجّل معرّف المستخدم بوصفه المفتاح، يمكنك تحويل المفاتيح إلى سجلات مستخدمين باستخدام الدالة `Pulse::resolveUsers`:

```php
$aggregates = $this->aggregate('user_sale', ['sum', 'count']);

$users = Pulse::resolveUsers($aggregates->pluck('key'));

return view('livewire.pulse.top-sellers', [
    'sellers' => $aggregates->map(fn ($aggregate) => (object) [
        'user' => $users->find($aggregate->key),
        'sum' => $aggregate->sum,
        'count' => $aggregate->count,
    ])
]);
```

ترجع الدالة `find` كائنًا (object) يحتوي على المفاتيح `name` و`extra` و`avatar`، ويمكنك اختياريًا تمريره مباشرةً إلى الـ Blade component `<x-pulse::user-card>`:

```blade
<x-pulse::user-card :user="{{ $seller->user }}" :stats="{{ $seller->sum }}" />
```

<a name="custom-recorders"></a>
#### المسجّلات المخصصة

قد يرغب مؤلفو packages في توفير أصناف (class) مسجّلات (recorders) تتيح للمستخدمين ضبط التقاط البيانات.

تُسجَّل المسجّلات في القسم `recorders` من ملف إعدادات `config/pulse.php` في التطبيق:

```php
[
    // ...
    'recorders' => [
        Acme\Recorders\Deployments::class => [
            // ...
        ],

        // ...
    ],
]
```

يمكن للمسجّلات الاستماع إلى الأحداث (event) بتحديد الخاصية `$listen`. سيسجّل Pulse الـ listeners تلقائيًا ويستدعي الدالة `record` في المسجّلات:

```php
<?php

namespace Acme\Recorders;

use Acme\Events\Deployment;
use Illuminate\Support\Facades\Config;
use Laravel\Pulse\Facades\Pulse;

class Deployments
{
    /**
     * The events to listen for.
     *
     * @var array<int, class-string>
     */
    public array $listen = [
        Deployment::class,
    ];

    /**
     * Record the deployment.
     */
    public function record(Deployment $event): void
    {
        $config = Config::get('pulse.recorders.'.static::class);

        Pulse::record(
            // ...
        );
    }
}
```
