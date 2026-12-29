# قوالب Blade

- [مقدمة](#introduction)
    - [تعزيز Blade باستخدام Livewire](#supercharging-blade-with-livewire)
- [عرض البيانات](#displaying-data)
    - [ترميز كيانات HTML](#html-entity-encoding)
    - [Blade وأطر عمل JavaScript](#blade-and-javascript-frameworks)
- [توجيهات Blade](#blade-directives)
    - [عبارات if](#if-statements)
    - [عبارات switch](#switch-statements)
    - [الحلقات التكرارية](#loops)
    - [متغير الحلقة](#the-loop-variable)
    - [الأصناف والأنماط الشرطية](#conditional-classes)
    - [سمات إضافية](#additional-attributes)
    - [تضمين العروض الفرعية](#including-subviews)
    - [التوجيه `@once`](#the-once-directive)
    - [شيفرة PHP الخام](#raw-php)
    - [الخطوط](#fonts)
    - [التعليقات](#comments)
- [المكوّنات](#components)
    - [تصيير المكوّنات](#rendering-components)
    - [مكوّنات الفهرس](#index-components)
    - [تمرير البيانات إلى المكوّنات](#passing-data-to-components)
    - [سمات المكوّن](#component-attributes)
    - [الكلمات المحجوزة](#reserved-keywords)
    - [الفتحات](#slots)
    - [عروض المكوّنات المضمَّنة](#inline-component-views)
    - [المكوّنات الديناميكية](#dynamic-components)
    - [تسجيل المكوّنات يدويًا](#manually-registering-components)
- [المكوّنات المجهولة](#anonymous-components)
    - [مكوّنات الفهرس المجهولة](#anonymous-index-components)
    - [خصائص / سمات البيانات](#data-properties-attributes)
    - [الوصول إلى بيانات المكوّن الأب](#accessing-parent-data)
    - [مسارات المكوّنات المجهولة](#anonymous-component-paths)
- [بناء التخطيطات](#building-layouts)
    - [التخطيطات باستخدام المكوّنات](#layouts-using-components)
    - [التخطيطات باستخدام وراثة القوالب](#layouts-using-template-inheritance)
- [النماذج](#forms)
    - [حقل CSRF](#csrf-field)
    - [حقل فعل HTTP](#method-field)
    - [أخطاء التحقق من الصحة](#validation-errors)
- [المكدّسات](#stacks)
- [حقن الخدمات](#service-injection)
- [تصيير قوالب Blade المضمَّنة](#rendering-inline-blade-templates)
- [تصيير مقاطع Blade](#rendering-blade-fragments)
- [توسيع Blade](#extending-blade)
    - [معالجات الطباعة المخصصة](#custom-echo-handlers)
    - [عبارات if المخصصة](#custom-if-statements)

<a name="introduction"></a>
## مقدمة

Blade هو محرك قوالب بسيط وقوي في الوقت نفسه، ويأتي مضمَّنًا مع Laravel. وعلى خلاف بعض محركات القوالب في PHP، لا يمنعك Blade من استخدام شيفرة PHP العادية في قوالبك. بل إن جميع قوالب Blade تُصرَّف (compile) إلى شيفرة PHP عادية وتُخزَّن مؤقتًا حتى تُعدَّل، مما يعني أن Blade لا يضيف عمليًا أي عبء على تطبيقك. تستخدم ملفات قوالب Blade الامتداد `.blade.php`، وتُخزَّن عادةً في المجلد `resources/views`.

يمكن إرجاع عروض Blade (views) من المسارات (routes) أو المتحكّمات (controllers) باستخدام الدالة المساعدة العامة `view`. وبالطبع، كما ذُكر في توثيق [العروض](/docs/{{version}}/views)، يمكن تمرير البيانات إلى عرض Blade باستخدام الوسيط الثاني للدالة المساعدة `view`:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'Finn']);
});
```

<a name="supercharging-blade-with-livewire"></a>
### تعزيز Blade باستخدام Livewire

هل تريد الارتقاء بقوالب Blade إلى مستوى أعلى وبناء واجهات ديناميكية بسهولة؟ اطّلع على [Laravel Livewire](https://livewire.laravel.com). يتيح لك Livewire كتابة مكوّنات Blade مدعومة بوظائف ديناميكية لا تتوفر عادةً إلا عبر أطر الواجهة الأمامية مثل React وSvelte وVue، مما يوفّر أسلوبًا ممتازًا لبناء واجهات أمامية حديثة وتفاعلية دون تعقيدات كثير من أطر JavaScript أو التصيير على جهة العميل أو خطوات البناء.

<a name="displaying-data"></a>
## عرض البيانات

يمكنك عرض البيانات الممرَّرة إلى عروض Blade بوضع المتغير بين قوسين معقوفين مزدوجين (curly braces). فمثلًا، بافتراض وجود المسار التالي:

```php
Route::get('/', function () {
    return view('welcome', ['name' => 'Samantha']);
});
```

يمكنك عرض محتوى المتغير `name` هكذا:

```blade
Hello, {{ $name }}.
```

> [!NOTE]
> تُمرَّر عبارات الطباعة `{{ }}` في Blade تلقائيًا عبر الدالة `htmlspecialchars` في PHP لمنع هجمات XSS.

لست مقيّدًا بعرض محتوى المتغيرات الممرَّرة إلى العرض فقط. يمكنك أيضًا طباعة نتائج أي دالة PHP. بل يمكنك وضع أي شيفرة PHP تريدها داخل عبارة الطباعة في Blade:

```blade
The current UNIX timestamp is {{ time() }}.
```

<a name="html-entity-encoding"></a>
### ترميز كيانات HTML

افتراضيًا، يرمّز Blade (ودالة Laravel المسماة `e`) كيانات HTML ترميزًا مزدوجًا. وإذا أردت تعطيل الترميز المزدوج، فاستدعِ التابع `Blade::withoutDoubleEncoding` من التابع `boot` في `AppServiceProvider`:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Blade::withoutDoubleEncoding();
    }
}
```

<a name="displaying-unescaped-data"></a>
#### عرض البيانات دون تهريب

افتراضيًا، تُمرَّر عبارات `{{ }}` في Blade تلقائيًا عبر الدالة `htmlspecialchars` في PHP لمنع هجمات XSS. وإذا لم ترغب في تهريب المحارف (escape) في بياناتك، فيمكنك استخدام الصياغة التالية:

```blade
Hello, {!! $name !!}.
```

بدلًا من ذلك، يمكنك تغليف سلسلة نصية بنسخة من `Illuminate\Support\HtmlString`. لن يهرّب Blade المحارف في هذه النسخ، حتى عند عرضها باستخدام العبارة `{{ }}`:

```php
use Illuminate\Support\HtmlString;

$name = new HtmlString('<strong>Taylor</strong>');
```

```blade
Hello, {{ $name }}.
```

> [!WARNING]
> كن شديد الحذر عند طباعة محتوى يقدّمه مستخدمو تطبيقك. ينبغي عادةً استخدام صياغة القوسين المعقوفين المزدوجين المهرِّبة لمنع هجمات XSS عند عرض البيانات التي يقدّمها المستخدم.

<a name="blade-and-javascript-frameworks"></a>
### Blade وأطر عمل JavaScript

بما أن كثيرًا من أطر عمل JavaScript تستخدم أيضًا الأقواس المعقوفة للدلالة على أن تعبيرًا معيّنًا يجب عرضه في المتصفح، يمكنك استخدام الرمز `@` لإبلاغ محرك تصيير Blade بأن التعبير يجب أن يبقى كما هو. على سبيل المثال:

```blade
<h1>Laravel</h1>

Hello, @{{ name }}.
```

في هذا المثال، سيزيل Blade الرمز `@`، لكن محرك Blade سيترك التعبير `{{ name }}` كما هو، مما يتيح لإطار عمل JavaScript تصييره.

يمكن أيضًا استخدام الرمز `@` لتهريب توجيهات Blade (directives):

```blade
{{-- Blade template --}}
@@if()

<!-- HTML output -->
@if()
```

<a name="rendering-json"></a>
#### تصيير JSON

قد تمرّر أحيانًا مصفوفة إلى عرضك بقصد تصييرها بصيغة JSON لتهيئة متغير JavaScript. على سبيل المثال:

```blade
<script>
    var app = <?php echo json_encode($array); ?>;
</script>
```

لكن بدلًا من استدعاء `json_encode` يدويًا، يمكنك استخدام التابع `Illuminate\Support\Js::from`. يقبل التابع `from` الوسائط نفسها التي تقبلها الدالة `json_encode` في PHP، لكنه يضمن أن تكون صيغة JSON الناتجة مهرَّبة بشكل صحيح لتُضمَّن داخل علامات اقتباس HTML. وسيُرجع التابع `from` سلسلة نصية على شكل عبارة JavaScript من النوع `JSON.parse` تحوّل الكائن أو المصفوفة المعطاة إلى كائن JavaScript صالح:

```blade
<script>
    var app = {{ Illuminate\Support\Js::from($array) }};
</script>
```

تتضمن أحدث إصدارات الهيكل الأساسي لتطبيق Laravel واجهة ساكنة (facade) باسم `Js`، توفّر وصولًا مريحًا إلى هذه الوظيفة داخل قوالب Blade:

```blade
<script>
    var app = {{ Js::from($array) }};
</script>
```

> [!WARNING]
> يجب ألا تستخدم التابع `Js::from` إلا لتصيير متغيرات موجودة بصيغة JSON. فقوالب Blade تعتمد على التعبيرات النمطية، وقد يؤدي تمرير تعبير معقّد إلى التوجيه إلى إخفاقات غير متوقعة.

<a name="the-at-verbatim-directive"></a>
#### التوجيه `@verbatim`

إذا كنت تعرض متغيرات JavaScript في جزء كبير من قالبك، فيمكنك تغليف شيفرة HTML بالتوجيه `@verbatim` حتى لا تضطر إلى وضع الرمز `@` قبل كل عبارة طباعة في Blade:

```blade
@verbatim
    <div class="container">
        Hello, {{ name }}.
    </div>
@endverbatim
```

<a name="blade-directives"></a>
## توجيهات Blade

إضافةً إلى وراثة القوالب وعرض البيانات، يوفّر Blade أيضًا اختصارات مريحة لبنى التحكم الشائعة في PHP، مثل العبارات الشرطية والحلقات التكرارية. تتيح هذه الاختصارات طريقة نظيفة ومختصرة جدًا للتعامل مع بنى التحكم في PHP، مع بقائها مألوفة لمن يعرف نظيراتها في PHP.

<a name="if-statements"></a>
### عبارات if

يمكنك إنشاء عبارات `if` باستخدام التوجيهات `@if` و`@elseif` و`@else` و`@endif`. تعمل هذه التوجيهات بالطريقة نفسها التي تعمل بها نظيراتها في PHP:

```blade
@if (count($records) === 1)
    I have one record!
@elseif (count($records) > 1)
    I have multiple records!
@else
    I don't have any records!
@endif
```

وللتسهيل، يوفّر Blade أيضًا التوجيه `@unless`:

```blade
@unless (Auth::check())
    You are not signed in.
@endunless
```

إضافةً إلى التوجيهات الشرطية التي ناقشناها، يمكن استخدام التوجيهين `@isset` و`@empty` كاختصارين مريحين لدالتيهما المقابلتين في PHP:

```blade
@isset($records)
    // $records is defined and is not null...
@endisset

@empty($records)
    // $records is "empty"...
@endempty
```

<a name="authentication-directives"></a>
#### توجيهات المصادقة

يمكن استخدام التوجيهين `@auth` و`@guest` للتحقق سريعًا مما إذا كان المستخدم الحالي [مصادَقًا عليه](/docs/{{version}}/authentication) أو زائرًا:

```blade
@auth
    // The user is authenticated...
@endauth

@guest
    // The user is not authenticated...
@endguest
```

عند الحاجة، يمكنك تحديد حارس المصادقة (guard) الذي يجب التحقق منه عند استخدام التوجيهين `@auth` و`@guest`:

```blade
@auth('admin')
    // The user is authenticated...
@endauth

@guest('admin')
    // The user is not authenticated...
@endguest
```

<a name="environment-directives"></a>
#### توجيهات البيئة

يمكنك التحقق مما إذا كان التطبيق يعمل في بيئة الإنتاج باستخدام التوجيه `@production`:

```blade
@production
    // Production specific content...
@endproduction
```

أو يمكنك معرفة ما إذا كان التطبيق يعمل في بيئة محددة باستخدام التوجيه `@env`:

```blade
@env('staging')
    // The application is running in "staging"...
@endenv

@env(['staging', 'production'])
    // The application is running in "staging" or "production"...
@endenv
```

<a name="section-directives"></a>
#### توجيهات الأقسام

يمكنك معرفة ما إذا كان لقسم في وراثة القوالب محتوى باستخدام التوجيه `@hasSection`:

```blade
@hasSection('navigation')
    <div class="pull-right">
        @yield('navigation')
    </div>

    <div class="clearfix"></div>
@endif
```

ويمكنك استخدام التوجيه `sectionMissing` لمعرفة ما إذا كان القسم بلا محتوى:

```blade
@sectionMissing('navigation')
    <div class="pull-right">
        @include('default-navigation')
    </div>
@endif
```

<a name="session-directives"></a>
#### توجيهات الجلسة

يمكن استخدام التوجيه `@session` لمعرفة ما إذا كانت هناك قيمة معيّنة في [الجلسة](/docs/{{version}}/session). إذا كانت قيمة الجلسة موجودة، فسيُقيَّم محتوى القالب الواقع بين التوجيهين `@session` و`@endsession`. وداخل محتوى التوجيه `@session`، يمكنك طباعة المتغير `$value` لعرض قيمة الجلسة:

```blade
@session('status')
    <div class="p-4 bg-green-100">
        {{ $value }}
    </div>
@endsession
```

<a name="context-directives"></a>
#### توجيهات السياق

يمكن استخدام التوجيه `@context` لمعرفة ما إذا كانت هناك قيمة معيّنة في [السياق](/docs/{{version}}/context). إذا كانت قيمة السياق موجودة، فسيُقيَّم محتوى القالب الواقع بين التوجيهين `@context` و`@endcontext`. وداخل محتوى التوجيه `@context`، يمكنك طباعة المتغير `$value` لعرض قيمة السياق:

```blade
@context('canonical')
    <link href="{{ $value }}" rel="canonical">
@endcontext
```

<a name="switch-statements"></a>
### عبارات switch

يمكن إنشاء عبارات switch باستخدام التوجيهات `@switch` و`@case` و`@break` و`@default` و`@endswitch`:

```blade
@switch($i)
    @case(1)
        First case...
        @break

    @case(2)
        Second case...
        @break

    @default
        Default case...
@endswitch
```

<a name="loops"></a>
### الحلقات التكرارية

إضافةً إلى العبارات الشرطية، يوفّر Blade توجيهات بسيطة للتعامل مع بنى الحلقات في PHP. ومرة أخرى، يعمل كل توجيه منها بالطريقة نفسها التي يعمل بها نظيره في PHP:

```blade
@for ($i = 0; $i < 10; $i++)
    The current value is {{ $i }}
@endfor

@foreach ($users as $user)
    <p>This is user {{ $user->id }}</p>
@endforeach

@forelse ($users as $user)
    <li>{{ $user->name }}</li>
@empty
    <p>No users</p>
@endforelse

@while (true)
    <p>I'm looping forever.</p>
@endwhile
```

> [!NOTE]
> أثناء التكرار عبر حلقة `foreach`، يمكنك استخدام [متغير الحلقة](#the-loop-variable) للحصول على معلومات مفيدة عن الحلقة، مثل ما إذا كنت في أول تكرار أو آخر تكرار في الحلقة.

عند استخدام الحلقات، يمكنك أيضًا تخطي التكرار الحالي أو إنهاء الحلقة باستخدام التوجيهين `@continue` و`@break`:

```blade
@foreach ($users as $user)
    @if ($user->type == 1)
        @continue
    @endif

    <li>{{ $user->name }}</li>

    @if ($user->number == 5)
        @break
    @endif
@endforeach
```

ويمكنك أيضًا تضمين شرط المتابعة أو الإنهاء في تعريف التوجيه نفسه:

```blade
@foreach ($users as $user)
    @continue($user->type == 1)

    <li>{{ $user->name }}</li>

    @break($user->number == 5)
@endforeach
```

<a name="the-loop-variable"></a>
### متغير الحلقة

أثناء التكرار عبر حلقة `foreach`، سيتوفر المتغير `$loop` داخل حلقتك. يتيح هذا المتغير الوصول إلى بعض المعلومات المفيدة، مثل فهرس التكرار الحالي وما إذا كان هذا أول تكرار أو آخر تكرار في الحلقة:

```blade
@foreach ($users as $user)
    @if ($loop->first)
        This is the first iteration.
    @endif

    @if ($loop->last)
        This is the last iteration.
    @endif

    <p>This is user {{ $user->id }}</p>
@endforeach
```

إذا كنت داخل حلقة متداخلة، فيمكنك الوصول إلى المتغير `$loop` الخاص بالحلقة الأم عبر الخاصية `parent`:

```blade
@foreach ($users as $user)
    @foreach ($user->posts as $post)
        @if ($loop->parent->first)
            This is the first iteration of the parent loop.
        @endif
    @endforeach
@endforeach
```

يحتوي المتغير `$loop` أيضًا على مجموعة متنوعة من الخصائص المفيدة الأخرى:

<div class="overflow-auto">

| الخاصية            | الوصف                                                  |
| ------------------ | ------------------------------------------------------ |
| `$loop->index`     | فهرس تكرار الحلقة الحالي (يبدأ من 0).                  |
| `$loop->iteration` | تكرار الحلقة الحالي (يبدأ من 1).                       |
| `$loop->remaining` | عدد التكرارات المتبقية في الحلقة.                      |
| `$loop->count`     | العدد الإجمالي للعناصر في المصفوفة التي يجري التكرار عليها. |
| `$loop->first`     | هل هذا أول تكرار في الحلقة.                            |
| `$loop->last`      | هل هذا آخر تكرار في الحلقة.                            |
| `$loop->even`      | هل هذا تكرار زوجي في الحلقة.                           |
| `$loop->odd`       | هل هذا تكرار فردي في الحلقة.                           |
| `$loop->depth`     | مستوى تداخل الحلقة الحالية.                            |
| `$loop->parent`    | عند وجودك في حلقة متداخلة، متغير الحلقة الأم.          |

</div>

<a name="conditional-classes"></a>
### الأصناف والأنماط الشرطية

يصرّف التوجيه `@class` سلسلة أصناف CSS بشكل شرطي. يقبل التوجيه مصفوفة من الأصناف، حيث يحتوي مفتاح المصفوفة على الصنف أو الأصناف التي تريد إضافتها، بينما تكون القيمة تعبيرًا منطقيًا. وإذا كان لعنصر المصفوفة مفتاح رقمي، فسيُضمَّن دائمًا في قائمة الأصناف المصيَّرة:

```blade
@php
    $isActive = false;
    $hasError = true;
@endphp

<span @class([
    'p-4',
    'font-bold' => $isActive,
    'text-gray-500' => ! $isActive,
    'bg-red' => $hasError,
])></span>

<span class="p-4 text-gray-500 bg-red"></span>
```

وبالمثل، يمكن استخدام التوجيه `@style` لإضافة أنماط CSS مضمَّنة (inline) إلى عنصر HTML بشكل شرطي:

```blade
@php
    $isActive = true;
@endphp

<span @style([
    'background-color: red',
    'font-weight: bold' => $isActive,
])></span>

<span style="background-color: red; font-weight: bold;"></span>
```

<a name="additional-attributes"></a>
### سمات إضافية

للتسهيل، يمكنك استخدام التوجيه `@checked` لتحديد ما إذا كان مربع اختيار HTML معيّن «محدَّدًا» (checked) بسهولة. سيطبع هذا التوجيه `checked` إذا كانت نتيجة الشرط المعطى `true`:

```blade
<input
    type="checkbox"
    name="active"
    value="active"
    @checked(old('active', $user->active))
/>
```

وبالمثل، يمكن استخدام التوجيه `@selected` للإشارة إلى أن خيارًا معيّنًا في قائمة الاختيار يجب أن يكون «مختارًا» (selected):

```blade
<select name="version">
    @foreach ($product->versions as $version)
        <option value="{{ $version }}" @selected(old('version') == $version)>
            {{ $version }}
        </option>
    @endforeach
</select>
```

بالإضافة إلى ذلك، يمكن استخدام التوجيه `@disabled` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «معطَّلًا» (disabled):

```blade
<button type="submit" @disabled($errors->isNotEmpty())>Submit</button>
```

علاوة على ذلك، يمكن استخدام التوجيه `@readonly` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «للقراءة فقط» (readonly):

```blade
<input
    type="email"
    name="email"
    value="email@laravel.com"
    @readonly($user->isNotAdmin())
/>
```

كذلك، يمكن استخدام التوجيه `@required` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «مطلوبًا» (required):

```blade
<input
    type="text"
    name="title"
    value="title"
    @required($user->isAdmin())
/>
```

<a name="including-subviews"></a>
### تضمين العروض الفرعية

> [!NOTE]
> مع أنك حرّ في استخدام التوجيه `@include`، فإن [مكوّنات](#components) Blade توفّر وظائف مشابهة وتقدّم عدة مزايا مقارنةً بالتوجيه `@include`، مثل ربط البيانات والسمات.

يتيح لك التوجيه `@include` في Blade تضمين عرض Blade من داخل عرض آخر. وجميع المتغيرات المتاحة في العرض الأب ستكون متاحة للعرض المضمَّن:

```blade
<div>
    @include('shared.errors')

    <form>
        <!-- Form Contents -->
    </form>
</div>
```

ومع أن العرض المضمَّن سيرث جميع البيانات المتاحة في العرض الأب، يمكنك أيضًا تمرير مصفوفة من البيانات الإضافية التي يجب إتاحتها للعرض المضمَّن:

```blade
@include('view.name', ['status' => 'complete'])
```

إذا حاولت استخدام `@include` لعرض غير موجود، فسيرمي Laravel خطأً. وإذا أردت تضمين عرض قد يكون موجودًا أو غير موجود، فعليك استخدام التوجيه `@includeIf`:

```blade
@includeIf('view.name', ['status' => 'complete'])
```

وإذا أردت استخدام `@include` لتضمين عرض عندما تكون نتيجة تعبير منطقي معيّن `true` أو `false`، فيمكنك استخدام التوجيهين `@includeWhen` و`@includeUnless`:

```blade
@includeWhen($boolean, 'view.name', ['status' => 'complete'])

@includeUnless($boolean, 'view.name', ['status' => 'complete'])
```

ولتضمين أول عرض موجود من مصفوفة معيّنة من العروض، يمكنك استخدام التوجيه `includeFirst`:

```blade
@includeFirst(['custom.admin', 'admin'], ['status' => 'complete'])
```

وإذا أردت تضمين عرض دون أن يرث أي متغيرات من العرض الأب، فيمكنك استخدام التوجيه `@includeIsolated`. لن يكون للعرض المضمَّن وصول إلا إلى المتغيرات التي تمرّرها صراحةً:

```blade
@includeIsolated('view.name', ['user' => $user])
```

> [!WARNING]
> يجب تجنّب استخدام الثابتين `__DIR__` و`__FILE__` في عروض Blade، لأنهما سيشيران إلى موقع العرض المصرَّف المخزَّن مؤقتًا.

<a name="rendering-views-for-collections"></a>
#### تصيير العروض للمجموعات

يمكنك الجمع بين الحلقات والتضمين في سطر واحد باستخدام التوجيه `@each` في Blade:

```blade
@each('view.name', $jobs, 'job')
```

الوسيط الأول للتوجيه `@each` هو العرض الذي سيُصيَّر لكل عنصر في المصفوفة أو المجموعة (collection). والوسيط الثاني هو المصفوفة أو المجموعة التي تريد التكرار عليها، أما الوسيط الثالث فهو اسم المتغير الذي سيُسنَد إلى التكرار الحالي داخل العرض. فمثلًا، إذا كنت تكرّر على مصفوفة من `jobs`، فعادةً ستريد الوصول إلى كل مهمة (job) بوصفها المتغير `job` داخل العرض. وسيكون مفتاح المصفوفة للتكرار الحالي متاحًا بوصفه المتغير `key` داخل العرض.

يمكنك أيضًا تمرير وسيط رابع إلى التوجيه `@each`. يحدد هذا الوسيط العرض الذي سيُصيَّر إذا كانت المصفوفة المعطاة فارغة.

```blade
@each('view.name', $jobs, 'job', 'view.empty')
```

> [!WARNING]
> لا ترث العروض المصيَّرة عبر `@each` المتغيرات من العرض الأب. وإذا كان العرض الابن يحتاج إلى هذه المتغيرات، فعليك استخدام التوجيهين `@foreach` و`@include` بدلًا منه.

<a name="the-once-directive"></a>
### التوجيه `@once`

يتيح لك التوجيه `@once` تعريف جزء من القالب لا يُقيَّم إلا مرة واحدة في كل دورة تصيير. قد يفيد ذلك في دفع قطعة JavaScript معيّنة إلى ترويسة الصفحة باستخدام [المكدّسات](#stacks) (stacks). فمثلًا، إذا كنت تصيّر [مكوّنًا](#components) معيّنًا داخل حلقة، فقد ترغب في دفع شيفرة JavaScript إلى الترويسة في أول مرة فقط يُصيَّر فيها المكوّن:

```blade
@once
    @push('scripts')
        <script>
            // Your custom JavaScript...
        </script>
    @endpush
@endonce
```

وبما أن التوجيه `@once` يُستخدم غالبًا مع التوجيه `@push` أو `@prepend`، فقد أُتيح التوجيهان `@pushOnce` و`@prependOnce` للتسهيل:

```blade
@pushOnce('scripts')
    <script>
        // Your custom JavaScript...
    </script>
@endPushOnce
```

وإذا كنت تدفع محتوى مكررًا من قالبَي Blade منفصلين، فعليك تمرير معرّف فريد وسيطًا ثانيًا إلى التوجيه `@pushOnce` لضمان تصيير المحتوى مرة واحدة فقط:

```blade
<!-- pie-chart.blade.php -->
@pushOnce('scripts', 'chart.js')
    <script src="/chart.js"></script>
@endPushOnce

<!-- line-chart.blade.php -->
@pushOnce('scripts', 'chart.js')
    <script src="/chart.js"></script>
@endPushOnce
```

<a name="raw-php"></a>
### شيفرة PHP الخام

في بعض الحالات، يفيد تضمين شيفرة PHP في عروضك. يمكنك استخدام التوجيه `@php` في Blade لتنفيذ كتلة من شيفرة PHP العادية داخل قالبك:

```blade
@php
    $counter = 1;
@endphp
```

أو، إذا كنت تحتاج إلى PHP فقط لاستيراد صنف، فيمكنك استخدام التوجيه `@use`:

```blade
@use('App\Models\Flight')
```

يمكن تمرير وسيط ثانٍ إلى التوجيه `@use` لإعطاء الصنف المستورد اسمًا مستعارًا:

```blade
@use('App\Models\Flight', 'FlightModel')
```

وإذا كانت لديك عدة أصناف ضمن مساحة الأسماء (namespace) نفسها، فيمكنك تجميع استيراد تلك الأصناف:

```blade
@use('App\Models\{Flight, Airport}')
```

يدعم التوجيه `@use` أيضًا استيراد دوال PHP وثوابتها بإضافة المعدِّل `function` أو `const` قبل مسار الاستيراد:

```blade
@use(function App\Helpers\format_currency)
@use(const App\Constants\MAX_ATTEMPTS)
```

وكما في استيراد الأصناف، تُدعم الأسماء المستعارة للدوال والثوابت أيضًا:

```blade
@use(function App\Helpers\format_currency, 'formatMoney')
@use(const App\Constants\MAX_ATTEMPTS, 'MAX_TRIES')
```

كما يُدعم الاستيراد المجمَّع مع المعدِّلين `function` و`const`، مما يتيح لك استيراد عدة رموز من مساحة الأسماء نفسها في توجيه واحد:

```blade
@use(function App\Helpers\{format_currency, format_date})
@use(const App\Constants\{MAX_ATTEMPTS, DEFAULT_TIMEOUT})
```

<a name="fonts"></a>
### الخطوط

عند استخدام [تحسين الخطوط في Vite مع Laravel](/docs/{{version}}/vite#working-with-fonts)، يمكنك استخدام التوجيه `@fonts` لتصيير روابط التحميل المسبق للخطوط المعدَّة وشيفرة CSS المضمَّنة للخطوط في تخطيط تطبيقك:

```blade
<!doctype html>
<head>
    {{-- ... --}}

    @fonts
    @vite('resources/js/app.js')
</head>
```

يصيّر التوجيه `@fonts` جميع عائلات الخطوط المعدَّة في ملف `vite.config.js`. وعادةً ما ينبغي وضع التوجيه في `<head>` ضمن التخطيط الجذري لتطبيقك، قبل أي محتوى يستخدم تلك الخطوط.

وإذا كانت الصفحة تحتاج إلى بعض الخطوط المعدَّة فقط، فيمكنك تمرير اسم مستعار واحد أو أكثر للخطوط إلى التوجيه:

```blade
{{-- Load a single font alias... --}}
@fonts('sans')

{{-- Load multiple font aliases... --}}
@fonts(['sans', 'mono'])
```

تُعدّ الأسماء المستعارة للخطوط باستخدام الخيار `alias` عند تعريف الخطوط في إعدادات Vite. يستدعي التوجيه `@fonts` التابع `fonts` الذي توفّره الواجهة الساكنة `Vite`، ويمكن أيضًا استدعاؤه مباشرةً:

```blade
{{ Vite::fonts(['sans', 'mono']) }}
```

<a name="comments"></a>
### التعليقات

يتيح لك Blade أيضًا تعريف تعليقات في عروضك. لكن على خلاف تعليقات HTML، لا تُضمَّن تعليقات Blade في شيفرة HTML التي يُرجعها تطبيقك:

```blade
{{-- This comment will not be present in the rendered HTML --}}
```

<a name="components"></a>
## المكوّنات

توفّر المكوّنات (components) والفتحات (slots) فوائد مشابهة لتلك التي توفّرها الأقسام والتخطيطات والتضمين؛ غير أن بعضهم قد يجد النموذج الذهني للمكوّنات والفتحات أسهل في الفهم. هناك أسلوبان لكتابة المكوّنات: مكوّنات قائمة على الأصناف، ومكوّنات مجهولة (anonymous).

لإنشاء مكوّن قائم على صنف، يمكنك استخدام أمر Artisan المسمى `make:component`. ولتوضيح كيفية استخدام المكوّنات، سننشئ مكوّنًا بسيطًا باسم `Alert`. سيضع الأمر `make:component` المكوّن في المجلد `app/View/Components`:

```shell
php artisan make:component Alert
```

سينشئ الأمر `make:component` أيضًا قالب عرض للمكوّن. وسيوضع العرض في المجلد `resources/views/components`. وعند كتابة مكوّنات لتطبيقك، تُكتشف المكوّنات تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`، لذا لا يلزم عادةً أي تسجيل إضافي للمكوّنات.

يمكنك أيضًا إنشاء مكوّنات داخل مجلدات فرعية:

```shell
php artisan make:component Forms/Input
```

سينشئ الأمر أعلاه مكوّن `Input` في المجلد `app/View/Components/Forms`، وسيوضع العرض في المجلد `resources/views/components/forms`.

<a name="manually-registering-package-components"></a>
#### تسجيل مكوّنات الحزم يدويًا

عند كتابة مكوّنات لتطبيقك، تُكتشف المكوّنات تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`.

لكن إذا كنت تبني حزمة تستخدم مكوّنات Blade، فعليك تسجيل صنف المكوّن والاسم المستعار لوسم HTML الخاص به يدويًا. وعادةً ما ينبغي تسجيل مكوّناتك في التابع `boot` في مزوّد الخدمة (service provider) الخاص بحزمتك:

```php
use Illuminate\Support\Facades\Blade;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::component('package-alert', Alert::class);
}
```

بعد تسجيل المكوّن، يمكن تصييره باستخدام الاسم المستعار لوسمه:

```blade
<x-package-alert/>
```

بدلًا من ذلك، يمكنك استخدام التابع `componentNamespace` لتحميل أصناف المكوّنات تلقائيًا بحسب الاصطلاح. فمثلًا، قد تحتوي حزمة `Nightshade` على المكوّنين `Calendar` و`ColorPicker` الموجودين ضمن مساحة الأسماء `Nightshade\Views\Components`:

```php
use Illuminate\Support\Facades\Blade;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::componentNamespace('Nightshade\\Views\\Components', 'nightshade');
}
```

سيتيح ذلك استخدام مكوّنات الحزمة عبر مساحة أسماء المورّد باستخدام الصياغة `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا المكوّن عبر تحويل اسم المكوّن إلى نمط Pascal (pascal-casing). كما تُدعم المجلدات الفرعية باستخدام صيغة «النقاط» (dot notation).

<a name="rendering-components"></a>
### تصيير المكوّنات

لعرض مكوّن، يمكنك استخدام وسم مكوّن Blade داخل أحد قوالب Blade. تبدأ وسوم مكوّنات Blade بالسلسلة `x-` متبوعةً باسم صنف المكوّن بنمط kebab case:

```blade
<x-alert/>

<x-user-profile/>
```

إذا كان صنف المكوّن موجودًا في مستوى أعمق داخل المجلد `app/View/Components`، فيمكنك استخدام المحرف `.` للإشارة إلى تداخل المجلدات. فمثلًا، بافتراض أن مكوّنًا موجود في `app/View/Components/Inputs/Button.php`، يمكننا تصييره هكذا:

```blade
<x-inputs.button/>
```

وإذا أردت تصيير المكوّن بشكل شرطي، فيمكنك تعريف التابع `shouldRender` في صنف المكوّن. وإذا أرجع التابع `shouldRender` القيمة `false`، فلن يُصيَّر المكوّن:

```php
use Illuminate\Support\Str;

/**
 * Whether the component should be rendered
 */
public function shouldRender(): bool
{
    return Str::length($this->message) > 0;
}
```

<a name="index-components"></a>
### مكوّنات الفهرس

أحيانًا تكون المكوّنات جزءًا من مجموعة مكوّنات، وقد ترغب في تجميع المكوّنات ذات الصلة في مجلد واحد. فمثلًا، تخيّل مكوّن «card» ببنية الأصناف التالية:

```text
App\View\Components\Card\Card
App\View\Components\Card\Header
App\View\Components\Card\Body
```

بما أن المكوّن الجذري `Card` متداخل داخل مجلد `Card`، فقد تتوقع أنك ستحتاج إلى تصيير المكوّن عبر `<x-card.card>`. لكن عندما يطابق اسم ملف المكوّن اسم مجلده، يفترض Laravel تلقائيًا أن هذا المكوّن هو المكوّن «الجذري»، ويتيح لك تصييره دون تكرار اسم المجلد:

```blade
<x-card>
    <x-card.header>...</x-card.header>
    <x-card.body>...</x-card.body>
</x-card>
```

<a name="passing-data-to-components"></a>
### تمرير البيانات إلى المكوّنات

يمكنك تمرير البيانات إلى مكوّنات Blade باستخدام سمات HTML. يمكن تمرير القيم الأولية المكتوبة صراحةً (hard-coded) إلى المكوّن باستخدام سلاسل سمات HTML البسيطة. أما تعبيرات PHP والمتغيرات فيجب تمريرها إلى المكوّن عبر سمات تبدأ بالمحرف `:`:

```blade
<x-alert type="error" :message="$message"/>
```

يجب أن تعرّف جميع سمات البيانات الخاصة بالمكوّن في الدالة البانية (constructor) لصنفه. وستُتاح جميع الخصائص العامة في المكوّن تلقائيًا للعرض الخاص به. ولا حاجة إلى تمرير البيانات إلى العرض من التابع `render` في المكوّن:

```php
<?php

namespace App\View\Components;

use Illuminate\View\Component;
use Illuminate\View\View;

class Alert extends Component
{
    /**
     * Create the component instance.
     */
    public function __construct(
        public string $type,
        public string $message,
    ) {}

    /**
     * Get the view / contents that represent the component.
     */
    public function render(): View
    {
        return view('components.alert');
    }
}
```

عند تصيير المكوّن، يمكنك عرض محتوى المتغيرات العامة في مكوّنك بطباعة المتغيرات بأسمائها:

```blade
<div class="alert alert-{{ $type }}">
    {{ $message }}
</div>
```

<a name="casing"></a>
#### نمط كتابة الأسماء

يجب تحديد وسائط الدالة البانية للمكوّن بنمط `camelCase`، بينما يجب استخدام النمط `kebab-case` عند الإشارة إلى أسماء الوسائط في سمات HTML. فمثلًا، بافتراض الدالة البانية التالية للمكوّن:

```php
/**
 * Create the component instance.
 */
public function __construct(
    public string $alertType,
) {}
```

يمكن تمرير الوسيط `$alertType` إلى المكوّن هكذا:

```blade
<x-alert alert-type="danger" />
```

<a name="short-attribute-syntax"></a>
#### صياغة السمات المختصرة

عند تمرير السمات إلى المكوّنات، يمكنك أيضًا استخدام صياغة «السمات المختصرة». وكثيرًا ما يكون ذلك مريحًا لأن أسماء السمات غالبًا ما تطابق أسماء المتغيرات التي تقابلها:

```blade
{{-- Short attribute syntax... --}}
<x-profile :$userId :$name />

{{-- Is equivalent to... --}}
<x-profile :user-id="$userId" :name="$name" />
```

<a name="escaping-attribute-rendering"></a>
#### تهريب تصيير السمات

بما أن بعض أطر عمل JavaScript مثل Alpine.js تستخدم أيضًا سمات تبدأ بنقطتين رأسيتين، يمكنك استخدام بادئة النقطتين المزدوجة (`::`) لإبلاغ Blade بأن السمة ليست تعبير PHP. فمثلًا، بافتراض المكوّن التالي:

```blade
<x-button ::class="{ danger: isDeleting }">
    Submit
</x-button>
```

سيصيّر Blade شيفرة HTML التالية:

```blade
<button :class="{ danger: isDeleting }">
    Submit
</button>
```

<a name="component-methods"></a>
#### توابع المكوّن

إضافةً إلى إتاحة المتغيرات العامة لقالب المكوّن، يمكن استدعاء أي توابع عامة في المكوّن. فمثلًا، تخيّل مكوّنًا فيه التابع `isSelected`:

```php
/**
 * Determine if the given option is the currently selected option.
 */
public function isSelected(string $option): bool
{
    return $option === $this->selected;
}
```

يمكنك تنفيذ هذا التابع من قالب المكوّن باستدعاء المتغير الذي يطابق اسم التابع:

```blade
<option {{ $isSelected($value) ? 'selected' : '' }} value="{{ $value }}">
    {{ $label }}
</option>
```

<a name="additional-dependencies"></a>
#### تبعيات إضافية

إذا كان مكوّنك يحتاج إلى تبعيات (dependencies) من [حاوية الخدمات](/docs/{{version}}/container) (service container) في Laravel، فيمكنك إدراجها قبل أي من سمات بيانات المكوّن، وستحقنها الحاوية تلقائيًا:

```php
use App\Services\AlertCreator;

/**
 * Create the component instance.
 */
public function __construct(
    public AlertCreator $creator,
    public string $type,
    public string $message,
) {}
```

<a name="hiding-attributes-and-methods"></a>
#### إخفاء السمات / التوابع

إذا أردت منع إتاحة بعض التوابع أو الخصائص العامة لقالب المكوّن على شكل متغيرات، فيمكنك إضافتها إلى خاصية مصفوفة باسم `$except` في المكوّن:

```php
<?php

namespace App\View\Components;

use Illuminate\View\Component;

class Alert extends Component
{
    /**
     * The properties / methods that should not be exposed to the component template.
     *
     * @var array
     */
    protected $except = ['type'];

    /**
     * Create the component instance.
     */
    public function __construct(
        public string $type,
    ) {}
}
```

<a name="component-attributes"></a>
### سمات المكوّن

تناولنا سابقًا كيفية تمرير سمات البيانات إلى المكوّن؛ لكنك قد تحتاج أحيانًا إلى تحديد سمات HTML إضافية، مثل `class`، ليست جزءًا من البيانات اللازمة لعمل المكوّن. وعادةً ما تريد تمرير هذه السمات الإضافية إلى العنصر الجذري في قالب المكوّن. فمثلًا، تخيّل أننا نريد تصيير مكوّن `alert` هكذا:

```blade
<x-alert type="error" :message="$message" class="mt-4"/>
```

ستُضاف جميع السمات التي ليست جزءًا من الدالة البانية للمكوّن تلقائيًا إلى «حقيبة سمات» (attribute bag) المكوّن. وتُتاح حقيبة السمات هذه تلقائيًا للمكوّن عبر المتغير `$attributes`. ويمكن تصيير جميع السمات داخل المكوّن بطباعة هذا المتغير:

```blade
<div {{ $attributes }}>
    <!-- Component content -->
</div>
```

> [!WARNING]
> لا يُدعم حاليًا استخدام توجيهات مثل `@env` داخل وسوم المكوّنات. فمثلًا، لن يُصرَّف `<x-alert :live="@env('production')"/>`.

<a name="default-merged-attributes"></a>
#### السمات الافتراضية / المدمجة

قد تحتاج أحيانًا إلى تحديد قيم افتراضية للسمات أو دمج قيم إضافية في بعض سمات المكوّن. ولتحقيق ذلك، يمكنك استخدام التابع `merge` في حقيبة السمات. وهذا التابع مفيد خصوصًا لتعريف مجموعة من أصناف CSS الافتراضية التي ينبغي تطبيقها دائمًا على المكوّن:

```blade
<div {{ $attributes->merge(['class' => 'alert alert-'.$type]) }}>
    {{ $message }}
</div>
```

بافتراض أن هذا المكوّن يُستخدم هكذا:

```blade
<x-alert type="error" :message="$message" class="mb-4"/>
```

ستبدو شيفرة HTML النهائية المصيَّرة للمكوّن على النحو التالي:

```blade
<div class="alert alert-error mb-4">
    <!-- Contents of the $message variable -->
</div>
```

<a name="conditionally-merge-classes"></a>
#### دمج الأصناف بشكل شرطي

قد ترغب أحيانًا في دمج أصناف إذا كان شرط معيّن `true`. يمكنك تحقيق ذلك عبر التابع `class`، الذي يقبل مصفوفة من الأصناف، حيث يحتوي مفتاح المصفوفة على الصنف أو الأصناف التي تريد إضافتها، بينما تكون القيمة تعبيرًا منطقيًا. وإذا كان لعنصر المصفوفة مفتاح رقمي، فسيُضمَّن دائمًا في قائمة الأصناف المصيَّرة:

```blade
<div {{ $attributes->class(['p-4', 'bg-red' => $hasError]) }}>
    {{ $message }}
</div>
```

وإذا احتجت إلى دمج سمات أخرى في مكوّنك، فيمكنك ربط التابع `merge` بالتابع `class` في تسلسل واحد:

```blade
<button {{ $attributes->class(['p-4'])->merge(['type' => 'button']) }}>
    {{ $slot }}
</button>
```

> [!NOTE]
> إذا احتجت إلى تصريف الأصناف بشكل شرطي على عناصر HTML أخرى لا ينبغي أن تستقبل السمات المدمجة، فيمكنك استخدام [التوجيه @class](#conditional-classes).

<a name="non-class-attribute-merging"></a>
#### دمج السمات غير الخاصة بالأصناف

عند دمج سمات ليست سمات `class`، تُعدّ القيم الممرَّرة إلى التابع `merge` هي القيم «الافتراضية» للسمة. لكن، على خلاف السمة `class`، لن تُدمج هذه السمات مع القيم المحقونة للسمة، بل ستحلّ القيم المحقونة محلها. فمثلًا، قد يبدو تنفيذ مكوّن `button` على النحو التالي:

```blade
<button {{ $attributes->merge(['type' => 'button']) }}>
    {{ $slot }}
</button>
```

لتصيير مكوّن الزر بقيمة `type` مخصصة، يمكن تحديدها عند استخدام المكوّن. وإذا لم يُحدَّد نوع، فسيُستخدم النوع `button`:

```blade
<x-button type="submit">
    Submit
</x-button>
```

ستكون شيفرة HTML المصيَّرة لمكوّن `button` في هذا المثال:

```blade
<button type="submit">
    Submit
</button>
```

وإذا أردت أن تُدمج القيمة الافتراضية لسمة غير `class` مع القيم المحقونة، فيمكنك استخدام التابع `prepends`. في هذا المثال، ستبدأ السمة `data-controller` دائمًا بالقيمة `profile-controller`، وستوضع أي قيم إضافية محقونة للسمة `data-controller` بعد هذه القيمة الافتراضية:

```blade
<div {{ $attributes->merge(['data-controller' => $attributes->prepends('profile-controller')]) }}>
    {{ $slot }}
</div>
```

<a name="filtering-attributes"></a>
#### جلب السمات وتصفيتها

يمكنك تصفية السمات باستخدام التابع `filter`. يقبل هذا التابع دالة مغلقة (closure) يجب أن تُرجع `true` إذا أردت الاحتفاظ بالسمة في حقيبة السمات:

```blade
{{ $attributes->filter(fn (string $value, string $key) => $key == 'foo') }}
```

وللتسهيل، يمكنك استخدام التابع `whereStartsWith` لجلب جميع السمات التي تبدأ مفاتيحها بسلسلة نصية معيّنة:

```blade
{{ $attributes->whereStartsWith('wire:model') }}
```

وعلى العكس، يمكن استخدام التابع `whereDoesntStartWith` لاستبعاد جميع السمات التي تبدأ مفاتيحها بسلسلة نصية معيّنة:

```blade
{{ $attributes->whereDoesntStartWith('wire:model') }}
```

باستخدام التابع `first`، يمكنك تصيير أول سمة في حقيبة سمات معيّنة:

```blade
{{ $attributes->whereStartsWith('wire:model')->first() }}
```

وإذا أردت التحقق مما إذا كانت سمة موجودة في المكوّن، فيمكنك استخدام التابع `has`. يقبل هذا التابع اسم السمة وسيطًا وحيدًا، ويُرجع قيمة منطقية تدل على وجود السمة أو عدم وجودها:

```blade
@if ($attributes->has('class'))
    <div>Class attribute is present</div>
@endif
```

وإذا مُرِّرت مصفوفة إلى التابع `has`، فسيتحقق التابع مما إذا كانت جميع السمات المعطاة موجودة في المكوّن:

```blade
@if ($attributes->has(['name', 'class']))
    <div>All of the attributes are present</div>
@endif
```

ويمكن استخدام التابع `hasAny` لمعرفة ما إذا كانت أي من السمات المعطاة موجودة في المكوّن:

```blade
@if ($attributes->hasAny(['href', ':href', 'v-bind:href']))
    <div>One of the attributes is present</div>
@endif
```

يمكنك جلب قيمة سمة معيّنة باستخدام التابع `get`:

```blade
{{ $attributes->get('class') }}
```

ويمكن استخدام التابع `only` لجلب السمات ذات المفاتيح المعطاة فقط:

```blade
{{ $attributes->only(['class']) }}
```

ويمكن استخدام التابع `except` لجلب جميع السمات باستثناء السمات ذات المفاتيح المعطاة:

```blade
{{ $attributes->except(['class']) }}
```

<a name="reserved-keywords"></a>
### الكلمات المحجوزة

افتراضيًا، تُحجز بعض الكلمات للاستخدام الداخلي في Blade من أجل تصيير المكوّنات. ولا يمكن تعريف الكلمات التالية كخصائص عامة أو كأسماء توابع داخل مكوّناتك:

<div class="content-list" markdown="1">

- `data`
- `render`
- `resolve`
- `resolveView`
- `shouldRender`
- `view`
- `withAttributes`
- `withName`

</div>

<a name="slots"></a>
### الفتحات

ستحتاج غالبًا إلى تمرير محتوى إضافي إلى مكوّنك عبر «الفتحات» (slots). تُصيَّر فتحات المكوّن بطباعة المتغير `$slot`. ولاستكشاف هذا المفهوم، لنتخيّل أن مكوّن `alert` يحتوي على الشيفرة التالية:

```blade
<!-- /resources/views/components/alert.blade.php -->

<div class="alert alert-danger">
    {{ $slot }}
</div>
```

يمكننا تمرير محتوى إلى `slot` بحقن المحتوى داخل المكوّن:

```blade
<x-alert>
    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

قد يحتاج المكوّن أحيانًا إلى تصيير عدة فتحات مختلفة في مواضع مختلفة داخله. لنعدّل مكوّن alert ليتيح حقن فتحة «title»:

```blade
<!-- /resources/views/components/alert.blade.php -->

<span class="alert-title">{{ $title }}</span>

<div class="alert alert-danger">
    {{ $slot }}
</div>
```

يمكنك تعريف محتوى الفتحة المسمّاة باستخدام الوسم `x-slot`. وسيُمرَّر أي محتوى خارج وسم `x-slot` صريح إلى المكوّن في المتغير `$slot`:

```xml
<x-alert>
    <x-slot:title>
        Server Error
    </x-slot>

    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

يمكنك استدعاء التابع `isEmpty` في الفتحة لمعرفة ما إذا كانت تحتوي على محتوى:

```blade
<span class="alert-title">{{ $title }}</span>

<div class="alert alert-danger">
    @if ($slot->isEmpty())
        This is default content if the slot is empty.
    @else
        {{ $slot }}
    @endif
</div>
```

بالإضافة إلى ذلك، يمكن استخدام التابع `hasActualContent` لمعرفة ما إذا كانت الفتحة تحتوي على أي محتوى «فعلي» ليس تعليق HTML:

```blade
@if ($slot->hasActualContent())
    The scope has non-comment content.
@endif
```

<a name="scoped-slots"></a>
#### الفتحات ذات النطاق

إذا استخدمت إطار عمل JavaScript مثل Vue، فقد تكون على دراية بـ«الفتحات ذات النطاق» (scoped slots)، التي تتيح لك الوصول إلى بيانات المكوّن أو توابعه من داخل الفتحة. يمكنك الحصول على سلوك مشابه في Laravel بتعريف توابع أو خصائص عامة في مكوّنك والوصول إلى المكوّن من داخل الفتحة عبر المتغير `$component`. في هذا المثال، سنفترض أن للمكوّن `x-alert` التابع العام `formatAlert` معرَّفًا في صنف المكوّن:

```blade
<x-alert>
    <x-slot:title>
        {{ $component->formatAlert('Server Error') }}
    </x-slot>

    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

<a name="slot-attributes"></a>
#### سمات الفتحات

كما في مكوّنات Blade، يمكنك إسناد [سمات](#component-attributes) إضافية إلى الفتحات، مثل أسماء أصناف CSS:

```xml
<x-card class="shadow-sm">
    <x-slot:heading class="font-bold">
        Heading
    </x-slot>

    Content

    <x-slot:footer class="text-sm">
        Footer
    </x-slot>
</x-card>
```

للتعامل مع سمات الفتحة، يمكنك الوصول إلى الخاصية `attributes` في متغير الفتحة. ولمزيد من المعلومات حول كيفية التعامل مع السمات، راجع توثيق [سمات المكوّن](#component-attributes):

```blade
@props([
    'heading',
    'footer',
])

<div {{ $attributes->class(['border']) }}>
    <h1 {{ $heading->attributes->class(['text-lg']) }}>
        {{ $heading }}
    </h1>

    {{ $slot }}

    <footer {{ $footer->attributes->class(['text-gray-700']) }}>
        {{ $footer }}
    </footer>
</div>
```

<a name="inline-component-views"></a>
### عروض المكوّنات المضمَّنة

بالنسبة إلى المكوّنات الصغيرة جدًا، قد تبدو إدارة كل من صنف المكوّن وقالب عرضه مرهقة. ولهذا السبب، يمكنك إرجاع شيفرة المكوّن مباشرةً من التابع `render` بتغليفها في نسخة من `Illuminate\View\RawTemplate`:

```php
use Illuminate\View\RawTemplate;

/**
 * Get the view / contents that represent the component.
 */
public function render(): RawTemplate
{
    return new RawTemplate(<<<'blade'
        <div class="alert alert-danger">
            {{ $slot }}
        </div>
    blade);
}
```

> [!WARNING]
> يُصرَّف `RawTemplate` ويُنفَّذ بوصفه Blade، لذا قد يتيح المحتوى المحقون تنفيذ شيفرة عن بُعد. لا تبنِ القالب أبدًا من بيانات غير موثوقة. بدلًا من ذلك، مرّر البيانات إلى المكوّن واعرضها باستخدام صياغة `{{ }}` المهرِّبة في Blade.

<a name="generating-inline-view-components"></a>
#### إنشاء مكوّنات عروض مضمَّنة

لإنشاء مكوّن يصيّر عرضًا مضمَّنًا، يمكنك استخدام الخيار `inline` عند تنفيذ الأمر `make:component`:

```shell
php artisan make:component Alert --inline
```

<a name="using-attributes-slots-within-component-class"></a>
#### الوصول إلى السمات والفتحات في العروض المضمَّنة

إذا احتجت إلى اسم المكوّن أو سماته أو فتحته داخل التابع `render` في الصنف، فيمكنك إرجاع دالة مغلقة بدلًا من ذلك. تستقبل الدالة المغلقة المصفوفة `$data` وسيطًا وحيدًا:

```php
use Closure;
use Illuminate\View\RawTemplate;

/**
 * Get the view / contents that represent the component.
 */
public function render(): Closure
{
    return function (array $data) {
        // $data['componentName'];
        // $data['attributes'];
        // $data['slot'];

        if ($data['slot']->isEmpty()) {
            return new RawTemplate('<div {{ $attributes }}>No content provided.</div>');
        }

        return new RawTemplate('<div {{ $attributes }}>{{ $slot }}</div>');
    };
}
```

يساوي `componentName` الاسم المستخدم في وسم HTML بعد البادئة `x-`. وبذلك سيكون `componentName` للوسم `<x-alert />` هو `alert`. وسيحتوي العنصر `attributes` على جميع السمات الموجودة في وسم HTML. أما العنصر `slot` فهو نسخة من `Illuminate\View\ComponentSlot` تحتوي على محتوى فتحة المكوّن.

يجب أن تُرجع الدالة المغلقة إما اسم عرض أو نسخة من `RawTemplate`.

> [!WARNING]
> يجب التعامل مع عناصر المصفوفة `$data` على أنها غير موثوقة، لأنها تحتوي على السمات ومحتوى الفتحة الممرَّرة إلى المكوّن. لا تضمّنها أبدًا في القالب الذي تُرجعه دالتك المغلقة، لأن ذلك قد يتيح تنفيذ شيفرة عن بُعد.

<a name="dynamic-components"></a>
### المكوّنات الديناميكية

قد تحتاج أحيانًا إلى تصيير مكوّن دون أن تعرف أي مكوّن ينبغي تصييره إلا وقت التشغيل. في هذه الحالة، يمكنك استخدام المكوّن المضمَّن في Laravel المسمى `dynamic-component` لتصيير المكوّن بناءً على قيمة أو متغير وقت التشغيل:

```blade
// $componentName = "secondary-button";

<x-dynamic-component :component="$componentName" class="mt-4" />
```

<a name="manually-registering-components"></a>
### تسجيل المكوّنات يدويًا

> [!NOTE]
> يهمّ التوثيق التالي حول تسجيل المكوّنات يدويًا في المقام الأول من يكتبون حزم Laravel التي تتضمن مكوّنات عروض. وإذا كنت لا تكتب حزمة، فقد لا يعنيك هذا الجزء من توثيق المكوّنات.

عند كتابة مكوّنات لتطبيقك، تُكتشف المكوّنات تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`.

لكن إذا كنت تبني حزمة تستخدم مكوّنات Blade، أو تضع المكوّنات في مجلدات غير اعتيادية، فعليك تسجيل صنف المكوّن والاسم المستعار لوسم HTML الخاص به يدويًا حتى يعرف Laravel مكان العثور على المكوّن. وعادةً ما ينبغي تسجيل مكوّناتك في التابع `boot` في مزوّد الخدمة الخاص بحزمتك:

```php
use Illuminate\Support\Facades\Blade;
use VendorPackage\View\Components\AlertComponent;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::component('package-alert', AlertComponent::class);
}
```

بعد تسجيل المكوّن، يمكن تصييره باستخدام الاسم المستعار لوسمه:

```blade
<x-package-alert/>
```

#### التحميل التلقائي لمكوّنات الحزم

بدلًا من ذلك، يمكنك استخدام التابع `componentNamespace` لتحميل أصناف المكوّنات تلقائيًا بحسب الاصطلاح. فمثلًا، قد تحتوي حزمة `Nightshade` على المكوّنين `Calendar` و`ColorPicker` الموجودين ضمن مساحة الأسماء `Nightshade\Views\Components`:

```php
use Illuminate\Support\Facades\Blade;

/**
 * Bootstrap your package's services.
 */
public function boot(): void
{
    Blade::componentNamespace('Nightshade\\Views\\Components', 'nightshade');
}
```

سيتيح ذلك استخدام مكوّنات الحزمة عبر مساحة أسماء المورّد باستخدام الصياغة `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا المكوّن عبر تحويل اسم المكوّن إلى نمط Pascal (pascal-casing). كما تُدعم المجلدات الفرعية باستخدام صيغة «النقاط».

<a name="anonymous-components"></a>
## المكوّنات المجهولة

على غرار المكوّنات المضمَّنة، توفّر المكوّنات المجهولة آلية لإدارة المكوّن عبر ملف واحد. لكن المكوّنات المجهولة تستخدم ملف عرض واحدًا ولا يرتبط بها أي صنف. ولتعريف مكوّن مجهول، كل ما عليك هو وضع قالب Blade داخل المجلد `resources/views/components`. فمثلًا، بافتراض أنك عرّفت مكوّنًا في `resources/views/components/alert.blade.php`، يمكنك تصييره ببساطة هكذا:

```blade
<x-alert/>
```

يمكنك استخدام المحرف `.` للإشارة إلى أن المكوّن موجود في مستوى أعمق داخل المجلد `components`. فمثلًا، بافتراض أن المكوّن معرَّف في `resources/views/components/inputs/button.blade.php`، يمكنك تصييره هكذا:

```blade
<x-inputs.button/>
```

لإنشاء مكوّن مجهول عبر Artisan، يمكنك استخدام الراية (flag) المسماة `--view` عند استدعاء الأمر `make:component`:

```shell
php artisan make:component forms.input --view
```

سينشئ الأمر أعلاه ملف Blade في `resources/views/components/forms/input.blade.php`، ويمكن تصييره كمكوّن عبر `<x-forms.input />`.

<a name="anonymous-index-components"></a>
### مكوّنات الفهرس المجهولة

أحيانًا، عندما يتكوّن المكوّن من عدة قوالب Blade، قد ترغب في تجميع قوالبه في مجلد واحد. فمثلًا، تخيّل مكوّن «accordion» ببنية المجلدات التالية:

```text
/resources/views/components/accordion.blade.php
/resources/views/components/accordion/item.blade.php
```

تتيح لك بنية المجلدات هذه تصيير مكوّن accordion وعنصره هكذا:

```blade
<x-accordion>
    <x-accordion.item>
        ...
    </x-accordion.item>
</x-accordion>
```

لكن، لكي نصيّر مكوّن accordion عبر `x-accordion`، اضطررنا إلى وضع قالب «الفهرس» لمكوّن accordion في المجلد `resources/views/components` بدلًا من وضعه داخل المجلد `accordion` مع قوالب accordion الأخرى.

لحسن الحظ، يتيح لك Blade وضع ملف يطابق اسمه اسم مجلد المكوّن داخل مجلد المكوّن نفسه. وعندما يوجد هذا القالب، يمكن تصييره كعنصر «جذري» للمكوّن مع أنه متداخل داخل مجلد. لذا يمكننا الاستمرار في استخدام صياغة Blade نفسها الواردة في المثال أعلاه؛ لكن سنعدّل بنية المجلدات هكذا:

```text
/resources/views/components/accordion/accordion.blade.php
/resources/views/components/accordion/item.blade.php
```

<a name="data-properties-attributes"></a>
### خصائص / سمات البيانات

بما أن المكوّنات المجهولة لا يرتبط بها أي صنف، فقد تتساءل كيف يمكنك التمييز بين البيانات التي ينبغي تمريرها إلى المكوّن كمتغيرات، والسمات التي ينبغي وضعها في [حقيبة سمات](#component-attributes) المكوّن.

يمكنك تحديد السمات التي ينبغي اعتبارها متغيرات بيانات باستخدام التوجيه `@props` في أعلى قالب Blade الخاص بالمكوّن. وستكون جميع السمات الأخرى في المكوّن متاحة عبر حقيبة سمات المكوّن. وإذا أردت إعطاء متغير بيانات قيمة افتراضية، فيمكنك تحديد اسم المتغير كمفتاح للمصفوفة والقيمة الافتراضية كقيمة لها:

```blade
<!-- /resources/views/components/alert.blade.php -->

@props(['type' => 'info', 'message'])

<div {{ $attributes->merge(['class' => 'alert alert-'.$type]) }}>
    {{ $message }}
</div>
```

بافتراض تعريف المكوّن أعلاه، يمكننا تصيير المكوّن هكذا:

```blade
<x-alert type="error" :message="$message" class="mb-4"/>
```

<a name="accessing-parent-data"></a>
### الوصول إلى بيانات المكوّن الأب

قد ترغب أحيانًا في الوصول إلى بيانات من مكوّن أب داخل مكوّن ابن. في هذه الحالات، يمكنك استخدام التوجيه `@aware`. فمثلًا، تخيّل أننا نبني مكوّن قائمة معقّدًا يتكوّن من مكوّن أب `<x-menu>` ومكوّن ابن `<x-menu.item>`:

```blade
<x-menu color="purple">
    <x-menu.item>...</x-menu.item>
    <x-menu.item>...</x-menu.item>
</x-menu>
```

قد يكون تنفيذ المكوّن `<x-menu>` على النحو التالي:

```blade
<!-- /resources/views/components/menu/index.blade.php -->

@props(['color' => 'gray'])

<ul {{ $attributes->merge(['class' => 'bg-'.$color.'-200']) }}>
    {{ $slot }}
</ul>
```

بما أن الخاصية `color` مُرِّرت إلى المكوّن الأب (`<x-menu>`) فقط، فلن تكون متاحة داخل `<x-menu.item>`. لكن إذا استخدمنا التوجيه `@aware`، يمكننا جعلها متاحة داخل `<x-menu.item>` أيضًا:

```blade
<!-- /resources/views/components/menu/item.blade.php -->

@aware(['color' => 'gray'])

<li {{ $attributes->merge(['class' => 'text-'.$color.'-800']) }}>
    {{ $slot }}
</li>
```

> [!WARNING]
> لا يستطيع التوجيه `@aware` الوصول إلى بيانات المكوّن الأب التي لم تُمرَّر إليه صراحةً عبر سمات HTML. ولا يمكن للتوجيه `@aware` الوصول إلى القيم الافتراضية في `@props` التي لم تُمرَّر صراحةً إلى المكوّن الأب.

<a name="anonymous-component-paths"></a>
### مسارات المكوّنات المجهولة

كما ذكرنا سابقًا، تُعرَّف المكوّنات المجهولة عادةً بوضع قالب Blade داخل المجلد `resources/views/components`. لكنك قد ترغب أحيانًا في تسجيل مسارات أخرى للمكوّنات المجهولة لدى Laravel بالإضافة إلى المسار الافتراضي.

يقبل التابع `anonymousComponentPath` «مسار» (path) موقع المكوّنات المجهولة وسيطًا أول، و«مساحة أسماء» اختيارية تُوضع المكوّنات تحتها وسيطًا ثانيًا. وعادةً ما ينبغي استدعاء هذا التابع من التابع `boot` في أحد [مزوّدي الخدمات](/docs/{{version}}/providers) في تطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Blade::anonymousComponentPath(__DIR__.'/../components');
}
```

عندما تُسجَّل مسارات المكوّنات دون بادئة محددة كما في المثال أعلاه، يمكن تصييرها في مكوّنات Blade دون بادئة مقابلة أيضًا. فمثلًا، إذا وُجد مكوّن `panel.blade.php` في المسار المسجَّل أعلاه، فيمكن تصييره هكذا:

```blade
<x-panel />
```

يمكن تمرير «مساحات أسماء» البادئة وسيطًا ثانيًا إلى التابع `anonymousComponentPath`:

```php
Blade::anonymousComponentPath(__DIR__.'/../components', 'dashboard');
```

عند تحديد بادئة، يمكن تصيير المكوّنات الموجودة ضمن «مساحة الأسماء» هذه بوضع مساحة أسماء المكوّن قبل اسمه عند تصييره:

```blade
<x-dashboard::panel />
```

<a name="building-layouts"></a>
## بناء التخطيطات

<a name="layouts-using-components"></a>
### التخطيطات باستخدام المكوّنات

تحافظ معظم تطبيقات الويب على التخطيط العام نفسه عبر صفحات متعددة. وسيكون الأمر مرهقًا للغاية وستصعب صيانة تطبيقنا لو اضطررنا إلى تكرار شيفرة HTML الكاملة للتخطيط في كل عرض ننشئه. لحسن الحظ، من المريح تعريف هذا التخطيط كـ[مكوّن Blade](#components) واحد ثم استخدامه في أنحاء تطبيقنا.

<a name="defining-the-layout-component"></a>
#### تعريف مكوّن التخطيط

فمثلًا، تخيّل أننا نبني تطبيق قائمة «مهام» (todo). قد نعرّف مكوّن `layout` يبدو على النحو التالي:

```blade
<!-- resources/views/components/layout.blade.php -->

<html>
    <head>
        <title>{{ $title ?? 'Todo Manager' }}</title>
    </head>
    <body>
        <h1>Todos</h1>
        <hr/>
        {{ $slot }}
    </body>
</html>
```

<a name="applying-the-layout-component"></a>
#### تطبيق مكوّن التخطيط

بعد تعريف المكوّن `layout`، يمكننا إنشاء عرض Blade يستخدم هذا المكوّن. في هذا المثال، سنعرّف عرضًا بسيطًا يعرض قائمة مهامنا:

```blade
<!-- resources/views/tasks.blade.php -->

<x-layout>
    @foreach ($tasks as $task)
        <div>{{ $task }}</div>
    @endforeach
</x-layout>
```

تذكّر أن المحتوى المحقون في المكوّن سيُمرَّر إلى المتغير الافتراضي `$slot` داخل مكوّن `layout` لدينا. وكما لاحظت، يراعي `layout` لدينا أيضًا الفتحة `$title` إن وُجدت؛ وإلا فسيُعرض عنوان افتراضي. يمكننا حقن عنوان مخصص من عرض قائمة المهام باستخدام صياغة الفتحات القياسية التي ناقشناها في [توثيق المكوّنات](#components):

```blade
<!-- resources/views/tasks.blade.php -->

<x-layout>
    <x-slot:title>
        Custom Title
    </x-slot>

    @foreach ($tasks as $task)
        <div>{{ $task }}</div>
    @endforeach
</x-layout>
```

الآن بعد أن عرّفنا عرضَي التخطيط وقائمة المهام، كل ما علينا هو إرجاع العرض `task` من أحد المسارات:

```php
use App\Models\Task;

Route::get('/tasks', function () {
    return view('tasks', ['tasks' => Task::all()]);
});
```

<a name="layouts-using-template-inheritance"></a>
### التخطيطات باستخدام وراثة القوالب

<a name="defining-a-layout"></a>
#### تعريف تخطيط

يمكن أيضًا إنشاء التخطيطات عبر «وراثة القوالب». وكانت هذه هي الطريقة الأساسية لبناء التطبيقات قبل ظهور [المكوّنات](#components).

للبدء، لنلقِ نظرة على مثال بسيط. أولًا، سندرس تخطيط صفحة. بما أن معظم تطبيقات الويب تحافظ على التخطيط العام نفسه عبر صفحات متعددة، فمن المريح تعريف هذا التخطيط كعرض Blade واحد:

```blade
<!-- resources/views/layouts/app.blade.php -->

<html>
    <head>
        <title>App Name - @yield('title')</title>
    </head>
    <body>
        @section('sidebar')
            This is the master sidebar.
        @show

        <div class="container">
            @yield('content')
        </div>
    </body>
</html>
```

كما ترى، يحتوي هذا الملف على شيفرة HTML المعتادة. لكن انتبه إلى التوجيهين `@section` و`@yield`. فالتوجيه `@section` يعرّف، كما يوحي اسمه، قسمًا من المحتوى، بينما يُستخدم التوجيه `@yield` لعرض محتوى قسم معيّن.

بعد أن عرّفنا تخطيطًا لتطبيقنا، لنعرّف صفحة ابنة ترث هذا التخطيط.

<a name="extending-a-layout"></a>
#### توسيع تخطيط

عند تعريف عرض ابن، استخدم توجيه Blade المسمى `@extends` لتحديد التخطيط الذي ينبغي أن «يرثه» العرض الابن. ويمكن للعروض التي توسّع تخطيط Blade أن تحقن محتوى في أقسام التخطيط باستخدام التوجيهات `@section`. وتذكّر، كما في المثال أعلاه، أن محتوى هذه الأقسام سيُعرض في التخطيط باستخدام `@yield`:

```blade
<!-- resources/views/child.blade.php -->

@extends('layouts.app')

@section('title', 'Page Title')

@section('sidebar')
    @@parent

    <p>This is appended to the master sidebar.</p>
@endsection

@section('content')
    <p>This is my body content.</p>
@endsection
```

في هذا المثال، يستخدم القسم `sidebar` التوجيه `@@parent` لإلحاق محتوى بالشريط الجانبي للتخطيط (بدلًا من استبدال محتواه). وسيُستبدل التوجيه `@@parent` بمحتوى التخطيط عند تصيير العرض.

> [!NOTE]
> على خلاف المثال السابق، ينتهي هذا القسم `sidebar` بـ`@endsection` بدلًا من `@show`. فالتوجيه `@endsection` يعرّف القسم فقط، بينما يعرّف `@show` القسم **ويعرضه فورًا**.

يقبل التوجيه `@yield` أيضًا قيمة افتراضية في معامله الثاني. وستُصيَّر هذه القيمة إذا كان القسم المعروض غير معرَّف:

```blade
@yield('content', 'Default content')
```

<a name="forms"></a>
## النماذج

<a name="csrf-field"></a>
### حقل CSRF

كلما عرّفت نموذج HTML (form) في تطبيقك، ينبغي أن تضمّن فيه حقلًا مخفيًا لرمز CSRF (token) حتى تتمكن البرمجية الوسيطة (middleware) الخاصة بـ[حماية CSRF](/docs/{{version}}/csrf) من التحقق من الطلب. يمكنك استخدام توجيه Blade المسمى `@csrf` لتوليد حقل الرمز:

```blade
<form method="POST" action="/profile">
    @csrf

    ...
</form>
```

<a name="method-field"></a>
### حقل فعل HTTP

بما أن نماذج HTML لا تستطيع إرسال طلبات `PUT` أو `PATCH` أو `DELETE`، فستحتاج إلى إضافة حقل مخفي باسم `_method` لانتحال أفعال HTTP هذه. ويمكن لتوجيه Blade المسمى `@method` إنشاء هذا الحقل لك:

```blade
<form action="/foo/bar" method="POST">
    @method('PUT')

    ...
</form>
```

<a name="validation-errors"></a>
### أخطاء التحقق من الصحة

يمكن استخدام التوجيه `@error` للتحقق سريعًا مما إذا كانت [رسائل أخطاء التحقق من الصحة](/docs/{{version}}/validation#quick-displaying-the-validation-errors) موجودة لسمة معيّنة. وداخل التوجيه `@error`، يمكنك طباعة المتغير `$message` لعرض رسالة الخطأ:

```blade
<!-- /resources/views/post/create.blade.php -->

<label for="title">Post Title</label>

<input
    id="title"
    type="text"
    class="@error('title') is-invalid @enderror"
/>

@error('title')
    <div class="alert alert-danger">{{ $message }}</div>
@enderror
```

بما أن التوجيه `@error` يُصرَّف إلى عبارة «if»، فيمكنك استخدام التوجيه `@else` لتصيير محتوى عندما لا يوجد خطأ للسمة:

```blade
<!-- /resources/views/auth.blade.php -->

<label for="email">Email address</label>

<input
    id="email"
    type="email"
    class="@error('email') is-invalid @else is-valid @enderror"
/>
```

يمكنك تمرير [اسم حقيبة أخطاء (error bag) محددة](/docs/{{version}}/validation#named-error-bags) معاملًا ثانيًا إلى التوجيه `@error` لجلب رسائل أخطاء التحقق من الصحة في الصفحات التي تحتوي على عدة نماذج:

```blade
<!-- /resources/views/auth.blade.php -->

<label for="email">Email address</label>

<input
    id="email"
    type="email"
    class="@error('email', 'login') is-invalid @enderror"
/>

@error('email', 'login')
    <div class="alert alert-danger">{{ $message }}</div>
@enderror
```

<a name="stacks"></a>
## المكدّسات

يتيح لك Blade الدفع إلى مكدّسات مسمّاة يمكن تصييرها في مكان آخر ضمن عرض أو تخطيط آخر. وقد يكون ذلك مفيدًا خصوصًا لتحديد أي مكتبات JavaScript تحتاج إليها عروضك الابنة:

```blade
@push('scripts')
    <script src="/example.js"></script>
@endpush
```

وإذا أردت استخدام `@push` لدفع محتوى عندما تكون نتيجة تعبير منطقي معيّن `true`، فيمكنك استخدام التوجيه `@pushIf`:

```blade
@pushIf($shouldPush, 'scripts')
    <script src="/example.js"></script>
@endPushIf
```

يمكنك الدفع إلى المكدّس أي عدد من المرات حسب الحاجة. ولتصيير محتوى المكدّس كاملًا، مرّر اسم المكدّس إلى التوجيه `@stack`:

```blade
<head>
    <!-- Head Contents -->

    @stack('scripts')
</head>
```

يصيّر التوجيه `@stack` المحتوى الذي دُفع إلى المكدّس لحظة الوصول إليه. أما المحتوى الذي يُدفع بعد ذلك، مثل المحتوى القادم من مكوّن يُصيَّر أسفل التوجيه `@stack` في مكوّن التخطيط نفسه، فلن يُضمَّن. وإذا احتجت إلى الدفع من مكوّنات كهذه، فضع التوجيه `@stack` بعدها، مثلًا في نهاية الوسم `<body>`.

وإذا أردت إضافة محتوى إلى بداية المكدّس، فعليك استخدام التوجيه `@prepend`:

```blade
@push('scripts')
    This will be second...
@endpush

// Later...

@prepend('scripts')
    This will be first...
@endprepend
```

يمكن استخدام التوجيه `@hasstack` لمعرفة ما إذا كان المكدّس فارغًا:

```blade
@hasstack('list')
    <ul>
        @stack('list')
    </ul>
@endif
```

<a name="service-injection"></a>
## حقن الخدمات

يمكن استخدام التوجيه `@inject` لجلب خدمة من [حاوية الخدمات](/docs/{{version}}/container) في Laravel. الوسيط الأول الممرَّر إلى `@inject` هو اسم المتغير الذي ستوضع فيه الخدمة، بينما الوسيط الثاني هو اسم الصنف أو الواجهة (interface) الخاص بالخدمة التي تريد استخراجها (resolve):

```blade
@inject('metrics', 'App\Services\MetricsService')

<div>
    Monthly Revenue: {{ $metrics->monthlyRevenue() }}.
</div>
```

<a name="rendering-inline-blade-templates"></a>
## تصيير قوالب Blade المضمَّنة

قد تحتاج أحيانًا إلى تحويل سلسلة نصية خام لقالب Blade إلى HTML صالح. يمكنك تحقيق ذلك باستخدام التابع `render` الذي توفّره الواجهة الساكنة `Blade`. يقبل التابع `render` السلسلة النصية لقالب Blade ومصفوفة اختيارية من البيانات لتزويد القالب بها:

```php
use Illuminate\Support\Facades\Blade;

return Blade::render('Hello, {{ $name }}', ['name' => 'Julian Bashir']);
```

يصيّر Laravel قوالب Blade المضمَّنة بكتابتها في المجلد `storage/framework/views`. وإذا أردت أن يزيل Laravel هذه الملفات المؤقتة بعد تصيير قالب Blade، فيمكنك تمرير الوسيط `deleteCachedView` إلى التابع:

```php
return Blade::render(
    'Hello, {{ $name }}',
    ['name' => 'Julian Bashir'],
    deleteCachedView: true
);
```

> [!WARNING]
> تُصرَّف السلسلة النصية للقالب الممرَّرة إلى التابع `render` وتُنفَّذ بوصفها Blade، لذا قد يتيح المحتوى المحقون تنفيذ شيفرة عن بُعد. لا تبنِ القالب أبدًا من بيانات غير موثوقة. بدلًا من ذلك، مرّر البيانات باستخدام الوسيط الثاني للتابع واعرضها باستخدام صياغة `{{ }}` المهرِّبة في Blade.

<a name="rendering-blade-fragments"></a>
## تصيير مقاطع Blade

عند استخدام أطر عمل الواجهة الأمامية مثل [Turbo](https://turbo.hotwired.dev/) و[htmx](https://htmx.org/)، قد تحتاج أحيانًا إلى إرجاع جزء فقط من قالب Blade ضمن استجابة HTTP. تتيح لك «مقاطع» (fragments) Blade فعل ذلك تمامًا. للبدء، ضع جزءًا من قالب Blade بين التوجيهين `@fragment` و`@endfragment`:

```blade
@fragment('user-list')
    <ul>
        @foreach ($users as $user)
            <li>{{ $user->name }}</li>
        @endforeach
    </ul>
@endfragment
```

ثم، عند تصيير العرض الذي يستخدم هذا القالب، يمكنك استدعاء التابع `fragment` لتحديد أن المقطع المحدد وحده هو ما يجب تضمينه في استجابة HTTP الصادرة:

```php
return view('dashboard', ['users' => $users])->fragment('user-list');
```

يتيح لك التابع `fragmentIf` إرجاع مقطع من عرض بشكل شرطي بناءً على شرط معيّن. وإلا فسيُرجَع العرض كاملًا:

```php
return view('dashboard', ['users' => $users])
    ->fragmentIf($request->hasHeader('HX-Request'), 'user-list');
```

يتيح لك التابعان `fragments` و`fragmentsIf` إرجاع عدة مقاطع من العرض في الاستجابة. وستُدمج المقاطع معًا بعضها خلف بعض:

```php
view('dashboard', ['users' => $users])
    ->fragments(['user-list', 'comment-list']);

view('dashboard', ['users' => $users])
    ->fragmentsIf(
        $request->hasHeader('HX-Request'),
        ['user-list', 'comment-list']
    );
```

<a name="extending-blade"></a>
## توسيع Blade

يتيح لك Blade تعريف توجيهاتك المخصصة باستخدام التابع `directive`. وعندما يصادف مصرِّف Blade (compiler) التوجيه المخصص، فإنه يستدعي دالة رد النداء (callback) المعطاة ويمرّر إليها التعبير الذي يحتويه التوجيه.

ينشئ المثال التالي التوجيه `@datetime($var)` الذي ينسّق المتغير `$var` المعطى، والذي ينبغي أن يكون نسخة من `DateTime`:

```php
<?php

namespace App\Providers;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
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
        Blade::directive('datetime', function (string $expression) {
            return "<?php echo ($expression)->format('m/d/Y H:i'); ?>";
        });
    }
}
```

كما ترى، سنربط التابع `format` بأي تعبير يُمرَّر إلى التوجيه. لذا ستكون شيفرة PHP النهائية التي يولّدها هذا التوجيه في هذا المثال:

```php
<?php echo ($var)->format('m/d/Y H:i'); ?>
```

> [!WARNING]
> بعد تحديث منطق توجيه Blade، ستحتاج إلى حذف جميع عروض Blade المخزَّنة مؤقتًا. ويمكن إزالة عروض Blade المخزَّنة مؤقتًا باستخدام أمر Artisan المسمى `view:clear`.

<a name="custom-echo-handlers"></a>
### معالجات الطباعة المخصصة

إذا حاولت «طباعة» كائن باستخدام Blade، فسيُستدعى التابع `__toString` في الكائن. والتابع [__toString](https://www.php.net/manual/en/language.oop5.magic.php#object.tostring) هو أحد «التوابع السحرية» المضمَّنة في PHP. لكنك قد لا تتحكم أحيانًا في التابع `__toString` في صنف معيّن، كأن ينتمي الصنف الذي تتعامل معه إلى مكتبة تابعة لجهة خارجية.

في هذه الحالات، يتيح لك Blade تسجيل معالج طباعة مخصص لذلك النوع من الكائنات. ولتحقيق ذلك، ينبغي أن تستدعي التابع `stringable` في Blade. يقبل التابع `stringable` دالة مغلقة. وينبغي أن تحدّد هذه الدالة المغلقة نوع الكائن (type-hint) المسؤولة عن تصييره. وعادةً ما ينبغي استدعاء التابع `stringable` داخل التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Support\Facades\Blade;
use Money\Money;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Blade::stringable(function (Money $money) {
        return $money->formatTo('en_GB');
    });
}
```

بعد تعريف معالج الطباعة المخصص، يمكنك ببساطة طباعة الكائن في قالب Blade:

```blade
Cost: {{ $money }}
```

<a name="custom-if-statements"></a>
### عبارات if المخصصة

تكون برمجة توجيه مخصص أحيانًا أكثر تعقيدًا من اللازم عند تعريف عبارات شرطية مخصصة بسيطة. ولهذا السبب، يوفّر Blade التابع `Blade::if` الذي يتيح لك تعريف توجيهات شرطية مخصصة بسرعة باستخدام الدوال المغلقة. فمثلًا، لنعرّف شرطًا مخصصًا يتحقق من «القرص» (disk) الافتراضي المعدّ للتطبيق. يمكننا فعل ذلك في التابع `boot` في `AppServiceProvider`:

```php
use Illuminate\Support\Facades\Blade;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Blade::if('disk', function (string $value) {
        return config('filesystems.default') === $value;
    });
}
```

بعد تعريف الشرط المخصص، يمكنك استخدامه داخل قوالبك:

```blade
@disk('local')
    <!-- The application is using the local disk... -->
@elsedisk('s3')
    <!-- The application is using the s3 disk... -->
@else
    <!-- The application is using some other disk... -->
@enddisk

@unlessdisk('local')
    <!-- The application is not using the local disk... -->
@enddisk
```
