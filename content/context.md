# السياق

- [مقدمة](#introduction)
    - [كيف يعمل](#how-it-works)
- [التقاط السياق](#capturing-context)
    - [الـ stacks](#stacks)
- [استرجاع السياق](#retrieving-context)
    - [التحقق من وجود عنصر](#determining-item-existence)
- [إزالة السياق](#removing-context)
- [السياق المخفي](#hidden-context)
- [الأحداث](#events)
    - [Dehydrating](#dehydrating)
    - [Hydrated](#hydrated)

<a name="introduction"></a>
## مقدمة

تتيح لك إمكانات «السياق» (context) في Laravel التقاط المعلومات واسترجاعها ومشاركتها عبر الطلبات (request) والـ jobs والأوامر التي تُنفَّذ داخل تطبيقك. كما تُضمَّن هذه المعلومات الملتقطة في السجلات التي يكتبها تطبيقك، مما يمنحك فهمًا أعمق لتاريخ تنفيذ الشيفرة المحيطة الذي سبق كتابة إدخال السجل، ويتيح لك تتبّع مسارات التنفيذ عبر نظام موزّع.

<a name="how-it-works"></a>
### كيف يعمل

أفضل طريقة لفهم إمكانات السياق في Laravel هي رؤيتها عمليًا باستخدام ميزات التسجيل (logging) المدمجة. للبدء، يمكنك [إضافة معلومات إلى السياق](#capturing-context) باستخدام الـ facade `Context`. في هذا المثال، سنستخدم [الـ middleware](/docs/{{version}}/middleware) لإضافة رابط URL الخاص بالطلب (request) ومعرّف تتبّع فريد إلى السياق مع كل طلب وارد:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AddContext
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        Context::add('url', $request->url());
        Context::add('trace_id', Str::uuid()->toString());

        return $next($request);
    }
}
```

تُلحَق المعلومات المضافة إلى السياق تلقائيًا بوصفها metadata بأي [إدخالات سجل](/docs/{{version}}/logging) تُكتب أثناء الطلب. ويتيح إلحاق السياق بوصفه metadata التمييز بين المعلومات الممرَّرة إلى كل إدخال سجل على حدة والمعلومات المشتركة عبر `Context`. فعلى سبيل المثال، لنفترض أننا كتبنا إدخال السجل التالي:

```php
Log::info('User authenticated.', ['auth_id' => Auth::id()]);
```

سيحتوي السجل المكتوب على `auth_id` الممرَّر إلى إدخال السجل، لكنه سيحتوي أيضًا على `url` و`trace_id` من السياق بوصفهما metadata:

```text
User authenticated. {"auth_id":27} {"url":"https://example.com/login","trace_id":"e04e1a11-e75c-4db3-b5b5-cfef4ef56697"}
```

كما تُتاح المعلومات المضافة إلى السياق للـ jobs التي عُمل لها dispatch إلى الـ queue. فعلى سبيل المثال، لنفترض أننا عملنا dispatch للـ job `ProcessPodcast` إلى الـ queue بعد إضافة بعض المعلومات إلى السياق:

```php
// In our middleware...
Context::add('url', $request->url());
Context::add('trace_id', Str::uuid()->toString());

// In our controller...
ProcessPodcast::dispatch($podcast);
```

عند عمل dispatch للـ job، تُلتقط أي معلومات مخزّنة حاليًا في السياق وتُشارك مع الـ job. ثم يُعمل hydrate للسياق الحالي بهذه المعلومات الملتقطة أثناء تنفيذ الـ job. فإذا كانت الدالة `handle` في الـ job الخاص بنا تكتب في السجل:

```php
class ProcessPodcast implements ShouldQueue
{
    use Queueable;

    // ...

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        Log::info('Processing podcast.', [
            'podcast_id' => $this->podcast->id,
        ]);

        // ...
    }
}
```

فسيحتوي إدخال السجل الناتج على المعلومات التي أُضيفت إلى السياق أثناء الطلب الذي عمل dispatch للـ job في الأصل:

```text
Processing podcast. {"podcast_id":95} {"url":"https://example.com/login","trace_id":"e04e1a11-e75c-4db3-b5b5-cfef4ef56697"}
```

ورغم أننا ركّزنا على ميزات التسجيل المدمجة المرتبطة بالسياق في Laravel، فإن التوثيق التالي يوضّح كيف يتيح لك السياق مشاركة المعلومات عبر الحدّ الفاصل بين طلب HTTP والـ job في الـ queue، وحتى كيفية إضافة [بيانات سياق مخفية](#hidden-context) لا تُكتب مع إدخالات السجل.

<a name="capturing-context"></a>
## التقاط السياق

يمكنك تخزين المعلومات في السياق الحالي باستخدام الدالة `add` في الـ facade `Context`:

```php
use Illuminate\Support\Facades\Context;

Context::add('key', 'value');
```

ولإضافة عدة عناصر دفعة واحدة، يمكنك تمرير مصفوفة ترابطية (associative array) إلى الدالة `add`:

```php
Context::add([
    'first_key' => 'value',
    'second_key' => 'value',
]);
```

تتجاوز (override) الدالة `add` أي قيمة موجودة تحمل المفتاح نفسه. وإذا أردت إضافة المعلومات إلى السياق فقط عندما لا يكون المفتاح موجودًا، يمكنك استخدام الدالة `addIf`:

```php
Context::add('key', 'first');

Context::get('key');
// "first"

Context::addIf('key', 'second');

Context::get('key');
// "first"
```

يوفّر السياق أيضًا دالتين مريحتين لزيادة قيمة مفتاح معيّن أو إنقاصها. تقبل كلتا الدالتين وسيطًا (argument) واحدًا على الأقل: المفتاح المراد تتبّعه. ويمكن تمرير وسيط ثانٍ لتحديد المقدار الذي تُزاد به القيمة أو تُنقص:

```php
Context::increment('records_added');
Context::increment('records_added', 5);

Context::decrement('records_added');
Context::decrement('records_added', 5);
```

<a name="conditional-context"></a>
#### السياق الشرطي

يمكن استخدام الدالة `when` لإضافة بيانات إلى السياق بناءً على شرط معيّن. يُستدعى الـ closure الأول الممرَّر إلى الدالة `when` إذا كانت نتيجة الشرط `true`، بينما يُستدعى الـ closure الثاني إذا كانت نتيجته `false`:

```php
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Context;

Context::when(
    Auth::user()->isAdmin(),
    fn ($context) => $context->add('permissions', Auth::user()->permissions),
    fn ($context) => $context->add('permissions', []),
);
```

<a name="scoped-context"></a>
#### السياق ضمن scope

توفّر الدالة `scope` طريقة لتعديل السياق مؤقتًا أثناء تنفيذ callback معيّن، ثم إعادة السياق إلى حالته الأصلية عند انتهاء تنفيذه. وبالإضافة إلى ذلك، يمكنك تمرير بيانات إضافية تُدمج في السياق، بوصفها وسيطًا (argument) ثانيًا وثالثًا، أثناء تنفيذ الـ closure.

```php
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Facades\Log;

Context::add('trace_id', 'abc-999');
Context::addHidden('user_id', 123);

Context::scope(
    function () {
        Context::add('action', 'adding_friend');

        $userId = Context::getHidden('user_id');

        Log::debug("Adding user [{$userId}] to friends list.");
        // Adding user [987] to friends list.  {"trace_id":"abc-999","user_name":"taylor_otwell","action":"adding_friend"}
    },
    data: ['user_name' => 'taylor_otwell'],
    hidden: ['user_id' => 987],
);

Context::all();
// [
//     'trace_id' => 'abc-999',
// ]

Context::allHidden();
// [
//     'user_id' => 123,
// ]
```

> [!WARNING]
> إذا عُدِّل كائن (object) موجود في السياق داخل الـ scoped closure، فسينعكس هذا التعديل خارج الـ scope أيضًا.

<a name="stacks"></a>
### الـ stacks

يتيح السياق إنشاء «stacks»، وهي قوائم من البيانات مخزّنة بترتيب إضافتها. ويمكنك إضافة معلومات إلى stack باستدعاء الدالة `push`:

```php
use Illuminate\Support\Facades\Context;

Context::push('breadcrumbs', 'first_value');

Context::push('breadcrumbs', 'second_value', 'third_value');

Context::get('breadcrumbs');
// [
//     'first_value',
//     'second_value',
//     'third_value',
// ]
```

يمكن أن تكون الـ stacks مفيدة لالتقاط معلومات تاريخية عن الطلب (request)، مثل الأحداث (event) التي تقع في أنحاء تطبيقك. فعلى سبيل المثال، يمكنك إنشاء listener للأحداث يضيف إلى stack في كل مرة يُنفَّذ فيها query، فيلتقط شيفرة SQL الخاصة بالـ query ومدته كزوج مرتّب (tuple):

```php
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Facades\DB;

// In AppServiceProvider.php...
DB::listen(function ($event) {
    Context::push('queries', [$event->time, $event->sql]);
});
```

يمكنك معرفة ما إذا كانت قيمة موجودة في stack باستخدام الدالتين `stackContains` و`hiddenStackContains`:

```php
if (Context::stackContains('breadcrumbs', 'first_value')) {
    //
}

if (Context::hiddenStackContains('secrets', 'first_value')) {
    //
}
```

كما تقبل الدالتان `stackContains` و`hiddenStackContains` closure وسيطًا (argument) ثانيًا، مما يمنحك تحكمًا أكبر في عملية مقارنة القيم:

```php
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Str;

return Context::stackContains('breadcrumbs', function ($value) {
    return Str::startsWith($value, 'query_');
});
```

<a name="retrieving-context"></a>
## استرجاع السياق

يمكنك استرجاع المعلومات من السياق باستخدام الدالة `get` في الـ facade `Context`:

```php
use Illuminate\Support\Facades\Context;

$value = Context::get('key');
```

ويمكن استخدام الدالتين `only` و`except` لاسترجاع جزء من المعلومات الموجودة في السياق:

```php
$data = Context::only(['first_key', 'second_key']);

$data = Context::except(['first_key']);
```

ويمكن استخدام الدالة `pull` لاسترجاع معلومة من السياق وإزالتها منه فورًا:

```php
$value = Context::pull('key');
```

وإذا كانت بيانات السياق مخزّنة في [الـ stack](#stacks)، يمكنك سحب العناصر من الـ stack باستخدام الدالة `pop`:

```php
Context::push('breadcrumbs', 'first_value', 'second_value');

Context::pop('breadcrumbs');
// second_value

Context::get('breadcrumbs');
// ['first_value']
```

ويمكن استخدام الدالتين `remember` و`rememberHidden` لاسترجاع معلومة من السياق، مع ضبط قيمة السياق على القيمة التي يُرجعها الـ closure المعطى إذا لم تكن المعلومة المطلوبة موجودة:

```php
$permissions = Context::remember(
    'user-permissions',
    fn () => $user->permissions,
);
```

وإذا أردت استرجاع جميع المعلومات المخزّنة في السياق، يمكنك استدعاء الدالة `all`:

```php
$data = Context::all();
```

<a name="determining-item-existence"></a>
### التحقق من وجود عنصر

يمكنك استخدام الدالتين `has` و`missing` لمعرفة ما إذا كان السياق يحتوي على أي قيمة مخزّنة للمفتاح المعطى:

```php
use Illuminate\Support\Facades\Context;

if (Context::has('key')) {
    // ...
}

if (Context::missing('key')) {
    // ...
}
```

تُرجع الدالة `has` القيمة `true` مهما كانت القيمة المخزّنة. فعلى سبيل المثال، يُعدّ المفتاح الذي قيمته `null` موجودًا:

```php
Context::add('key', null);

Context::has('key');
// true
```

<a name="removing-context"></a>
## إزالة السياق

يمكن استخدام الدالة `forget` لإزالة مفتاح وقيمته من السياق الحالي:

```php
use Illuminate\Support\Facades\Context;

Context::add(['first_key' => 1, 'second_key' => 2]);

Context::forget('first_key');

Context::all();

// ['second_key' => 2]
```

ويمكنك إزالة عدة مفاتيح دفعة واحدة بتمرير مصفوفة (array) إلى الدالة `forget`:

```php
Context::forget(['first_key', 'second_key']);
```

<a name="hidden-context"></a>
## السياق المخفي

يتيح السياق تخزين بيانات «مخفية». لا تُلحَق هذه المعلومات المخفية بالسجلات، ولا يمكن الوصول إليها عبر دوال الصنف (method) المخصصة لاسترجاع البيانات والموثّقة أعلاه. ويوفّر السياق مجموعة مختلفة من الدوال للتعامل مع معلومات السياق المخفية:

```php
use Illuminate\Support\Facades\Context;

Context::addHidden('key', 'value');

Context::getHidden('key');
// 'value'

Context::get('key');
// null
```

وتحاكي الدوال «المخفية» وظائف الدوال غير المخفية الموثّقة أعلاه:

```php
Context::addHidden(/* ... */);
Context::addHiddenIf(/* ... */);
Context::pushHidden(/* ... */);
Context::getHidden(/* ... */);
Context::pullHidden(/* ... */);
Context::popHidden(/* ... */);
Context::onlyHidden(/* ... */);
Context::exceptHidden(/* ... */);
Context::allHidden(/* ... */);
Context::hasHidden(/* ... */);
Context::missingHidden(/* ... */);
Context::forgetHidden(/* ... */);
```

<a name="events"></a>
## الأحداث

يعمل السياق dispatch لحدثين (event) يتيحان لك التدخّل في عمليتي الـ hydration والـ dehydration للسياق.

ولتوضيح كيفية استخدام هذين الحدثين، تخيّل أنك تضبط في أحد الـ middleware في تطبيقك قيمة الإعداد `app.locale` بناءً على الـ header `Accept-Language` في طلب (request) HTTP الوارد. تتيح لك أحداث السياق التقاط هذه القيمة أثناء الطلب واستعادتها في الـ queue، مما يضمن أن تحمل الإشعارات المرسَلة عبر الـ queue القيمة الصحيحة لـ`app.locale`. يمكننا استخدام أحداث السياق والبيانات [المخفية](#hidden-context) لتحقيق ذلك، وهو ما سيوضّحه التوثيق التالي.

<a name="dehydrating"></a>
### Dehydrating

كلما عُمل dispatch لـ job إلى الـ queue، يُعمل dehydrate للبيانات الموجودة في السياق وتُلتقط إلى جانب الـ payload الخاص بالـ job. تتيح لك الدالة `Context::dehydrating` تسجيل closure يُستدعى أثناء عملية الـ dehydration. ويمكنك داخل هذا الـ closure إجراء تغييرات على البيانات التي ستُشارك مع الـ job في الـ queue.

عادةً، ينبغي لك تسجيل الـ callbacks `dehydrating` داخل الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Log\Context\Repository;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Context;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Context::dehydrating(function (Repository $context) {
        $context->addHidden('locale', Config::get('app.locale'));
    });
}
```

> [!NOTE]
> يجب ألا تستخدم الـ facade `Context` داخل الـ callback `dehydrating`، لأن ذلك سيغيّر سياق العملية الحالية. احرص على إجراء التغييرات فقط على المستودع (repository) الممرَّر إلى الـ callback.

<a name="hydrated"></a>
### Hydrated

كلما بدأ job في الـ queue بالتنفيذ، يُعمل hydrate للسياق الحالي بأي سياق شُورك مع الـ job. تتيح لك الدالة `Context::hydrated` تسجيل closure يُستدعى أثناء عملية الـ hydration.

عادةً، ينبغي لك تسجيل الـ callbacks `hydrated` داخل الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Log\Context\Repository;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Context;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Context::hydrated(function (Repository $context) {
        if ($context->hasHidden('locale')) {
            Config::set('app.locale', $context->getHidden('locale'));
        }
    });
}
```

> [!NOTE]
> يجب ألا تستخدم الـ facade `Context` داخل الـ callback `hydrated`، بل احرص على إجراء التغييرات فقط على المستودع الممرَّر إلى الـ callback.
