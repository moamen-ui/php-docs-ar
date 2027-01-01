# الـ frontend

- [مقدمة](#introduction)
- [استخدام PHP](#using-php)
    - [PHP وBlade](#php-and-blade)
    - [Livewire](#livewire)
    - [الـ starter kits](#php-starter-kits)
- [استخدام React أو Svelte أو Vue](#using-react-svelte-or-vue)
    - [Inertia](#inertia)
    - [الـ starter kits](#inertia-starter-kits)
- [الـ bundling للأصول](#bundling-assets)

<a name="introduction"></a>
## مقدمة

Laravel هو إطار عمل (framework) للـ backend، ويوفّر جميع الميزات التي تحتاج إليها لبناء تطبيقات الويب الحديثة، مثل [الـ routing](/docs/{{version}}/routing) و[التحقق (validation)](/docs/{{version}}/validation) و[الـ caching](/docs/{{version}}/cache) و[الـ queues](/docs/{{version}}/queues) و[تخزين الملفات](/docs/{{version}}/filesystem) وغيرها. ومع ذلك، نرى أن من المهم أن نقدّم للمطوّرين تجربة متكاملة وأنيقة تشمل الـ backend والـ frontend، بما في ذلك طرق قوية لبناء الـ frontend لتطبيقك.

هناك طريقتان رئيسيتان لتطوير الـ frontend عند بناء تطبيق باستخدام Laravel، ويعتمد اختيارك بينهما على ما إذا كنت تريد بناء الـ frontend باستخدام PHP أو باستخدام أطر عمل JavaScript مثل React وSvelte وVue. سنناقش كلا الخيارين أدناه لتتمكن من اتخاذ قرار مدروس بشأن أنسب طريقة لتطوير الـ frontend لتطبيقك.

<a name="using-php"></a>
## استخدام PHP

<a name="php-and-blade"></a>
### PHP وBlade

في الماضي، كانت معظم تطبيقات PHP تعمل render لـ HTML للمتصفح باستخدام HTML templates بسيطة تتخللها عبارات `echo` الخاصة بـ PHP، وهي تعرض بيانات جُلبت من قاعدة البيانات أثناء الطلب (request):

```blade
<div>
    <?php foreach ($users as $user): ?>
        Hello, <?php echo $user->name; ?> <br />
    <?php endforeach; ?>
</div>
```

في Laravel، لا يزال بالإمكان عمل render لـ HTML بهذه الطريقة باستخدام الـ [views](/docs/{{version}}/views) و[Blade](/docs/{{version}}/blade). Blade لغة templating خفيفة جدًا، توفّر صياغة (syntax) قصيرة ومريحة لعرض البيانات والتكرار عليها وغير ذلك:

```blade
<div>
    @foreach ($users as $user)
        Hello, {{ $user->name }} <br />
    @endforeach
</div>
```

عند بناء التطبيقات بهذه الطريقة، تتلقى عمليات إرسال النماذج وتفاعلات الصفحة الأخرى عادةً مستند HTML جديدًا كليًا من الخادم (server)، ويعيد المتصفح عمل render للصفحة بأكملها. وحتى اليوم، قد تناسب هذه الطريقة تطبيقات كثيرة تمامًا، فتُبنى الـ frontends الخاصة بها بـ Blade templates بسيطة.

<a name="growing-expectations"></a>
#### توقعات متزايدة

لكن مع نضج توقعات المستخدمين من تطبيقات الويب، وجد كثير من المطوّرين أنهم بحاجة إلى بناء frontends أكثر ديناميكية، بتفاعلات أكثر سلاسة. ولهذا السبب، يختار بعض المطوّرين بناء الـ frontend لتطبيقهم باستخدام أطر عمل (framework) JavaScript مثل React وSvelte وVue.

وطوّر آخرون، ممن يفضّلون البقاء مع لغة الـ backend التي يرتاحون إليها، حلولًا تتيح بناء واجهات مستخدم لتطبيقات ويب حديثة مع الاعتماد أساسًا على لغة الـ backend التي اختاروها. ففي منظومة [Rails](https://rubyonrails.org/) مثلًا، أدى ذلك إلى ظهور مكتبات مثل [Turbo](https://turbo.hotwired.dev/) و[Hotwire](https://hotwired.dev/) و[Stimulus](https://stimulus.hotwired.dev/).

وفي منظومة Laravel، أدت الحاجة إلى إنشاء frontends حديثة وديناميكية باستخدام PHP أساسًا إلى ظهور [Laravel Livewire](https://livewire.laravel.com) و[Alpine.js](https://alpinejs.dev/).

<a name="livewire"></a>
### Livewire

[Laravel Livewire](https://livewire.laravel.com) إطار عمل (framework) لبناء frontends مدعومة بـ Laravel، تبدو ديناميكية وحديثة وحيّة تمامًا مثل الـ frontends المبنية بأطر عمل JavaScript الحديثة كـ React وSvelte وVue.

عند استخدام Livewire، تنشئ «components» في Livewire تعمل render لجزء مستقل من واجهة المستخدم، وتتيح دوال الصنف (method) وبيانات يمكن استدعاؤها والتفاعل معها من الـ frontend لتطبيقك. فعلى سبيل المثال، قد يبدو component «عدّاد» بسيط على النحو التالي:

```php
<?php

use Livewire\Component;

new class extends Component
{
    public $count = 0;

    public function increment()
    {
        $this->count++;
    }
};
?>

<div>
    <button wire:click="increment">+</button>
    <h1>{{ $count }}</h1>
</div>

```

كما ترى، يتيح لك Livewire كتابة سمات (attribute) HTML جديدة مثل `wire:click` تربط الـ frontend والـ backend في تطبيق Laravel. كما يمكنك عرض الحالة (state) الحالية للـ component باستخدام تعبيرات (expression) Blade بسيطة.

بالنسبة إلى كثيرين، غيّر Livewire تطوير الـ frontends مع Laravel جذريًا، إذ يتيح لهم البقاء ضمن بيئة Laravel المريحة أثناء بناء تطبيقات ويب حديثة وديناميكية. وعادةً ما يستخدم المطوّرون الذين يعتمدون Livewire مكتبة [Alpine.js](https://alpinejs.dev/) أيضًا لإضافة «لمسات» من JavaScript إلى الـ frontend في المواضع التي تحتاج إليه فقط، مثل عمل render لنافذة حوار.

إذا كنت جديدًا على Laravel، فنوصيك بأن تتعرف أولًا على الاستخدام الأساسي للـ [views](/docs/{{version}}/views) و[Blade](/docs/{{version}}/blade). ثم راجع [توثيق Laravel Livewire](https://livewire.laravel.com/docs) الرسمي لتتعلم كيف ترتقي بتطبيقك بالـ components التفاعلية في Livewire.

<a name="php-starter-kits"></a>
### الـ starter kits

إذا أردت بناء الـ frontend باستخدام PHP وLivewire، فيمكنك الاستفادة من [الـ starter kit الخاص بـ Livewire](/docs/{{version}}/starter-kits) لتسريع بدء تطوير تطبيقك.

<a name="using-react-svelte-or-vue"></a>
## استخدام React أو Svelte أو Vue

مع أن بناء واجهات أمامية حديثة ممكن باستخدام Laravel وLivewire، لا يزال كثير من المطوّرين يفضّلون الاستفادة من قوة إطار عمل (framework) JavaScript مثل React أو Svelte أو Vue. فهذا يتيح لهم الاستفادة من المنظومة الغنية لـ JavaScript packages وأدواتها المتاحة عبر NPM.

لكن من دون أدوات إضافية، سيضعنا الجمع بين Laravel وReact أو Svelte أو Vue أمام مشكلات معقدة متنوعة، مثل الـ routing من جهة العميل (client) والـ data hydration والمصادقة (authentication). وغالبًا ما يُبسَّط الـ routing من جهة العميل باستخدام أطر عمل React / Svelte / Vue التي تفرض أسلوبًا محددًا (opinionated) مثل [Next](https://nextjs.org/) و[Nuxt](https://nuxt.com/)، إلا أن الـ data hydration والمصادقة تبقيان مشكلتين معقدتين ومرهقتين عند الجمع بين إطار عمل للـ backend مثل Laravel وأطر عمل الـ frontend هذه.

إضافة إلى ذلك، يجد المطوّرون أنفسهم مضطرين إلى صيانة مستودعين برمجيين منفصلين، وغالبًا ما يحتاجون إلى تنسيق الصيانة والإصدارات والنشر في كليهما. ومع أن هذه المشكلات ليست مستعصية، فإننا لا نعتقد أن هذه طريقة منتجة أو ممتعة لتطوير التطبيقات.

<a name="inertia"></a>
### Inertia

لحسن الحظ، يجمع لك Laravel أفضل ما في الطريقتين. يسدّ [Inertia](https://inertiajs.com) الفجوة بين تطبيق Laravel والـ frontend الحديث المبني بـ React أو Svelte أو Vue، فيتيح لك بناء frontends حديثة متكاملة باستخدام React أو Svelte أو Vue، مع الاستفادة من الـ routes والـ controllers في Laravel من أجل الـ routing والـ data hydration والمصادقة (authentication)، وكل ذلك داخل مستودع برمجي واحد. وبهذه الطريقة يمكنك التمتع بكامل قوة Laravel وReact / Svelte / Vue دون أن تقيّد إمكانيات أي منهما.

بعد تثبيت Inertia في تطبيق Laravel، ستكتب الـ routes والـ controllers كالمعتاد. لكن بدلًا من إرجاع Blade template من الـ controller، سترجع صفحة Inertia:

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    /**
     * Show the profile for a given user.
     */
    public function show(string $id): Response
    {
        return Inertia::render('users/show', [
            'user' => User::findOrFail($id)
        ]);
    }
}
```

تقابل صفحة Inertia الـ component في React أو Svelte أو Vue، وتُخزَّن عادةً في المجلد `resources/js/pages` من تطبيقك. وتُستخدم البيانات الممرَّرة إلى الصفحة عبر الدالة `Inertia::render` لعمل hydrate للـ props في الـ component الخاص بالصفحة:

```jsx
import Layout from '@/layouts/authenticated';
import { Head } from '@inertiajs/react';

export default function Show({ user }) {
    return (
        <Layout>
            <Head title="Welcome" />
            <h1>Welcome</h1>
            <p>Hello {user.name}, welcome to Inertia.</p>
        </Layout>
    )
}
```

كما ترى، يتيح لك Inertia الاستفادة من كامل قوة React أو Svelte أو Vue عند بناء الـ frontend، ويوفّر في الوقت نفسه جسرًا خفيفًا بين الـ backend المدعوم بـ Laravel والـ frontend المدعوم بـ JavaScript.

#### الـ server-side rendering

إذا كان ترددك في اعتماد Inertia سببه أن تطبيقك يحتاج إلى الـ server-side rendering، فلا داعي للقلق. يوفّر Inertia [دعمًا للـ server-side rendering](https://inertiajs.com/server-side-rendering). وعند نشر تطبيقك عبر [Laravel Cloud](https://cloud.laravel.com) أو [Laravel Forge](https://forge.laravel.com)، يصبح ضمان بقاء عملية الـ server-side rendering الخاصة بـ Inertia قيد التشغيل دائمًا أمرًا سهلًا جدًا.

<a name="inertia-starter-kits"></a>
### الـ starter kits

إذا أردت بناء الـ frontend باستخدام Inertia وReact / Svelte / Vue، فيمكنك الاستفادة من [الـ starter kits للتطبيقات بـ React أو Svelte أو Vue](/docs/{{version}}/starter-kits) لتسريع بدء تطوير تطبيقك. وتهيّئ جميع الـ starter kits هذه تدفق المصادقة (authentication) في الـ backend والـ frontend باستخدام Inertia وReact / Svelte / Vue و[Tailwind](https://tailwindcss.com) و[Vite](https://vitejs.dev)، لتتمكن من البدء في بناء فكرتك الكبيرة التالية.

<a name="bundling-assets"></a>
## الـ bundling للأصول

سواء اخترت تطوير الـ frontend باستخدام Blade وLivewire أو باستخدام React / Svelte / Vue وInertia، فمن المرجح أنك ستحتاج إلى عمل bundle لملفات CSS الخاصة بتطبيقك في أصول (asset) جاهزة لبيئة الإنتاج. وبالطبع، إذا اخترت بناء الـ frontend بـ React أو Svelte أو Vue، فستحتاج أيضًا إلى عمل bundle للـ components في أصول JavaScript جاهزة للمتصفح.

افتراضيًا، يستخدم Laravel أداة [Vite](https://vitejs.dev) لعمل bundle للأصول. يوفّر Vite أوقات بناء فائقة السرعة، والـ Hot Module Replacement (HMR) شبه اللحظي أثناء التطوير المحلي. وفي جميع تطبيقات Laravel الجديدة، بما فيها تلك التي تستخدم [الـ starter kits](/docs/{{version}}/starter-kits)، ستجد الملف `vite.config.js` الذي يحمّل الـ plugin الخفيف الخاص بـ Laravel Vite، وهو الـ plugin الذي يجعل استخدام Vite مع تطبيقات Laravel ممتعًا.

أسرع طريقة للبدء مع Laravel وVite هي بدء تطوير تطبيقك باستخدام [الـ starter kits للتطبيقات لدينا](/docs/{{version}}/starter-kits)، التي تسرّع بدء تطبيقك بتوفير هيكل المصادقة (authentication) للـ frontend والـ backend.

> [!NOTE]
> لمزيد من التفاصيل حول استخدام Vite مع Laravel، راجع [التوثيق المخصص لعمل bundle للأصول وتصريفها (compile)](/docs/{{version}}/vite).
