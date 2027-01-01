# الـ Blade templates

- [مقدمة](#introduction)
    - [تعزيز Blade باستخدام Livewire](#supercharging-blade-with-livewire)
- [عرض البيانات](#displaying-data)
    - [ترميز كيانات HTML](#html-entity-encoding)
    - [Blade وأطر عمل JavaScript](#blade-and-javascript-frameworks)
- [الـ Blade directives](#blade-directives)
    - [عبارات if](#if-statements)
    - [عبارات switch](#switch-statements)
    - [الحلقات التكرارية](#loops)
    - [متغير الحلقة](#the-loop-variable)
    - [الأصناف والأنماط الشرطية](#conditional-classes)
    - [سمات إضافية](#additional-attributes)
    - [تضمين الـ views الفرعية](#including-subviews)
    - [الـ directive `@once`](#the-once-directive)
    - [شيفرة PHP الخام](#raw-php)
    - [الخطوط](#fonts)
    - [التعليقات](#comments)
- [الـ components](#components)
    - [عمل render للـ components](#rendering-components)
    - [الـ index components](#index-components)
    - [تمرير البيانات إلى الـ components](#passing-data-to-components)
    - [سمات الـ component](#component-attributes)
    - [الكلمات المحجوزة](#reserved-keywords)
    - [الـ slots](#slots)
    - [الـ views المضمَّنة للـ components](#inline-component-views)
    - [الـ components الديناميكية](#dynamic-components)
    - [تسجيل الـ components يدويًا](#manually-registering-components)
- [الـ components المجهولة](#anonymous-components)
    - [الـ index components المجهولة](#anonymous-index-components)
    - [خصائص / سمات البيانات](#data-properties-attributes)
    - [الوصول إلى بيانات الـ component الأب](#accessing-parent-data)
    - [مسارات الـ components المجهولة](#anonymous-component-paths)
- [بناء الـ layouts](#building-layouts)
    - [الـ layouts باستخدام الـ components](#layouts-using-components)
    - [الـ layouts باستخدام وراثة الـ templates](#layouts-using-template-inheritance)
- [النماذج](#forms)
    - [حقل CSRF](#csrf-field)
    - [حقل طريقة HTTP](#method-field)
    - [أخطاء التحقق من الصحة](#validation-errors)
- [الـ stacks](#stacks)
- [حقن الخدمات](#service-injection)
- [عمل render للـ Blade templates المضمَّنة](#rendering-inline-blade-templates)
- [عمل render لمقاطع Blade](#rendering-blade-fragments)
- [توسيع Blade](#extending-blade)
    - [معالجات الطباعة المخصصة](#custom-echo-handlers)
    - [عبارات if المخصصة](#custom-if-statements)

<a name="introduction"></a>
## مقدمة

Blade هو محرك templates بسيط وقوي في الوقت نفسه، ويأتي مضمَّنًا مع Laravel. وعلى خلاف بعض محركات الـ templates في PHP، لا يمنعك Blade من استخدام شيفرة PHP العادية في الـ templates. بل إن جميع الـ Blade templates تُصرَّف (compile) إلى شيفرة PHP عادية وتُحفظ في الـ cache حتى تُعدَّل، مما يعني أن Blade لا يضيف عمليًا أي عبء على تطبيقك. تستخدم ملفات الـ Blade templates الامتداد `.blade.php`، وتُخزَّن عادةً في المجلد `resources/views`.

يمكن إرجاع الـ Blade views من الـ routes أو الـ controllers باستخدام الـ helper العام `view`. وبالطبع، كما ذُكر في توثيق [الـ views](/docs/{{version}}/views)، يمكن تمرير البيانات إلى الـ Blade view باستخدام الوسيط (argument) الثاني للـ helper `view`:

```php
Route::get('/', function () {
    return view('greeting', ['name' => 'Finn']);
});
```

<a name="supercharging-blade-with-livewire"></a>
### تعزيز Blade باستخدام Livewire

هل تريد الارتقاء بالـ Blade templates إلى مستوى أعلى وبناء واجهات (interface) ديناميكية بسهولة؟ اطّلع على [Laravel Livewire](https://livewire.laravel.com). يتيح لك Livewire كتابة الـ Blade components مدعومة بوظائف ديناميكية لا تتوفر عادةً إلا عبر أطر عمل (framework) الـ frontend مثل React وSvelte وVue، مما يوفّر أسلوبًا ممتازًا لبناء frontends حديثة وتفاعلية دون تعقيدات كثير من أطر عمل JavaScript أو الـ render على جهة العميل (client) أو خطوات البناء.

<a name="displaying-data"></a>
## عرض البيانات

يمكنك عرض البيانات الممرَّرة إلى الـ Blade views بوضع المتغير (variable) بين قوسين معقوفين مزدوجين (curly braces). فمثلًا، بافتراض وجود الـ route التالي:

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

لست مقيّدًا بعرض محتوى المتغيرات الممرَّرة إلى الـ view فقط. يمكنك أيضًا طباعة نتائج أي دالة (function) PHP. بل يمكنك وضع أي شيفرة PHP تريدها داخل عبارة الطباعة في Blade:

```blade
The current UNIX timestamp is {{ time() }}.
```

<a name="html-entity-encoding"></a>
### ترميز كيانات HTML

افتراضيًا، يرمّز Blade (والدالة `e` في Laravel) كيانات HTML ترميزًا مزدوجًا. وإذا أردت تعطيل الترميز المزدوج، فاستدعِ الدالة `Blade::withoutDoubleEncoding` من الدالة `boot` في `AppServiceProvider`:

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

افتراضيًا، تُمرَّر عبارات `{{ }}` في Blade تلقائيًا عبر الدالة `htmlspecialchars` في PHP لمنع هجمات XSS. وإذا لم ترغب في تهريب المحارف (escape) في بياناتك، فيمكنك استخدام الصياغة (syntax) التالية:

```blade
Hello, {!! $name !!}.
```

بدلًا من ذلك، يمكنك تغليف سلسلة نصية (string) بنسخة (instance) من `Illuminate\Support\HtmlString`. لن يهرّب Blade المحارف في هذه النسخ، حتى عند عرضها باستخدام العبارة `{{ }}`:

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

بما أن كثيرًا من أطر عمل (framework) JavaScript تستخدم أيضًا الأقواس المعقوفة للدلالة على أن تعبيرًا (expression) معيّنًا يجب عرضه في المتصفح، يمكنك استخدام الرمز `@` لإبلاغ محرك الـ render في Blade بأن التعبير يجب أن يبقى كما هو. على سبيل المثال:

```blade
<h1>Laravel</h1>

Hello, @{{ name }}.
```

في هذا المثال، سيزيل Blade الرمز `@`، لكن محرك Blade سيترك التعبير `{{ name }}` كما هو، مما يتيح لإطار عمل JavaScript أن يعمل render له.

يمكن أيضًا استخدام الرمز `@` لتهريب الـ directives الخاصة بـ Blade:

```blade
{{-- Blade template --}}
@@if()

<!-- HTML output -->
@if()
```

<a name="rendering-json"></a>
#### عمل render لـ JSON

قد تمرّر أحيانًا مصفوفة (array) إلى الـ view بقصد عمل render لها بصيغة JSON لتهيئة متغير (variable) JavaScript. على سبيل المثال:

```blade
<script>
    var app = <?php echo json_encode($array); ?>;
</script>
```

لكن بدلًا من استدعاء `json_encode` يدويًا، يمكنك استخدام الدالة `Illuminate\Support\Js::from`. تقبل الدالة `from` الوسائط (argument) نفسها التي تقبلها الدالة `json_encode` في PHP، لكنها تضمن أن تكون صيغة JSON الناتجة مهرَّبة بشكل صحيح لتُضمَّن داخل علامات اقتباس HTML. وستُرجع الدالة `from` سلسلة نصية (string) على شكل عبارة JavaScript من النوع `JSON.parse` تحوّل الكائن (object) أو المصفوفة المعطاة إلى كائن JavaScript صالح:

```blade
<script>
    var app = {{ Illuminate\Support\Js::from($array) }};
</script>
```

تتضمن أحدث إصدارات الهيكل الأساسي لتطبيق Laravel الـ facade `Js`، الذي يوفّر وصولًا مريحًا إلى هذه الوظيفة داخل الـ Blade templates:

```blade
<script>
    var app = {{ Js::from($array) }};
</script>
```

> [!WARNING]
> يجب ألا تستخدم الدالة `Js::from` إلا لعمل render لمتغيرات موجودة بصيغة JSON. فالـ Blade templates تعتمد على التعبيرات النمطية (regular expression)، وقد يؤدي تمرير تعبير معقّد إلى الـ directive إلى إخفاقات غير متوقعة.

<a name="the-at-verbatim-directive"></a>
#### الـ directive `@verbatim`

إذا كنت تعرض متغيرات (variable) JavaScript في جزء كبير من الـ template، فيمكنك تغليف شيفرة HTML بالـ directive `@verbatim` حتى لا تضطر إلى وضع الرمز `@` قبل كل عبارة طباعة في Blade:

```blade
@verbatim
    <div class="container">
        Hello, {{ name }}.
    </div>
@endverbatim
```

<a name="blade-directives"></a>
## الـ Blade directives

إضافةً إلى وراثة الـ templates وعرض البيانات، يوفّر Blade أيضًا اختصارات مريحة لبنى التحكم الشائعة في PHP، مثل العبارات الشرطية والحلقات التكرارية. تتيح هذه الاختصارات طريقة نظيفة ومختصرة جدًا للتعامل مع بنى التحكم في PHP، مع بقائها مألوفة لمن يعرف نظيراتها في PHP.

<a name="if-statements"></a>
### عبارات if

يمكنك إنشاء عبارات `if` باستخدام الـ directives `@if` و`@elseif` و`@else` و`@endif`. تعمل هذه الـ directives بالطريقة نفسها التي تعمل بها نظيراتها في PHP:

```blade
@if (count($records) === 1)
    I have one record!
@elseif (count($records) > 1)
    I have multiple records!
@else
    I don't have any records!
@endif
```

وللتسهيل، يوفّر Blade أيضًا الـ directive `@unless`:

```blade
@unless (Auth::check())
    You are not signed in.
@endunless
```

إضافةً إلى الـ directives الشرطية التي ناقشناها، يمكن استخدام الـ directives `@isset` و`@empty` كاختصارين مريحين لدالتيهما المقابلتين في PHP:

```blade
@isset($records)
    // $records is defined and is not null...
@endisset

@empty($records)
    // $records is "empty"...
@endempty
```

<a name="authentication-directives"></a>
#### الـ directives الخاصة بالمصادقة

يمكن استخدام الـ directives `@auth` و`@guest` للتحقق سريعًا مما إذا كان المستخدم الحالي [مصادَقًا عليه](/docs/{{version}}/authentication) أو زائرًا:

```blade
@auth
    // The user is authenticated...
@endauth

@guest
    // The user is not authenticated...
@endguest
```

عند الحاجة، يمكنك تحديد الـ guard الخاص بالمصادقة (authentication) الذي يجب التحقق منه عند استخدام الـ directives `@auth` و`@guest`:

```blade
@auth('admin')
    // The user is authenticated...
@endauth

@guest('admin')
    // The user is not authenticated...
@endguest
```

<a name="environment-directives"></a>
#### الـ directives الخاصة بالبيئة

يمكنك التحقق مما إذا كان التطبيق يعمل في بيئة الإنتاج باستخدام الـ directive `@production`:

```blade
@production
    // Production specific content...
@endproduction
```

أو يمكنك معرفة ما إذا كان التطبيق يعمل في بيئة محددة باستخدام الـ directive `@env`:

```blade
@env('staging')
    // The application is running in "staging"...
@endenv

@env(['staging', 'production'])
    // The application is running in "staging" or "production"...
@endenv
```

<a name="section-directives"></a>
#### الـ directives الخاصة بالأقسام

يمكنك معرفة ما إذا كان لقسم في وراثة الـ templates محتوى باستخدام الـ directive `@hasSection`:

```blade
@hasSection('navigation')
    <div class="pull-right">
        @yield('navigation')
    </div>

    <div class="clearfix"></div>
@endif
```

ويمكنك استخدام الـ directive `sectionMissing` لمعرفة ما إذا كان القسم بلا محتوى:

```blade
@sectionMissing('navigation')
    <div class="pull-right">
        @include('default-navigation')
    </div>
@endif
```

<a name="session-directives"></a>
#### الـ directives الخاصة بالـ session

يمكن استخدام الـ directive `@session` لمعرفة ما إذا كانت هناك قيمة معيّنة في [الـ session](/docs/{{version}}/session). إذا كانت قيمة الـ session موجودة، فسيُقيَّم محتوى الـ template الواقع بين الـ directives `@session` و`@endsession`. وداخل محتوى الـ directive `@session`، يمكنك طباعة المتغير `$value` لعرض قيمة الـ session:

```blade
@session('status')
    <div class="p-4 bg-green-100">
        {{ $value }}
    </div>
@endsession
```

<a name="context-directives"></a>
#### الـ directives الخاصة بالسياق

يمكن استخدام الـ directive `@context` لمعرفة ما إذا كانت هناك قيمة معيّنة في [السياق](/docs/{{version}}/context). إذا كانت قيمة السياق موجودة، فسيُقيَّم محتوى الـ template الواقع بين الـ directives `@context` و`@endcontext`. وداخل محتوى الـ directive `@context`، يمكنك طباعة المتغير `$value` لعرض قيمة السياق:

```blade
@context('canonical')
    <link href="{{ $value }}" rel="canonical">
@endcontext
```

<a name="switch-statements"></a>
### عبارات switch

يمكن إنشاء عبارات switch باستخدام الـ directives `@switch` و`@case` و`@break` و`@default` و`@endswitch`:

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

إضافةً إلى العبارات الشرطية، يوفّر Blade directives بسيطة للتعامل مع بنى الحلقات في PHP. ومرة أخرى، يعمل كل directive منها بالطريقة نفسها التي يعمل بها نظيره في PHP:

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
> أثناء التكرار عبر حلقة `foreach`، يمكنك استخدام [متغير (variable) الحلقة](#the-loop-variable) للحصول على معلومات مفيدة عن الحلقة، مثل ما إذا كنت في أول تكرار أو آخر تكرار في الحلقة.

عند استخدام الحلقات، يمكنك أيضًا تخطي التكرار الحالي أو إنهاء الحلقة باستخدام الـ directives `@continue` و`@break`:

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

ويمكنك أيضًا تضمين شرط المتابعة أو الإنهاء في تعريف الـ directive نفسه:

```blade
@foreach ($users as $user)
    @continue($user->type == 1)

    <li>{{ $user->name }}</li>

    @break($user->number == 5)
@endforeach
```

<a name="the-loop-variable"></a>
### متغير الحلقة

أثناء التكرار عبر حلقة `foreach`، سيتوفر المتغير `$loop` داخل حلقتك. يتيح هذا المتغير (variable) الوصول إلى بعض المعلومات المفيدة، مثل فهرس التكرار الحالي وما إذا كان هذا أول تكرار أو آخر تكرار في الحلقة:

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

إذا كنت داخل حلقة متداخلة (nested)، فيمكنك الوصول إلى المتغير `$loop` الخاص بالحلقة الأم عبر الخاصية `parent`:

```blade
@foreach ($users as $user)
    @foreach ($user->posts as $post)
        @if ($loop->parent->first)
            This is the first iteration of the parent loop.
        @endif
    @endforeach
@endforeach
```

يحتوي المتغير `$loop` أيضًا على مجموعة متنوعة من الخصائص (property) المفيدة الأخرى:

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

يصرّف (compile) الـ directive `@class` سلسلة أصناف (class) CSS بشكل شرطي. يقبل الـ directive مصفوفة (array) من الأصناف، حيث يحتوي مفتاح المصفوفة على الصنف أو الأصناف التي تريد إضافتها، بينما تكون القيمة تعبيرًا منطقيًا (boolean). وإذا كان لعنصر المصفوفة مفتاح رقمي، فسيُضمَّن دائمًا في قائمة الأصناف الناتجة:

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

وبالمثل، يمكن استخدام الـ directive `@style` لإضافة أنماط CSS مضمَّنة (inline) إلى عنصر HTML بشكل شرطي:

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

للتسهيل، يمكنك استخدام الـ directive `@checked` لتحديد ما إذا كان مربع اختيار HTML معيّن «محدَّدًا» (checked) بسهولة. سيطبع هذا الـ directive `checked` إذا كانت نتيجة الشرط المعطى `true`:

```blade
<input
    type="checkbox"
    name="active"
    value="active"
    @checked(old('active', $user->active))
/>
```

وبالمثل، يمكن استخدام الـ directive `@selected` للإشارة إلى أن خيارًا معيّنًا في قائمة الاختيار يجب أن يكون «مختارًا» (selected):

```blade
<select name="version">
    @foreach ($product->versions as $version)
        <option value="{{ $version }}" @selected(old('version') == $version)>
            {{ $version }}
        </option>
    @endforeach
</select>
```

بالإضافة إلى ذلك، يمكن استخدام الـ directive `@disabled` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «معطَّلًا» (disabled):

```blade
<button type="submit" @disabled($errors->isNotEmpty())>Submit</button>
```

علاوة على ذلك، يمكن استخدام الـ directive `@readonly` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «للقراءة فقط» (readonly):

```blade
<input
    type="email"
    name="email"
    value="email@laravel.com"
    @readonly($user->isNotAdmin())
/>
```

كذلك، يمكن استخدام الـ directive `@required` للإشارة إلى أن عنصرًا معيّنًا يجب أن يكون «مطلوبًا» (required):

```blade
<input
    type="text"
    name="title"
    value="title"
    @required($user->isAdmin())
/>
```

<a name="including-subviews"></a>
### تضمين الـ views الفرعية

> [!NOTE]
> مع أنك حرّ في استخدام الـ directive `@include`، فإن [الـ components](#components) في Blade توفّر وظائف مشابهة وتقدّم عدة مزايا مقارنةً بالـ directive `@include`، مثل ربط البيانات والسمات (attribute).

يتيح لك الـ directive `@include` في Blade تضمين Blade view من داخل view آخر. وجميع المتغيرات (variable) المتاحة في الـ view الأب (parent) ستكون متاحة للـ view المضمَّن:

```blade
<div>
    @include('shared.errors')

    <form>
        <!-- Form Contents -->
    </form>
</div>
```

ومع أن الـ view المضمَّن سيرث جميع البيانات المتاحة في الـ view الأب، يمكنك أيضًا تمرير مصفوفة (array) من البيانات الإضافية التي يجب إتاحتها للـ view المضمَّن:

```blade
@include('view.name', ['status' => 'complete'])
```

إذا حاولت استخدام `@include` لـ view غير موجود، فسيرمي Laravel خطأً. وإذا أردت تضمين view قد يكون موجودًا أو غير موجود، فعليك استخدام الـ directive `@includeIf`:

```blade
@includeIf('view.name', ['status' => 'complete'])
```

وإذا أردت استخدام `@include` لتضمين view عندما تكون نتيجة تعبير منطقي (boolean) معيّن `true` أو `false`، فيمكنك استخدام الـ directives `@includeWhen` و`@includeUnless`:

```blade
@includeWhen($boolean, 'view.name', ['status' => 'complete'])

@includeUnless($boolean, 'view.name', ['status' => 'complete'])
```

ولتضمين أول view موجود من مصفوفة معيّنة من الـ views، يمكنك استخدام الـ directive `includeFirst`:

```blade
@includeFirst(['custom.admin', 'admin'], ['status' => 'complete'])
```

وإذا أردت تضمين view دون أن يرث أي متغيرات من الـ view الأب، فيمكنك استخدام الـ directive `@includeIsolated`. لن يكون للـ view المضمَّن وصول إلا إلى المتغيرات التي تمرّرها صراحةً:

```blade
@includeIsolated('view.name', ['user' => $user])
```

> [!WARNING]
> يجب تجنّب استخدام الثابتين (constant) `__DIR__` و`__FILE__` في الـ Blade views، لأنهما سيشيران إلى موقع الـ view المصرَّف (compile) المحفوظ في الـ cache.

<a name="rendering-views-for-collections"></a>
#### عمل render للـ views الخاصة بالـ collections

يمكنك الجمع بين الحلقات والتضمين في سطر واحد باستخدام الـ directive `@each` في Blade:

```blade
@each('view.name', $jobs, 'job')
```

الوسيط (argument) الأول للـ directive `@each` هو الـ view الذي سيُعرض لكل عنصر في المصفوفة (array) أو الـ collection. والوسيط الثاني هو المصفوفة أو الـ collection التي تريد التكرار عليها، أما الوسيط الثالث فهو اسم المتغير (variable) الذي سيُسنَد إلى التكرار الحالي داخل الـ view. فمثلًا، إذا كنت تكرّر على مصفوفة من `jobs`، فعادةً ستريد الوصول إلى كل job بوصفه المتغير `job` داخل الـ view. وسيكون مفتاح المصفوفة للتكرار الحالي متاحًا بوصفه المتغير `key` داخل الـ view.

يمكنك أيضًا تمرير وسيط رابع إلى الـ directive `@each`. يحدد هذا الوسيط الـ view الذي سيُعرض إذا كانت المصفوفة المعطاة فارغة.

```blade
@each('view.name', $jobs, 'job', 'view.empty')
```

> [!WARNING]
> لا ترث الـ views التي تُعرض عبر `@each` المتغيرات من الـ view الأب (parent). وإذا كان الـ view الابن (child) يحتاج إلى هذه المتغيرات، فعليك استخدام الـ directives `@foreach` و`@include` بدلًا من ذلك.

<a name="the-once-directive"></a>
### الـ directive `@once`

يتيح لك الـ directive `@once` تعريف جزء من الـ template لا يُقيَّم إلا مرة واحدة في كل دورة render. قد يفيد ذلك في دفع قطعة JavaScript معيّنة إلى ترويسة الصفحة باستخدام [الـ stacks](#stacks). فمثلًا، إذا كنت تعمل render لـ [component](#components) معيّن داخل حلقة، فقد ترغب في دفع شيفرة JavaScript إلى الترويسة في أول مرة فقط يُعرض فيها الـ component:

```blade
@once
    @push('scripts')
        <script>
            // Your custom JavaScript...
        </script>
    @endpush
@endonce
```

وبما أن الـ directive `@once` يُستخدم غالبًا مع الـ directive `@push` أو `@prepend`، فقد أُتيحت الـ directives `@pushOnce` و`@prependOnce` للتسهيل:

```blade
@pushOnce('scripts')
    <script>
        // Your custom JavaScript...
    </script>
@endPushOnce
```

وإذا كنت تدفع محتوى مكررًا من اثنين من الـ Blade templates المنفصلة، فعليك تمرير معرّف فريد وسيطًا (argument) ثانيًا إلى الـ directive `@pushOnce` لضمان عمل render للمحتوى مرة واحدة فقط:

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

في بعض الحالات، يفيد تضمين شيفرة PHP في الـ views. يمكنك استخدام الـ directive `@php` في Blade لتنفيذ كتلة من شيفرة PHP العادية داخل الـ template:

```blade
@php
    $counter = 1;
@endphp
```

أو، إذا كنت تحتاج إلى PHP فقط لاستيراد صنف (class)، فيمكنك استخدام الـ directive `@use`:

```blade
@use('App\Models\Flight')
```

يمكن تمرير وسيط (argument) ثانٍ إلى الـ directive `@use` لإعطاء الصنف المستورد اسمًا مستعارًا (alias):

```blade
@use('App\Models\Flight', 'FlightModel')
```

وإذا كانت لديك عدة أصناف ضمن مساحة الأسماء (namespace) نفسها، فيمكنك تجميع استيراد تلك الأصناف:

```blade
@use('App\Models\{Flight, Airport}')
```

يدعم الـ directive `@use` أيضًا استيراد دوال (function) PHP وثوابتها (constant) بإضافة المعدِّل `function` أو `const` قبل مسار الاستيراد:

```blade
@use(function App\Helpers\format_currency)
@use(const App\Constants\MAX_ATTEMPTS)
```

وكما في استيراد الأصناف، تُدعم الأسماء المستعارة للدوال والثوابت أيضًا:

```blade
@use(function App\Helpers\format_currency, 'formatMoney')
@use(const App\Constants\MAX_ATTEMPTS, 'MAX_TRIES')
```

كما يُدعم الاستيراد المجمَّع مع المعدِّلين `function` و`const`، مما يتيح لك استيراد عدة رموز من مساحة الأسماء نفسها في directive واحد:

```blade
@use(function App\Helpers\{format_currency, format_date})
@use(const App\Constants\{MAX_ATTEMPTS, DEFAULT_TIMEOUT})
```

<a name="fonts"></a>
### الخطوط

عند استخدام [تحسين الخطوط في Vite مع Laravel](/docs/{{version}}/vite#working-with-fonts)، يمكنك استخدام الـ directive `@fonts` لعمل render لروابط التحميل المسبق للخطوط المعدَّة وشيفرة CSS المضمَّنة للخطوط في الـ layout الخاص بتطبيقك:

```blade
<!doctype html>
<head>
    {{-- ... --}}

    @fonts
    @vite('resources/js/app.js')
</head>
```

يعمل الـ directive `@fonts` render لجميع عائلات الخطوط المعدَّة في ملف `vite.config.js`. وعادةً ما ينبغي وضع الـ directive في `<head>` ضمن الـ layout الجذري في تطبيقك، قبل أي محتوى يستخدم تلك الخطوط.

وإذا كانت الصفحة تحتاج إلى بعض الخطوط المعدَّة فقط، فيمكنك تمرير اسم مستعار (alias) واحد أو أكثر للخطوط إلى الـ directive:

```blade
{{-- Load a single font alias... --}}
@fonts('sans')

{{-- Load multiple font aliases... --}}
@fonts(['sans', 'mono'])
```

تُعدّ الأسماء المستعارة للخطوط باستخدام الخيار `alias` عند تعريف الخطوط في إعدادات Vite. يستدعي الـ directive `@fonts` الدالة `fonts` التي يوفّرها الـ facade `Vite`، ويمكن أيضًا استدعاؤها مباشرةً:

```blade
{{ Vite::fonts(['sans', 'mono']) }}
```

<a name="comments"></a>
### التعليقات

يتيح لك Blade أيضًا تعريف تعليقات في الـ views. لكن على خلاف تعليقات HTML، لا تُضمَّن تعليقات Blade في شيفرة HTML التي يُرجعها تطبيقك:

```blade
{{-- This comment will not be present in the rendered HTML --}}
```

<a name="components"></a>
## الـ components

توفّر الـ components والـ slots فوائد مشابهة لتلك التي توفّرها الأقسام والـ layouts والتضمين؛ غير أن بعضهم قد يجد النموذج الذهني للـ components والـ slots أسهل في الفهم. هناك أسلوبان لكتابة الـ components: components قائمة على الأصناف (class)، وcomponents مجهولة (anonymous).

لإنشاء component قائم على صنف، يمكنك استخدام أمر Artisan المسمى `make:component`. ولتوضيح كيفية استخدام الـ components، سننشئ component بسيطًا باسم `Alert`. سيضع الأمر `make:component` الـ component في المجلد `app/View/Components`:

```shell
php artisan make:component Alert
```

سينشئ الأمر `make:component` أيضًا view template للـ component. وسيوضع الـ view في المجلد `resources/views/components`. وعند كتابة components لتطبيقك، تُكتشف الـ components تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`، لذا لا يلزم عادةً أي تسجيل إضافي للـ components.

يمكنك أيضًا إنشاء components داخل مجلدات فرعية:

```shell
php artisan make:component Forms/Input
```

سينشئ الأمر أعلاه component `Input` في المجلد `app/View/Components/Forms`، وسيوضع الـ view في المجلد `resources/views/components/forms`.

<a name="manually-registering-package-components"></a>
#### تسجيل الـ components الخاصة بالـ packages يدويًا

عند كتابة components لتطبيقك، تُكتشف الـ components تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`.

لكن إذا كنت تبني package يستخدم Blade components، فعليك تسجيل صنف (class) الـ component والاسم المستعار (alias) لوسم HTML الخاص به يدويًا. وعادةً ما ينبغي تسجيل الـ components في الدالة `boot` في الـ service provider الخاص بالـ package:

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

بعد تسجيل الـ component، يمكن عرضه باستخدام الاسم المستعار لوسمه:

```blade
<x-package-alert/>
```

بدلًا من ذلك، يمكنك استخدام الدالة `componentNamespace` لتحميل أصناف الـ components تلقائيًا بحسب الاصطلاح. فمثلًا، قد يحتوي package `Nightshade` على الـ components `Calendar` و`ColorPicker` الموجودة ضمن مساحة الأسماء (namespace) `Nightshade\Views\Components`:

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

سيتيح ذلك استخدام components الـ package عبر مساحة أسماء المورّد باستخدام الصياغة (syntax) `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا الـ component عبر تحويل اسم الـ component إلى نمط Pascal (pascal-casing). كما تُدعم المجلدات الفرعية باستخدام صيغة «النقاط» (dot notation).

<a name="rendering-components"></a>
### عمل render للـ components

لعرض component، يمكنك استخدام وسم Blade component داخل أحد الـ Blade templates. تبدأ وسوم الـ Blade components بالسلسلة `x-` متبوعةً باسم صنف (class) الـ component بنمط kebab case:

```blade
<x-alert/>

<x-user-profile/>
```

إذا كان صنف الـ component موجودًا في مستوى أعمق داخل المجلد `app/View/Components`، فيمكنك استخدام المحرف `.` للإشارة إلى تداخل المجلدات. فمثلًا، بافتراض أن component موجود في `app/View/Components/Inputs/Button.php`، يمكننا عرضه هكذا:

```blade
<x-inputs.button/>
```

وإذا أردت عمل render للـ component بشكل شرطي، فيمكنك تعريف الدالة `shouldRender` في صنف الـ component. وإذا أرجعت الدالة `shouldRender` القيمة `false`، فلن يُعرض الـ component:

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
### الـ index components

أحيانًا تكون الـ components جزءًا من مجموعة components، وقد ترغب في تجميع الـ components ذات الصلة في مجلد واحد. فمثلًا، تخيّل component «card» ببنية الأصناف (class) التالية:

```text
App\View\Components\Card\Card
App\View\Components\Card\Header
App\View\Components\Card\Body
```

بما أن الـ component الجذري `Card` متداخل (nested) داخل مجلد `Card`، فقد تتوقع أنك ستحتاج إلى عمل render للـ component عبر `<x-card.card>`. لكن عندما يطابق اسم ملف الـ component اسم مجلده، يفترض Laravel تلقائيًا أن هذا الـ component هو الـ component «الجذري»، ويتيح لك عمل render له دون تكرار اسم المجلد:

```blade
<x-card>
    <x-card.header>...</x-card.header>
    <x-card.body>...</x-card.body>
</x-card>
```

<a name="passing-data-to-components"></a>
### تمرير البيانات إلى الـ components

يمكنك تمرير البيانات إلى Blade components باستخدام سمات (attribute) HTML. يمكن تمرير القيم الأولية المكتوبة صراحةً (hard-coded) إلى الـ component باستخدام السلاسل النصية (string) البسيطة لسمات HTML. أما تعبيرات (expression) PHP والمتغيرات (variable) فيجب تمريرها إلى الـ component عبر سمات تبدأ بالمحرف `:`:

```blade
<x-alert type="error" :message="$message"/>
```

يجب أن تعرّف جميع سمات البيانات الخاصة بالـ component في الـ constructor لصنفه (class). وستُتاح جميع الخصائص (property) العامة في الـ component تلقائيًا للـ view الخاص به. ولا حاجة إلى تمرير البيانات إلى الـ view من الدالة `render` في الـ component:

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

عند عمل render للـ component، يمكنك عرض محتوى المتغيرات العامة في الـ component بطباعة المتغيرات بأسمائها:

```blade
<div class="alert alert-{{ $type }}">
    {{ $message }}
</div>
```

<a name="casing"></a>
#### نمط كتابة الأسماء

يجب تحديد وسائط (argument) الـ constructor للـ component بنمط `camelCase`، بينما يجب استخدام النمط `kebab-case` عند الإشارة إلى أسماء الوسائط في سمات (attribute) HTML. فمثلًا، بافتراض الـ constructor التالي للـ component:

```php
/**
 * Create the component instance.
 */
public function __construct(
    public string $alertType,
) {}
```

يمكن تمرير الوسيط `$alertType` إلى الـ component هكذا:

```blade
<x-alert alert-type="danger" />
```

<a name="short-attribute-syntax"></a>
#### صياغة السمات المختصرة

عند تمرير السمات (attribute) إلى الـ components، يمكنك أيضًا استخدام صياغة (syntax) «السمات المختصرة». وكثيرًا ما يكون ذلك مريحًا لأن أسماء السمات غالبًا ما تطابق أسماء المتغيرات (variable) التي تقابلها:

```blade
{{-- Short attribute syntax... --}}
<x-profile :$userId :$name />

{{-- Is equivalent to... --}}
<x-profile :user-id="$userId" :name="$name" />
```

<a name="escaping-attribute-rendering"></a>
#### تهريب عرض السمات

بما أن بعض أطر عمل (framework) JavaScript مثل Alpine.js تستخدم أيضًا سمات (attribute) تبدأ بنقطتين رأسيتين، يمكنك استخدام بادئة النقطتين المزدوجة (`::`) لإبلاغ Blade بأن السمة ليست تعبير (expression) PHP. فمثلًا، بافتراض الـ component التالي:

```blade
<x-button ::class="{ danger: isDeleting }">
    Submit
</x-button>
```

سيعرض Blade شيفرة HTML التالية:

```blade
<button :class="{ danger: isDeleting }">
    Submit
</button>
```

<a name="component-methods"></a>
#### دوال الـ component

إضافةً إلى إتاحة المتغيرات (variable) العامة لـ template الـ component، يمكن استدعاء أي دوال صنف (method) عامة في الـ component. فمثلًا، تخيّل component فيه الدالة `isSelected`:

```php
/**
 * Determine if the given option is the currently selected option.
 */
public function isSelected(string $option): bool
{
    return $option === $this->selected;
}
```

يمكنك تنفيذ هذه الدالة من template الـ component باستدعاء المتغير الذي يطابق اسم الدالة:

```blade
<option {{ $isSelected($value) ? 'selected' : '' }} value="{{ $value }}">
    {{ $label }}
</option>
```

<a name="additional-dependencies"></a>
#### الـ dependencies الإضافية

إذا كان الـ component يحتاج إلى dependencies من [الـ service container](/docs/{{version}}/container) في Laravel، فيمكنك إدراجها قبل أي من سمات (attribute) بيانات الـ component، وسيحقنها الـ container تلقائيًا:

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
#### إخفاء السمات / الدوال

إذا أردت منع إتاحة بعض دوال الصنف (method) أو الخصائص (property) العامة لـ template الـ component على شكل متغيرات (variable)، فيمكنك إضافتها إلى خاصية مصفوفة (array) باسم `$except` في الـ component:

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
### سمات الـ component

تناولنا سابقًا كيفية تمرير سمات (attribute) البيانات إلى الـ component؛ لكنك قد تحتاج أحيانًا إلى تحديد سمات HTML إضافية، مثل `class`، ليست جزءًا من البيانات اللازمة لعمل الـ component. وعادةً ما تريد تمرير هذه السمات الإضافية إلى العنصر الجذري في template الـ component. فمثلًا، تخيّل أننا نريد عمل render للـ component `alert` هكذا:

```blade
<x-alert type="error" :message="$message" class="mt-4"/>
```

ستُضاف جميع السمات التي ليست جزءًا من الـ constructor للـ component تلقائيًا إلى «حقيبة سمات» (attribute bag) الـ component. وتُتاح حقيبة السمات هذه تلقائيًا للـ component عبر المتغير `$attributes`. ويمكن عرض جميع السمات داخل الـ component بطباعة هذا المتغير (variable):

```blade
<div {{ $attributes }}>
    <!-- Component content -->
</div>
```

> [!WARNING]
> لا يُدعم حاليًا استخدام directives مثل `@env` داخل وسوم الـ components. فمثلًا، لن يُصرَّف (compile) `<x-alert :live="@env('production')"/>`.

<a name="default-merged-attributes"></a>
#### السمات الافتراضية / المدمجة

قد تحتاج أحيانًا إلى تحديد قيم افتراضية للسمات (attribute) أو دمج قيم إضافية في بعض سمات الـ component. ولتحقيق ذلك، يمكنك استخدام الدالة `merge` في حقيبة السمات (attribute bag). وهذه الدالة مفيدة خصوصًا لتعريف مجموعة من أصناف (class) CSS الافتراضية التي ينبغي تطبيقها دائمًا على الـ component:

```blade
<div {{ $attributes->merge(['class' => 'alert alert-'.$type]) }}>
    {{ $message }}
</div>
```

بافتراض أن هذا الـ component يُستخدم هكذا:

```blade
<x-alert type="error" :message="$message" class="mb-4"/>
```

ستبدو شيفرة HTML النهائية الناتجة للـ component على النحو التالي:

```blade
<div class="alert alert-error mb-4">
    <!-- Contents of the $message variable -->
</div>
```

<a name="conditionally-merge-classes"></a>
#### دمج الأصناف بشكل شرطي

قد ترغب أحيانًا في دمج أصناف (class) إذا كان شرط معيّن `true`. يمكنك تحقيق ذلك عبر الدالة `class`، التي تقبل مصفوفة (array) من الأصناف، حيث يحتوي مفتاح المصفوفة على الصنف أو الأصناف التي تريد إضافتها، بينما تكون القيمة تعبيرًا منطقيًا (boolean). وإذا كان لعنصر المصفوفة مفتاح رقمي، فسيُضمَّن دائمًا في قائمة الأصناف الناتجة:

```blade
<div {{ $attributes->class(['p-4', 'bg-red' => $hasError]) }}>
    {{ $message }}
</div>
```

وإذا احتجت إلى دمج سمات (attribute) أخرى في الـ component، فيمكنك ربط الدالة `merge` بالدالة `class` في تسلسل واحد:

```blade
<button {{ $attributes->class(['p-4'])->merge(['type' => 'button']) }}>
    {{ $slot }}
</button>
```

> [!NOTE]
> إذا احتجت إلى تصريف (compile) الأصناف بشكل شرطي على عناصر HTML أخرى لا ينبغي أن تستقبل السمات المدمجة، فيمكنك استخدام [الـ directive @class](#conditional-classes).

<a name="non-class-attribute-merging"></a>
#### دمج السمات غير الخاصة بالأصناف

عند دمج سمات (attribute) ليست سمات `class`، تُعدّ القيم الممرَّرة إلى الدالة `merge` هي القيم «الافتراضية» للسمة. لكن، على خلاف السمة `class`، لن تُدمج هذه السمات مع القيم المحقونة للسمة، بل ستحلّ القيم المحقونة محلها. فمثلًا، قد يبدو تنفيذ (implementation) component `button` على النحو التالي:

```blade
<button {{ $attributes->merge(['type' => 'button']) }}>
    {{ $slot }}
</button>
```

لعمل render لـ component الزر بقيمة `type` مخصصة، يمكن تحديدها عند استخدام الـ component. وإذا لم يُحدَّد نوع (type)، فسيُستخدم النوع `button`:

```blade
<x-button type="submit">
    Submit
</x-button>
```

ستكون شيفرة HTML الناتجة لـ component `button` في هذا المثال:

```blade
<button type="submit">
    Submit
</button>
```

وإذا أردت أن تُدمج القيمة الافتراضية لسمة غير `class` مع القيم المحقونة، فيمكنك استخدام الدالة `prepends`. في هذا المثال، ستبدأ السمة `data-controller` دائمًا بالقيمة `profile-controller`، وستوضع أي قيم إضافية محقونة للسمة `data-controller` بعد هذه القيمة الافتراضية:

```blade
<div {{ $attributes->merge(['data-controller' => $attributes->prepends('profile-controller')]) }}>
    {{ $slot }}
</div>
```

<a name="filtering-attributes"></a>
#### جلب السمات وتصفيتها

يمكنك تصفية السمات (attribute) باستخدام الدالة `filter`. تقبل هذه الدالة closure يجب أن يُرجع `true` إذا أردت الاحتفاظ بالسمة في حقيبة السمات (attribute bag):

```blade
{{ $attributes->filter(fn (string $value, string $key) => $key == 'foo') }}
```

وللتسهيل، يمكنك استخدام الدالة `whereStartsWith` لجلب جميع السمات التي تبدأ مفاتيحها بسلسلة نصية (string) معيّنة:

```blade
{{ $attributes->whereStartsWith('wire:model') }}
```

وعلى العكس، يمكن استخدام الدالة `whereDoesntStartWith` لاستبعاد جميع السمات التي تبدأ مفاتيحها بسلسلة نصية معيّنة:

```blade
{{ $attributes->whereDoesntStartWith('wire:model') }}
```

باستخدام الدالة `first`، يمكنك عرض أول سمة في حقيبة سمات معيّنة:

```blade
{{ $attributes->whereStartsWith('wire:model')->first() }}
```

وإذا أردت التحقق مما إذا كانت سمة موجودة في الـ component، فيمكنك استخدام الدالة `has`. تقبل هذه الدالة اسم السمة وسيطًا (argument) وحيدًا، وتُرجع قيمة منطقية (boolean) تدل على وجود السمة أو عدم وجودها:

```blade
@if ($attributes->has('class'))
    <div>Class attribute is present</div>
@endif
```

وإذا مُرِّرت مصفوفة (array) إلى الدالة `has`، فستتحقق الدالة مما إذا كانت جميع السمات المعطاة موجودة في الـ component:

```blade
@if ($attributes->has(['name', 'class']))
    <div>All of the attributes are present</div>
@endif
```

ويمكن استخدام الدالة `hasAny` لمعرفة ما إذا كانت أي من السمات المعطاة موجودة في الـ component:

```blade
@if ($attributes->hasAny(['href', ':href', 'v-bind:href']))
    <div>One of the attributes is present</div>
@endif
```

يمكنك جلب قيمة سمة معيّنة باستخدام الدالة `get`:

```blade
{{ $attributes->get('class') }}
```

ويمكن استخدام الدالة `only` لجلب السمات ذات المفاتيح المعطاة فقط:

```blade
{{ $attributes->only(['class']) }}
```

ويمكن استخدام الدالة `except` لجلب جميع السمات باستثناء السمات ذات المفاتيح المعطاة:

```blade
{{ $attributes->except(['class']) }}
```

<a name="reserved-keywords"></a>
### الكلمات المحجوزة

افتراضيًا، تُحجز بعض الكلمات للاستخدام الداخلي في Blade من أجل عمل render للـ components. ولا يمكن تعريف الكلمات التالية كخصائص (property) عامة أو كأسماء دوال الصنف (method) داخل الـ components:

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
### الـ slots

ستحتاج غالبًا إلى تمرير محتوى إضافي إلى الـ component عبر «الـ slots». تُعرض الـ slots الخاصة بالـ component بطباعة المتغير `$slot`. ولاستكشاف هذا المفهوم، لنتخيّل أن component `alert` يحتوي على الشيفرة التالية:

```blade
<!-- /resources/views/components/alert.blade.php -->

<div class="alert alert-danger">
    {{ $slot }}
</div>
```

يمكننا تمرير محتوى إلى `slot` بحقن المحتوى داخل الـ component:

```blade
<x-alert>
    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

قد يحتاج الـ component أحيانًا إلى عمل render لعدة slots مختلفة في مواضع مختلفة داخله. لنعدّل component alert ليتيح حقن slot «title»:

```blade
<!-- /resources/views/components/alert.blade.php -->

<span class="alert-title">{{ $title }}</span>

<div class="alert alert-danger">
    {{ $slot }}
</div>
```

يمكنك تعريف محتوى الـ slot المسمّى باستخدام الوسم `x-slot`. وسيُمرَّر أي محتوى خارج وسم `x-slot` صريح إلى الـ component في المتغير `$slot`:

```xml
<x-alert>
    <x-slot:title>
        Server Error
    </x-slot>

    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

يمكنك استدعاء الدالة `isEmpty` في الـ slot لمعرفة ما إذا كان يحتوي على محتوى:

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

بالإضافة إلى ذلك، يمكن استخدام الدالة `hasActualContent` لمعرفة ما إذا كان الـ slot يحتوي على أي محتوى «فعلي» ليس تعليق HTML:

```blade
@if ($slot->hasActualContent())
    The scope has non-comment content.
@endif
```

<a name="scoped-slots"></a>
#### الـ scoped slots

إذا استخدمت إطار عمل (framework) JavaScript مثل Vue، فقد تكون على دراية بالـ scoped slots، التي تتيح لك الوصول إلى بيانات الـ component أو دوال الصنف (method) فيه من داخل الـ slot. يمكنك الحصول على سلوك مشابه في Laravel بتعريف دوال صنف أو خصائص (property) عامة في الـ component والوصول إلى الـ component من داخل الـ slot عبر المتغير `$component`. في هذا المثال، سنفترض أن للـ component `x-alert` الدالة العامة `formatAlert` معرَّفة في صنف (class) الـ component:

```blade
<x-alert>
    <x-slot:title>
        {{ $component->formatAlert('Server Error') }}
    </x-slot>

    <strong>Whoops!</strong> Something went wrong!
</x-alert>
```

<a name="slot-attributes"></a>
#### سمات الـ slots

كما في Blade components، يمكنك إسناد [سمات](#component-attributes) (attribute) إضافية إلى الـ slots، مثل أسماء أصناف (class) CSS:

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

للتعامل مع سمات الـ slot، يمكنك الوصول إلى الخاصية `attributes` في متغير (variable) الـ slot. ولمزيد من المعلومات حول كيفية التعامل مع السمات، راجع توثيق [سمات الـ component](#component-attributes):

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
### الـ views المضمَّنة للـ components

بالنسبة إلى الـ components الصغيرة جدًا، قد تبدو إدارة كل من صنف (class) الـ component وtemplate الـ view الخاص به مرهقة. ولهذا السبب، يمكنك إرجاع شيفرة الـ component مباشرةً من الدالة `render` بتغليفها في نسخة (instance) من `Illuminate\View\RawTemplate`:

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
> يُصرَّف (compile) `RawTemplate` ويُنفَّذ بوصفه Blade، لذا قد يتيح المحتوى المحقون تنفيذ شيفرة عن بُعد. لا تبنِ الـ template أبدًا من بيانات غير موثوقة. بدلًا من ذلك، مرّر البيانات إلى الـ component واعرضها باستخدام صياغة (syntax) `{{ }}` المهرِّبة في Blade.

<a name="generating-inline-view-components"></a>
#### إنشاء components بـ views مضمَّنة

لإنشاء component يعمل render لـ view مضمَّن، يمكنك استخدام الخيار `inline` عند تنفيذ الأمر `make:component`:

```shell
php artisan make:component Alert --inline
```

<a name="using-attributes-slots-within-component-class"></a>
#### الوصول إلى السمات والـ slots في الـ views المضمَّنة

إذا احتجت إلى اسم الـ component أو سماته أو الـ slot الخاص به داخل الدالة `render` في الصنف (class)، فيمكنك إرجاع closure بدلًا من ذلك. يستقبل الـ closure المصفوفة (array) `$data` وسيطًا (argument) وحيدًا:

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

يساوي `componentName` الاسم المستخدم في وسم HTML بعد البادئة `x-`. وبذلك سيكون `componentName` للوسم `<x-alert />` هو `alert`. وسيحتوي العنصر `attributes` على جميع السمات (attribute) الموجودة في وسم HTML. أما العنصر `slot` فهو نسخة (instance) من `Illuminate\View\ComponentSlot` تحتوي على محتوى الـ slot الخاص بالـ component.

يجب أن يُرجع الـ closure إما اسم view أو نسخة من `RawTemplate`.

> [!WARNING]
> يجب التعامل مع عناصر المصفوفة `$data` على أنها غير موثوقة، لأنها تحتوي على السمات ومحتوى الـ slot الممرَّرة إلى الـ component. لا تضمّنها أبدًا في الـ template الذي يُرجعه الـ closure، لأن ذلك قد يتيح تنفيذ شيفرة عن بُعد.

<a name="dynamic-components"></a>
### الـ components الديناميكية

قد تحتاج أحيانًا إلى عمل render لـ component دون أن تعرف أي component ينبغي عمل render له إلا وقت التشغيل (runtime). في هذه الحالة، يمكنك استخدام الـ component المضمَّن في Laravel المسمى `dynamic-component` لعمل render للـ component بناءً على قيمة أو متغير (variable) وقت التشغيل:

```blade
// $componentName = "secondary-button";

<x-dynamic-component :component="$componentName" class="mt-4" />
```

<a name="manually-registering-components"></a>
### تسجيل الـ components يدويًا

> [!NOTE]
> يهمّ التوثيق التالي حول تسجيل الـ components يدويًا في المقام الأول من يكتبون packages لـ Laravel تتضمن view components. وإذا كنت لا تكتب package، فقد لا يعنيك هذا الجزء من توثيق الـ components.

عند كتابة components لتطبيقك، تُكتشف الـ components تلقائيًا داخل المجلدين `app/View/Components` و`resources/views/components`.

لكن إذا كنت تبني package يستخدم Blade components، أو تضع الـ components في مجلدات غير اعتيادية، فعليك تسجيل صنف (class) الـ component والاسم المستعار (alias) لوسم HTML الخاص به يدويًا حتى يعرف Laravel مكان العثور على الـ component. وعادةً ما ينبغي تسجيل الـ components في الدالة `boot` في الـ service provider الخاص بالـ package:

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

بعد تسجيل الـ component، يمكن عرضه باستخدام الاسم المستعار لوسمه:

```blade
<x-package-alert/>
```

#### التحميل التلقائي لـ components الـ packages

بدلًا من ذلك، يمكنك استخدام الدالة `componentNamespace` لتحميل أصناف (class) الـ components تلقائيًا بحسب الاصطلاح. فمثلًا، قد يحتوي package `Nightshade` على الـ components `Calendar` و`ColorPicker` الموجودة ضمن مساحة الأسماء (namespace) `Nightshade\Views\Components`:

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

سيتيح ذلك استخدام components الـ package عبر مساحة أسماء المورّد باستخدام الصياغة (syntax) `package-name::`:

```blade
<x-nightshade::calendar />
<x-nightshade::color-picker />
```

سيكتشف Blade تلقائيًا الصنف المرتبط بهذا الـ component عبر تحويل اسم الـ component إلى نمط Pascal (pascal-casing). كما تُدعم المجلدات الفرعية باستخدام صيغة «النقاط» (dot notation).

<a name="anonymous-components"></a>
## الـ components المجهولة

على غرار الـ components المضمَّنة، توفّر الـ components المجهولة (anonymous) آلية لإدارة الـ component عبر ملف واحد. لكن الـ components المجهولة تستخدم ملف view واحدًا ولا يرتبط بها أي صنف (class). ولتعريف component مجهول، كل ما عليك هو وضع Blade template داخل المجلد `resources/views/components`. فمثلًا، بافتراض أنك عرّفت component في `resources/views/components/alert.blade.php`، يمكنك عرضه ببساطة هكذا:

```blade
<x-alert/>
```

يمكنك استخدام المحرف `.` للإشارة إلى أن الـ component موجود في مستوى أعمق داخل المجلد `components`. فمثلًا، بافتراض أن الـ component معرَّف في `resources/views/components/inputs/button.blade.php`، يمكنك عرضه هكذا:

```blade
<x-inputs.button/>
```

لإنشاء component مجهول عبر Artisan، يمكنك استخدام خيار سطر الأوامر (flag) المسمى `--view` عند استدعاء الأمر `make:component`:

```shell
php artisan make:component forms.input --view
```

سينشئ الأمر أعلاه ملف Blade في `resources/views/components/forms/input.blade.php`، ويمكن عرضه كـ component عبر `<x-forms.input />`.

<a name="anonymous-index-components"></a>
### الـ index components المجهولة

أحيانًا، عندما يتكوّن الـ component من عدة Blade templates، قد ترغب في تجميع الـ templates الخاصة به في مجلد واحد. فمثلًا، تخيّل component «accordion» ببنية المجلدات التالية:

```text
/resources/views/components/accordion.blade.php
/resources/views/components/accordion/item.blade.php
```

تتيح لك بنية المجلدات هذه عمل render لـ component accordion وعنصره هكذا:

```blade
<x-accordion>
    <x-accordion.item>
        ...
    </x-accordion.item>
</x-accordion>
```

لكن، لكي نعمل render لـ component accordion عبر `x-accordion`، اضطررنا إلى وضع template «index» لـ component accordion في المجلد `resources/views/components` بدلًا من وضعه داخل المجلد `accordion` مع بقية الـ templates المتعلقة بـ accordion.

لحسن الحظ، يتيح لك Blade وضع ملف يطابق اسمه اسم مجلد الـ component داخل مجلد الـ component نفسه. وعندما يوجد هذا الـ template، يمكن عرضه كعنصر «جذري» للـ component مع أنه متداخل (nested) داخل مجلد. لذا يمكننا الاستمرار في استخدام صياغة (syntax) Blade نفسها الواردة في المثال أعلاه؛ لكن سنعدّل بنية المجلدات هكذا:

```text
/resources/views/components/accordion/accordion.blade.php
/resources/views/components/accordion/item.blade.php
```

<a name="data-properties-attributes"></a>
### خصائص / سمات البيانات

بما أن الـ components المجهولة لا يرتبط بها أي صنف (class)، فقد تتساءل كيف يمكنك التمييز بين البيانات التي ينبغي تمريرها إلى الـ component كمتغيرات (variable)، والسمات (attribute) التي ينبغي وضعها في [حقيبة السمات (attribute bag)](#component-attributes) الخاصة بالـ component.

يمكنك تحديد السمات التي ينبغي اعتبارها متغيرات بيانات باستخدام الـ directive `@props` في أعلى Blade template الخاص بالـ component. وستكون جميع السمات الأخرى في الـ component متاحة عبر حقيبة سمات الـ component. وإذا أردت إعطاء متغير بيانات قيمة افتراضية، فيمكنك تحديد اسم المتغير كمفتاح للمصفوفة (array) والقيمة الافتراضية كقيمة لها:

```blade
<!-- /resources/views/components/alert.blade.php -->

@props(['type' => 'info', 'message'])

<div {{ $attributes->merge(['class' => 'alert alert-'.$type]) }}>
    {{ $message }}
</div>
```

بافتراض تعريف الـ component أعلاه، يمكننا عمل render للـ component هكذا:

```blade
<x-alert type="error" :message="$message" class="mb-4"/>
```

<a name="accessing-parent-data"></a>
### الوصول إلى بيانات الـ component الأب

قد ترغب أحيانًا في الوصول إلى بيانات من component أب (parent) داخل component ابن (child). في هذه الحالات، يمكنك استخدام الـ directive `@aware`. فمثلًا، تخيّل أننا نبني component قائمة معقّدًا يتكوّن من component أب `<x-menu>` وcomponent ابن `<x-menu.item>`:

```blade
<x-menu color="purple">
    <x-menu.item>...</x-menu.item>
    <x-menu.item>...</x-menu.item>
</x-menu>
```

قد يكون تنفيذ (implementation) الـ component `<x-menu>` على النحو التالي:

```blade
<!-- /resources/views/components/menu/index.blade.php -->

@props(['color' => 'gray'])

<ul {{ $attributes->merge(['class' => 'bg-'.$color.'-200']) }}>
    {{ $slot }}
</ul>
```

بما أن الـ prop `color` مُرِّر إلى الـ component الأب (`<x-menu>`) فقط، فلن يكون متاحًا داخل `<x-menu.item>`. لكن إذا استخدمنا الـ directive `@aware`، يمكننا جعله متاحًا داخل `<x-menu.item>` أيضًا:

```blade
<!-- /resources/views/components/menu/item.blade.php -->

@aware(['color' => 'gray'])

<li {{ $attributes->merge(['class' => 'text-'.$color.'-800']) }}>
    {{ $slot }}
</li>
```

> [!WARNING]
> لا يستطيع الـ directive `@aware` الوصول إلى بيانات الـ component الأب التي لم تُمرَّر إليه صراحةً عبر سمات (attribute) HTML. ولا يمكن للـ directive `@aware` الوصول إلى القيم الافتراضية في `@props` التي لم تُمرَّر صراحةً إلى الـ component الأب.

<a name="anonymous-component-paths"></a>
### مسارات الـ components المجهولة

كما ذكرنا سابقًا، تُعرَّف الـ components المجهولة عادةً بوضع Blade template داخل المجلد `resources/views/components`. لكنك قد ترغب أحيانًا في تسجيل مسارات أخرى للـ components المجهولة لدى Laravel بالإضافة إلى المسار الافتراضي.

تقبل الدالة `anonymousComponentPath` «مسار» (path) موقع الـ components المجهولة وسيطًا (argument) أول، و«مساحة أسماء» (namespace) اختيارية تُوضع الـ components تحتها وسيطًا ثانيًا. وعادةً ما ينبغي استدعاء هذه الدالة من الدالة `boot` في أحد [الـ service providers](/docs/{{version}}/providers) في تطبيقك:

```php
/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Blade::anonymousComponentPath(__DIR__.'/../components');
}
```

عندما تُسجَّل مسارات الـ components دون بادئة محددة كما في المثال أعلاه، يمكن عرضها في Blade components دون بادئة مقابلة أيضًا. فمثلًا، إذا وُجد component `panel.blade.php` في المسار المسجَّل أعلاه، فيمكن عرضه هكذا:

```blade
<x-panel />
```

يمكن تمرير «مساحات أسماء» البادئة وسيطًا ثانيًا إلى الدالة `anonymousComponentPath`:

```php
Blade::anonymousComponentPath(__DIR__.'/../components', 'dashboard');
```

عند تحديد بادئة، يمكن عرض الـ components الموجودة ضمن «مساحة الأسماء» هذه بوضع مساحة أسماء الـ component قبل اسمه عند عرضه:

```blade
<x-dashboard::panel />
```

<a name="building-layouts"></a>
## بناء الـ layouts

<a name="layouts-using-components"></a>
### الـ layouts باستخدام الـ components

تحافظ معظم تطبيقات الويب على الـ layout العام نفسه عبر صفحات متعددة. وسيكون الأمر مرهقًا للغاية وستصعب صيانة تطبيقنا لو اضطررنا إلى تكرار شيفرة HTML الكاملة للـ layout في كل view ننشئه. لحسن الحظ، من المريح تعريف هذا الـ layout كـ[Blade component](#components) واحد ثم استخدامه في أنحاء تطبيقنا.

<a name="defining-the-layout-component"></a>
#### تعريف component الـ layout

فمثلًا، تخيّل أننا نبني تطبيق قائمة «مهام» (todo). قد نعرّف component `layout` يبدو على النحو التالي:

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
#### تطبيق component الـ layout

بعد تعريف الـ component `layout`، يمكننا إنشاء Blade view يستخدم هذا الـ component. في هذا المثال، سنعرّف view بسيطًا يعرض قائمة مهامنا:

```blade
<!-- resources/views/tasks.blade.php -->

<x-layout>
    @foreach ($tasks as $task)
        <div>{{ $task }}</div>
    @endforeach
</x-layout>
```

تذكّر أن المحتوى المحقون في الـ component سيُمرَّر إلى المتغير (variable) الافتراضي `$slot` داخل component `layout` لدينا. وكما لاحظت، يراعي `layout` لدينا أيضًا الـ slot `$title` إن وُجد؛ وإلا فسيُعرض عنوان افتراضي. يمكننا حقن عنوان مخصص من view قائمة المهام باستخدام صياغة (syntax) الـ slots القياسية التي ناقشناها في [توثيق الـ components](#components):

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

الآن بعد أن عرّفنا الـ layout والـ view الخاص بقائمة المهام، كل ما علينا هو إرجاع الـ view `task` من أحد الـ routes:

```php
use App\Models\Task;

Route::get('/tasks', function () {
    return view('tasks', ['tasks' => Task::all()]);
});
```

<a name="layouts-using-template-inheritance"></a>
### الـ layouts باستخدام وراثة الـ templates

<a name="defining-a-layout"></a>
#### تعريف layout

يمكن أيضًا إنشاء الـ layouts عبر «وراثة الـ templates». وكانت هذه هي الطريقة الأساسية لبناء التطبيقات قبل ظهور [الـ components](#components).

للبدء، لنلقِ نظرة على مثال بسيط. أولًا، سندرس layout صفحة. بما أن معظم تطبيقات الويب تحافظ على الـ layout العام نفسه عبر صفحات متعددة، فمن المريح تعريف هذا الـ layout كـ Blade view واحد:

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

كما ترى، يحتوي هذا الملف على شيفرة HTML المعتادة. لكن انتبه إلى الـ directives `@section` و`@yield`. فالـ directive `@section` يعرّف، كما يوحي اسمه، قسمًا من المحتوى، بينما يُستخدم الـ directive `@yield` لعرض محتوى قسم معيّن.

بعد أن عرّفنا layout لتطبيقنا، لنعرّف صفحة ابنة (child) ترث هذا الـ layout.

<a name="extending-a-layout"></a>
#### توسيع layout

عند تعريف view ابن (child)، استخدم الـ directive المسمى `@extends` لتحديد الـ layout الذي ينبغي أن «يرثه» الـ view الابن. ويمكن للـ views التي توسّع Blade layout أن تحقن محتوى في أقسام الـ layout باستخدام الـ directives `@section`. وتذكّر، كما في المثال أعلاه، أن محتوى هذه الأقسام سيُعرض في الـ layout باستخدام `@yield`:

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

في هذا المثال، يستخدم القسم `sidebar` الـ directive `@@parent` لإلحاق محتوى بالشريط الجانبي للـ layout (بدلًا من استبدال محتواه). وسيُستبدل الـ directive `@@parent` بمحتوى الـ layout عند عمل render للـ view.

> [!NOTE]
> على خلاف المثال السابق، ينتهي هذا القسم `sidebar` بـ`@endsection` بدلًا من `@show`. فالـ directive `@endsection` يعرّف القسم فقط، بينما يعرّف `@show` القسم **ويعرضه فورًا**.

يقبل الـ directive `@yield` أيضًا قيمة افتراضية في معامله (parameter) الثاني. وستُعرض هذه القيمة إذا كان القسم المعروض غير معرَّف:

```blade
@yield('content', 'Default content')
```

<a name="forms"></a>
## النماذج

<a name="csrf-field"></a>
### حقل CSRF

كلما عرّفت نموذج HTML في تطبيقك، ينبغي أن تضمّن فيه حقلًا مخفيًا لـ CSRF token حتى يتمكن الـ middleware الخاص بـ[حماية CSRF](/docs/{{version}}/csrf) من التحقق (validation) من الطلب (request). يمكنك استخدام الـ directive `@csrf` لتوليد حقل الـ token:

```blade
<form method="POST" action="/profile">
    @csrf

    ...
</form>
```

<a name="method-field"></a>
### حقل طريقة HTTP

بما أن نماذج HTML لا تستطيع إرسال طلبات (request) `PUT` أو `PATCH` أو `DELETE`، فستحتاج إلى إضافة حقل مخفي باسم `_method` لانتحال طرق HTTP (HTTP method) هذه. ويمكن للـ directive `@method` إنشاء هذا الحقل لك:

```blade
<form action="/foo/bar" method="POST">
    @method('PUT')

    ...
</form>
```

<a name="validation-errors"></a>
### أخطاء التحقق من الصحة

يمكن استخدام الـ directive `@error` للتحقق سريعًا مما إذا كانت [رسائل أخطاء التحقق من الصحة (validation)](/docs/{{version}}/validation#quick-displaying-the-validation-errors) موجودة لسمة (attribute) معيّنة. وداخل الـ directive `@error`، يمكنك طباعة المتغير `$message` لعرض رسالة الخطأ:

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

بما أن الـ directive `@error` يُصرَّف (compile) إلى عبارة «if»، فيمكنك استخدام الـ directive `@else` لعرض محتوى عندما لا يوجد خطأ للسمة:

```blade
<!-- /resources/views/auth.blade.php -->

<label for="email">Email address</label>

<input
    id="email"
    type="email"
    class="@error('email') is-invalid @else is-valid @enderror"
/>
```

يمكنك تمرير [اسم error bag محدد](/docs/{{version}}/validation#named-error-bags) معاملًا (parameter) ثانيًا إلى الـ directive `@error` لجلب رسائل أخطاء التحقق من الصحة في الصفحات التي تحتوي على عدة نماذج:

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
## الـ stacks

يتيح لك Blade الدفع إلى stacks مسمّاة يمكن عرضها في مكان آخر ضمن view أو layout آخر. وقد يكون ذلك مفيدًا خصوصًا لتحديد أي مكتبات JavaScript تحتاج إليها الـ views الابنة (child):

```blade
@push('scripts')
    <script src="/example.js"></script>
@endpush
```

وإذا أردت استخدام `@push` لدفع محتوى عندما تكون نتيجة تعبير منطقي (boolean) معيّن `true`، فيمكنك استخدام الـ directive `@pushIf`:

```blade
@pushIf($shouldPush, 'scripts')
    <script src="/example.js"></script>
@endPushIf
```

يمكنك الدفع إلى الـ stack أي عدد من المرات حسب الحاجة. ولعرض محتوى الـ stack كاملًا، مرّر اسم الـ stack إلى الـ directive `@stack`:

```blade
<head>
    <!-- Head Contents -->

    @stack('scripts')
</head>
```

يعمل الـ directive `@stack` render للمحتوى الذي دُفع إلى الـ stack لحظة الوصول إليه. أما المحتوى الذي يُدفع بعد ذلك، مثل المحتوى القادم من component يُعرض أسفل الـ directive `@stack` في component الـ layout نفسه، فلن يُضمَّن. وإذا احتجت إلى الدفع من components كهذه، فضع الـ directive `@stack` بعدها، مثلًا في نهاية الوسم `<body>`.

وإذا أردت إضافة محتوى إلى بداية الـ stack، فعليك استخدام الـ directive `@prepend`:

```blade
@push('scripts')
    This will be second...
@endpush

// Later...

@prepend('scripts')
    This will be first...
@endprepend
```

يمكن استخدام الـ directive `@hasstack` لمعرفة ما إذا كان الـ stack فارغًا:

```blade
@hasstack('list')
    <ul>
        @stack('list')
    </ul>
@endif
```

<a name="service-injection"></a>
## حقن الخدمات

يمكن استخدام الـ directive `@inject` لجلب خدمة من [الـ service container](/docs/{{version}}/container) في Laravel. الوسيط (argument) الأول الممرَّر إلى `@inject` هو اسم المتغير (variable) الذي ستوضع فيه الخدمة، بينما الوسيط الثاني هو اسم الصنف (class) أو الواجهة (interface) الخاص بالخدمة التي تريد استخراجها:

```blade
@inject('metrics', 'App\Services\MetricsService')

<div>
    Monthly Revenue: {{ $metrics->monthlyRevenue() }}.
</div>
```

<a name="rendering-inline-blade-templates"></a>
## عمل render للـ Blade templates المضمَّنة

قد تحتاج أحيانًا إلى تحويل سلسلة نصية (string) خام لـ Blade template إلى HTML صالح. يمكنك تحقيق ذلك باستخدام الدالة `render` التي يوفّرها الـ facade `Blade`. تقبل الدالة `render` السلسلة النصية لـ Blade template ومصفوفة (array) اختيارية من البيانات لتزويد الـ template بها:

```php
use Illuminate\Support\Facades\Blade;

return Blade::render('Hello, {{ $name }}', ['name' => 'Julian Bashir']);
```

يعمل Laravel render للـ Blade templates المضمَّنة بكتابتها في المجلد `storage/framework/views`. وإذا أردت أن يزيل Laravel هذه الملفات المؤقتة بعد عمل render لـ Blade template، فيمكنك تمرير الوسيط `deleteCachedView` إلى الدالة:

```php
return Blade::render(
    'Hello, {{ $name }}',
    ['name' => 'Julian Bashir'],
    deleteCachedView: true
);
```

> [!WARNING]
> تُصرَّف (compile) السلسلة النصية للـ template الممرَّرة إلى الدالة `render` وتُنفَّذ بوصفها Blade، لذا قد يتيح المحتوى المحقون تنفيذ شيفرة عن بُعد. لا تبنِ الـ template أبدًا من بيانات غير موثوقة. بدلًا من ذلك، مرّر البيانات باستخدام الوسيط (argument) الثاني للدالة واعرضها باستخدام صياغة (syntax) `{{ }}` المهرِّبة في Blade.

<a name="rendering-blade-fragments"></a>
## عمل render لمقاطع Blade

عند استخدام أطر عمل (framework) الـ frontend مثل [Turbo](https://turbo.hotwired.dev/) و[htmx](https://htmx.org/)، قد تحتاج أحيانًا إلى إرجاع جزء فقط من Blade template ضمن استجابة (response) HTTP. تتيح لك «مقاطع» (fragment) Blade فعل ذلك تمامًا. للبدء، ضع جزءًا من Blade template بين الـ directives `@fragment` و`@endfragment`:

```blade
@fragment('user-list')
    <ul>
        @foreach ($users as $user)
            <li>{{ $user->name }}</li>
        @endforeach
    </ul>
@endfragment
```

ثم، عند عمل render للـ view الذي يستخدم هذا الـ template، يمكنك استدعاء الدالة `fragment` لتحديد أن المقطع المحدد وحده هو ما يجب تضمينه في استجابة HTTP الصادرة:

```php
return view('dashboard', ['users' => $users])->fragment('user-list');
```

تتيح لك الدالة `fragmentIf` إرجاع مقطع من view بشكل شرطي بناءً على شرط معيّن. وإلا فسيُرجَع الـ view كاملًا:

```php
return view('dashboard', ['users' => $users])
    ->fragmentIf($request->hasHeader('HX-Request'), 'user-list');
```

تتيح لك الدالتان `fragments` و`fragmentsIf` إرجاع عدة مقاطع من الـ view في الاستجابة. وستُدمج المقاطع معًا بعضها خلف بعض:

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

يتيح لك Blade تعريف directives مخصصة باستخدام الدالة `directive`. وعندما يصادف مصرِّف Blade (compiler) الـ directive المخصص، فإنه يستدعي الـ callback المعطى ويمرّر إليه التعبير (expression) الذي يحتويه الـ directive.

ينشئ المثال التالي الـ directive `@datetime($var)` الذي ينسّق المتغير `$var` المعطى، والذي ينبغي أن يكون نسخة (instance) من `DateTime`:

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

كما ترى، سنربط الدالة `format` بأي تعبير يُمرَّر إلى الـ directive. لذا ستكون شيفرة PHP النهائية التي يولّدها هذا الـ directive في هذا المثال:

```php
<?php echo ($var)->format('m/d/Y H:i'); ?>
```

> [!WARNING]
> بعد تحديث منطق Blade directive، ستحتاج إلى حذف جميع الـ Blade views المحفوظة في الـ cache. ويمكن إزالة الـ Blade views المحفوظة في الـ cache باستخدام أمر Artisan المسمى `view:clear`.

<a name="custom-echo-handlers"></a>
### معالجات الطباعة المخصصة

إذا حاولت «طباعة» كائن (object) باستخدام Blade، فستُستدعى الدالة `__toString` في الكائن. والدالة [__toString](https://www.php.net/manual/en/language.oop5.magic.php#object.tostring) هي إحدى «الدوال السحرية» المضمَّنة في PHP. لكنك قد لا تتحكم أحيانًا في الدالة `__toString` في صنف (class) معيّن، كأن ينتمي الصنف الذي تتعامل معه إلى مكتبة تابعة لجهة خارجية.

في هذه الحالات، يتيح لك Blade تسجيل معالج طباعة مخصص لذلك النوع من الكائنات. ولتحقيق ذلك، ينبغي أن تستدعي الدالة `stringable` في Blade. تقبل الدالة `stringable` closure. وينبغي أن يحدّد هذا الـ closure النوع (type-hint) الخاص بالكائن الذي يعمل render له. وعادةً ما ينبغي استدعاء الدالة `stringable` داخل الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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

بعد تعريف معالج الطباعة المخصص، يمكنك ببساطة طباعة الكائن في Blade template:

```blade
Cost: {{ $money }}
```

<a name="custom-if-statements"></a>
### عبارات if المخصصة

تكون برمجة directive مخصص أحيانًا أكثر تعقيدًا من اللازم عند تعريف عبارات شرطية مخصصة بسيطة. ولهذا السبب، يوفّر Blade الدالة `Blade::if` التي تتيح لك تعريف directives شرطية مخصصة بسرعة باستخدام الـ closures. فمثلًا، لنعرّف شرطًا مخصصًا يتحقق من الـ disk الافتراضي المعدّ للتطبيق. يمكننا فعل ذلك في الدالة `boot` في `AppServiceProvider`:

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

بعد تعريف الشرط المخصص، يمكنك استخدامه داخل الـ templates:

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
