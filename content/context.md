# السياق (Context)

- [مقدمة](#introduction)
    - [كيف يعمل](#how-it-works)
- [التقاط السياق](#capturing-context)
    - [المكدّسات (Stacks)](#stacks)
- [استرجاع السياق](#retrieving-context)
    - [التحقق من وجود عنصر](#determining-item-existence)
- [إزالة السياق](#removing-context)
- [السياق المخفي](#hidden-context)
- [الأحداث](#events)
    - [التفريغ (Dehydrating)](#dehydrating)
    - [إعادة الملء (Hydrated)](#hydrated)

<a name="introduction"></a>
## مقدمة

تتيح لك إمكانات «السياق» (context) في Laravel التقاط المعلومات واسترجاعها ومشاركتها عبر الطلبات والمهام والأوامر التي تُنفَّذ داخل تطبيقك. كما تُضمَّن هذه المعلومات الملتقطة في السجلات التي يكتبها تطبيقك، مما يمنحك فهمًا أعمق لتاريخ تنفيذ الشيفرة المحيطة الذي سبق كتابة إدخال السجل، ويتيح لك تتبّع مسارات التنفيذ عبر نظام موزّع.

<a name="how-it-works"></a>
### كيف يعمل

أفضل طريقة لفهم إمكانات السياق في Laravel هي رؤيتها عمليًا باستخدام ميزات التسجيل (logging) المدمجة. للبدء، يمكنك [إضافة معلومات إلى السياق](#capturing-context) باستخدام الواجهة الساكنة (facade) `Context`. في هذا المثال، سنستخدم [برمجية وسيطة (middleware)](/docs/{{version}}/middleware) لإضافة رابط URL الخاص بالطلب ومعرّف تتبّع فريد إلى السياق مع كل طلب وارد:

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

تُلحَق المعلومات المضافة إلى السياق تلقائيًا بوصفها بيانات وصفية بأي [إدخالات سجل](/docs/{{version}}/logging) تُكتب أثناء الطلب. ويتيح إلحاق السياق بوصفه بيانات وصفية التمييز بين المعلومات الممرَّرة إلى كل إدخال سجل على حدة والمعلومات المشتركة عبر `Context`. فعلى سبيل المثال، لنفترض أننا كتبنا إدخال السجل التالي:

```php
Log::info('User authenticated.', ['auth_id' => Auth::id()]);
```

سيحتوي السجل المكتوب على `auth_id` الممرَّر إلى إدخال السجل، لكنه سيحتوي أيضًا على `url` و`trace_id` من السياق بوصفهما بيانات وصفية:

```text
User authenticated. {"auth_id":27} {"url":"https://example.com/login","trace_id":"e04e1a11-e75c-4db3-b5b5-cfef4ef56697"}
```

كما تُتاح المعلومات المضافة إلى السياق للمهام المرسَلة إلى قائمة الانتظار (queue). فعلى سبيل المثال، لنفترض أننا أرسلنا المهمة `ProcessPodcast` إلى قائمة الانتظار بعد إضافة بعض المعلومات إلى السياق:

```php
// In our middleware...
Context::add('url', $request->url());
Context::add('trace_id', Str::uuid()->toString());

// In our controller...
ProcessPodcast::dispatch($podcast);
```

عند إرسال المهمة، تُلتقط أي معلومات مخزّنة حاليًا في السياق وتُشارك مع المهمة. ثم يُعاد ملء (hydrate) السياق الحالي بهذه المعلومات الملتقطة أثناء تنفيذ المهمة. فإذا كان تابع `handle` في مهمتنا يكتب في السجل:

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

فسيحتوي إدخال السجل الناتج على المعلومات التي أُضيفت إلى السياق أثناء الطلب الذي أرسل المهمة في الأصل:

```text
Processing podcast. {"podcast_id":95} {"url":"https://example.com/login","trace_id":"e04e1a11-e75c-4db3-b5b5-cfef4ef56697"}
```

ورغم أننا ركّزنا على ميزات التسجيل المدمجة المرتبطة بالسياق في Laravel، فإن التوثيق التالي يوضّح كيف يتيح لك السياق مشاركة المعلومات عبر الحدّ الفاصل بين طلب HTTP والمهمة في قائمة الانتظار، وحتى كيفية إضافة [بيانات سياق مخفية](#hidden-context) لا تُكتب مع إدخالات السجل.

<a name="capturing-context"></a>
## التقاط السياق

يمكنك تخزين المعلومات في السياق الحالي باستخدام التابع `add` في الواجهة الساكنة `Context`:

```php
use Illuminate\Support\Facades\Context;

Context::add('key', 'value');
```

ولإضافة عدة عناصر دفعة واحدة، يمكنك تمرير مصفوفة ترابطية إلى التابع `add`:

```php
Context::add([
    'first_key' => 'value',
    'second_key' => 'value',
]);
```

يتجاوز التابع `add` أي قيمة موجودة تحمل المفتاح نفسه. وإذا أردت إضافة المعلومات إلى السياق فقط عندما لا يكون المفتاح موجودًا، يمكنك استخدام التابع `addIf`:

```php
Context::add('key', 'first');

Context::get('key');
// "first"

Context::addIf('key', 'second');

Context::get('key');
// "first"
```

يوفّر السياق أيضًا توابع مريحة لزيادة قيمة مفتاح معيّن أو إنقاصها. يقبل كلا التابعين وسيطًا واحدًا على الأقل: المفتاح المراد تتبّعه. ويمكن تمرير وسيط ثانٍ لتحديد المقدار الذي تُزاد به القيمة أو تُنقص:

```php
Context::increment('records_added');
Context::increment('records_added', 5);

Context::decrement('records_added');
Context::decrement('records_added', 5);
```

<a name="conditional-context"></a>
#### السياق الشرطي

يمكن استخدام التابع `when` لإضافة بيانات إلى السياق بناءً على شرط معيّن. تُستدعى الدالة المغلقة (closure) الأولى الممرَّرة إلى التابع `when` إذا كانت نتيجة الشرط `true`، بينما تُستدعى الدالة المغلقة الثانية إذا كانت نتيجته `false`:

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
#### السياق المحصور النطاق

يوفّر التابع `scope` طريقة لتعديل السياق مؤقتًا أثناء تنفيذ دالة رد نداء (callback) معيّنة، ثم إعادة السياق إلى حالته الأصلية عند انتهاء تنفيذها. وبالإضافة إلى ذلك، يمكنك تمرير بيانات إضافية تُدمج في السياق (وسيطًا ثانيًا ووسيطًا ثالثًا) أثناء تنفيذ الدالة المغلقة.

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
> إذا عُدِّل كائن موجود في السياق داخل الدالة المغلقة المحصورة النطاق، فسينعكس هذا التعديل خارج النطاق أيضًا.

<a name="stacks"></a>
### المكدّسات (Stacks)

يتيح السياق إنشاء «مكدّسات» (stacks)، وهي قوائم من البيانات مخزّنة بترتيب إضافتها. ويمكنك إضافة معلومات إلى مكدّس باستدعاء التابع `push`:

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

يمكن أن تكون المكدّسات مفيدة لالتقاط معلومات تاريخية عن الطلب، مثل الأحداث التي تقع في أنحاء تطبيقك. فعلى سبيل المثال، يمكنك إنشاء مستمع حدث (event listener) يضيف إلى مكدّس في كل مرة يُنفَّذ فيها استعلام، فيلتقط شيفرة SQL الخاصة بالاستعلام ومدته كزوج مرتّب (tuple):

```php
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Facades\DB;

// In AppServiceProvider.php...
DB::listen(function ($event) {
    Context::push('queries', [$event->time, $event->sql]);
});
```

يمكنك معرفة ما إذا كانت قيمة موجودة في مكدّس باستخدام التابعين `stackContains` و`hiddenStackContains`:

```php
if (Context::stackContains('breadcrumbs', 'first_value')) {
    //
}

if (Context::hiddenStackContains('secrets', 'first_value')) {
    //
}
```

كما يقبل التابعان `stackContains` و`hiddenStackContains` دالة مغلقة وسيطًا ثانيًا، مما يمنحك تحكمًا أكبر في عملية مقارنة القيم:

```php
use Illuminate\Support\Facades\Context;
use Illuminate\Support\Str;

return Context::stackContains('breadcrumbs', function ($value) {
    return Str::startsWith($value, 'query_');
});
```

<a name="retrieving-context"></a>
## استرجاع السياق

يمكنك استرجاع المعلومات من السياق باستخدام التابع `get` في الواجهة الساكنة `Context`:

```php
use Illuminate\Support\Facades\Context;

$value = Context::get('key');
```

ويمكن استخدام التابعين `only` و`except` لاسترجاع جزء من المعلومات الموجودة في السياق:

```php
$data = Context::only(['first_key', 'second_key']);

$data = Context::except(['first_key']);
```

ويمكن استخدام التابع `pull` لاسترجاع معلومة من السياق وإزالتها منه فورًا:

```php
$value = Context::pull('key');
```

وإذا كانت بيانات السياق مخزّنة في [مكدّس](#stacks)، يمكنك سحب العناصر من المكدّس باستخدام التابع `pop`:

```php
Context::push('breadcrumbs', 'first_value', 'second_value');

Context::pop('breadcrumbs');
// second_value

Context::get('breadcrumbs');
// ['first_value']
```

ويمكن استخدام التابعين `remember` و`rememberHidden` لاسترجاع معلومة من السياق، مع ضبط قيمة السياق على القيمة التي تُرجعها الدالة المغلقة المعطاة إذا لم تكن المعلومة المطلوبة موجودة:

```php
$permissions = Context::remember(
    'user-permissions',
    fn () => $user->permissions,
);
```

وإذا أردت استرجاع جميع المعلومات المخزّنة في السياق، يمكنك استدعاء التابع `all`:

```php
$data = Context::all();
```

<a name="determining-item-existence"></a>
### التحقق من وجود عنصر

يمكنك استخدام التابعين `has` و`missing` لمعرفة ما إذا كان السياق يحتوي على أي قيمة مخزّنة للمفتاح المعطى:

```php
use Illuminate\Support\Facades\Context;

if (Context::has('key')) {
    // ...
}

if (Context::missing('key')) {
    // ...
}
```

يُرجع التابع `has` القيمة `true` مهما كانت القيمة المخزّنة. فعلى سبيل المثال، يُعدّ المفتاح الذي قيمته `null` موجودًا:

```php
Context::add('key', null);

Context::has('key');
// true
```

<a name="removing-context"></a>
## إزالة السياق

يمكن استخدام التابع `forget` لإزالة مفتاح وقيمته من السياق الحالي:

```php
use Illuminate\Support\Facades\Context;

Context::add(['first_key' => 1, 'second_key' => 2]);

Context::forget('first_key');

Context::all();

// ['second_key' => 2]
```

ويمكنك إزالة عدة مفاتيح دفعة واحدة بتمرير مصفوفة إلى التابع `forget`:

```php
Context::forget(['first_key', 'second_key']);
```

<a name="hidden-context"></a>
## السياق المخفي

يتيح السياق تخزين بيانات «مخفية». لا تُلحَق هذه المعلومات المخفية بالسجلات، ولا يمكن الوصول إليها عبر توابع استرجاع البيانات الموثّقة أعلاه. ويوفّر السياق مجموعة مختلفة من التوابع للتعامل مع معلومات السياق المخفية:

```php
use Illuminate\Support\Facades\Context;

Context::addHidden('key', 'value');

Context::getHidden('key');
// 'value'

Context::get('key');
// null
```

وتحاكي التوابع «المخفية» وظائف التوابع غير المخفية الموثّقة أعلاه:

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

يُطلق السياق حدثين يتيحان لك التدخّل في عمليتي إعادة ملء السياق (hydration) وتفريغه (dehydration).

ولتوضيح كيفية استخدام هذين الحدثين، تخيّل أنك تضبط في برمجية وسيطة في تطبيقك قيمة الإعداد `app.locale` بناءً على ترويسة `Accept-Language` في طلب HTTP الوارد. تتيح لك أحداث السياق التقاط هذه القيمة أثناء الطلب واستعادتها في قائمة الانتظار، مما يضمن أن تحمل الإشعارات المرسَلة عبر قائمة الانتظار القيمة الصحيحة لـ`app.locale`. يمكننا استخدام أحداث السياق والبيانات [المخفية](#hidden-context) لتحقيق ذلك، وهو ما سيوضّحه التوثيق التالي.

<a name="dehydrating"></a>
### التفريغ (Dehydrating)

كلما أُرسلت مهمة إلى قائمة الانتظار، تُفرَّغ (dehydrate) البيانات الموجودة في السياق وتُلتقط إلى جانب حمولة (payload) المهمة. يتيح لك التابع `Context::dehydrating` تسجيل دالة مغلقة تُستدعى أثناء عملية التفريغ. ويمكنك داخل هذه الدالة إجراء تغييرات على البيانات التي ستُشارك مع المهمة في قائمة الانتظار.

عادةً، ينبغي لك تسجيل دوال رد النداء `dehydrating` داخل التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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
> يجب ألا تستخدم الواجهة الساكنة `Context` داخل دالة رد النداء `dehydrating`، لأن ذلك سيغيّر سياق العملية الحالية. احرص على إجراء التغييرات فقط على المستودع (repository) الممرَّر إلى دالة رد النداء.

<a name="hydrated"></a>
### إعادة الملء (Hydrated)

كلما بدأت مهمة في قائمة الانتظار بالتنفيذ، يُعاد ملء (hydrate) السياق الحالي بأي سياق شُورك مع المهمة. يتيح لك التابع `Context::hydrated` تسجيل دالة مغلقة تُستدعى أثناء عملية إعادة الملء.

عادةً، ينبغي لك تسجيل دوال رد النداء `hydrated` داخل التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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
> يجب ألا تستخدم الواجهة الساكنة `Context` داخل دالة رد النداء `hydrated`، بل احرص على إجراء التغييرات فقط على المستودع الممرَّر إلى دالة رد النداء.
