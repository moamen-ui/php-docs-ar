# الواجهة الأمامية

- [مقدمة](#introduction)
- [استخدام PHP](#using-php)
    - [PHP وBlade](#php-and-blade)
    - [Livewire](#livewire)
    - [حزم البداية](#php-starter-kits)
- [استخدام React أو Svelte أو Vue](#using-react-svelte-or-vue)
    - [Inertia](#inertia)
    - [حزم البداية](#inertia-starter-kits)
- [تحزيم الأصول](#bundling-assets)

<a name="introduction"></a>
## مقدمة

Laravel هو إطار عمل (framework) للواجهة الخلفية، ويوفّر جميع الميزات التي تحتاج إليها لبناء تطبيقات الويب الحديثة، مثل [التوجيه](/docs/{{version}}/routing) و[التحقق من الصحة](/docs/{{version}}/validation) و[التخزين المؤقت](/docs/{{version}}/cache) و[قوائم الانتظار](/docs/{{version}}/queues) و[تخزين الملفات](/docs/{{version}}/filesystem) وغيرها. ومع ذلك، نرى أن من المهم أن نقدّم للمطوّرين تجربة متكاملة وأنيقة تشمل الواجهتين الخلفية والأمامية، بما في ذلك طرق قوية لبناء الواجهة الأمامية لتطبيقك.

هناك طريقتان رئيسيتان لتطوير الواجهة الأمامية عند بناء تطبيق باستخدام Laravel، ويعتمد اختيارك بينهما على ما إذا كنت تريد بناء الواجهة الأمامية باستخدام PHP أو باستخدام أطر عمل JavaScript مثل React وSvelte وVue. سنناقش كلا الخيارين أدناه لتتمكن من اتخاذ قرار مدروس بشأن أنسب طريقة لتطوير الواجهة الأمامية لتطبيقك.

<a name="using-php"></a>
## استخدام PHP

<a name="php-and-blade"></a>
### PHP وBlade

في الماضي، كانت معظم تطبيقات PHP تصيّر HTML للمتصفح باستخدام قوالب HTML بسيطة تتخللها عبارات `echo` الخاصة بـPHP، وهي تعرض بيانات جُلبت من قاعدة البيانات أثناء الطلب:

```blade
<div>
    <?php foreach ($users as $user): ?>
        Hello, <?php echo $user->name; ?> <br />
    <?php endforeach; ?>
</div>
```

في Laravel، لا يزال بالإمكان تصيير HTML بهذه الطريقة باستخدام [العروض (views)](/docs/{{version}}/views) و[Blade](/docs/{{version}}/blade). Blade لغة قوالب خفيفة جدًا، توفّر صياغة قصيرة ومريحة لعرض البيانات والتكرار عليها وغير ذلك:

```blade
<div>
    @foreach ($users as $user)
        Hello, {{ $user->name }} <br />
    @endforeach
</div>
```

عند بناء التطبيقات بهذه الطريقة، تتلقى عمليات إرسال النماذج وتفاعلات الصفحة الأخرى عادةً مستند HTML جديدًا كليًا من الخادم، ويعيد المتصفح تصيير الصفحة بأكملها. وحتى اليوم، قد تناسب هذه الطريقة تطبيقات كثيرة تمامًا، فتُبنى واجهاتها الأمامية بقوالب Blade بسيطة.

<a name="growing-expectations"></a>
#### توقعات متزايدة

لكن مع نضج توقعات المستخدمين من تطبيقات الويب، وجد كثير من المطوّرين أنهم بحاجة إلى بناء واجهات أمامية أكثر ديناميكية، بتفاعلات أكثر سلاسة. ولهذا السبب، يختار بعض المطوّرين بناء الواجهة الأمامية لتطبيقهم باستخدام أطر عمل JavaScript مثل React وSvelte وVue.

وطوّر آخرون، ممن يفضّلون البقاء مع لغة الواجهة الخلفية التي يرتاحون إليها، حلولًا تتيح بناء واجهات مستخدم لتطبيقات ويب حديثة مع الاعتماد أساسًا على لغة الواجهة الخلفية التي اختاروها. ففي منظومة [Rails](https://rubyonrails.org/) مثلًا، أدى ذلك إلى ظهور مكتبات مثل [Turbo](https://turbo.hotwired.dev/) و[Hotwire](https://hotwired.dev/) و[Stimulus](https://stimulus.hotwired.dev/).

وفي منظومة Laravel، أدت الحاجة إلى إنشاء واجهات أمامية حديثة وديناميكية باستخدام PHP أساسًا إلى ظهور [Laravel Livewire](https://livewire.laravel.com) و[Alpine.js](https://alpinejs.dev/).

<a name="livewire"></a>
### Livewire

[Laravel Livewire](https://livewire.laravel.com) إطار عمل لبناء واجهات أمامية مدعومة بـLaravel، تبدو ديناميكية وحديثة وحيّة تمامًا مثل الواجهات المبنية بأطر عمل JavaScript الحديثة كـReact وSvelte وVue.

عند استخدام Livewire، تنشئ «مكوّنات» Livewire تصيّر جزءًا مستقلًا من واجهة المستخدم، وتتيح توابع وبيانات يمكن استدعاؤها والتفاعل معها من الواجهة الأمامية لتطبيقك. فعلى سبيل المثال، قد يبدو مكوّن «عدّاد» بسيط على النحو التالي:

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

كما ترى، يتيح لك Livewire كتابة سمات HTML جديدة مثل `wire:click` تربط الواجهة الأمامية لتطبيق Laravel بواجهته الخلفية. كما يمكنك عرض الحالة الحالية للمكوّن باستخدام تعبيرات Blade بسيطة.

بالنسبة إلى كثيرين، غيّر Livewire تطوير الواجهات الأمامية مع Laravel جذريًا، إذ يتيح لهم البقاء ضمن بيئة Laravel المريحة أثناء بناء تطبيقات ويب حديثة وديناميكية. وعادةً ما يستخدم المطوّرون الذين يعتمدون Livewire مكتبة [Alpine.js](https://alpinejs.dev/) أيضًا لإضافة «لمسات» من JavaScript إلى الواجهة الأمامية في المواضع التي تحتاج إليه فقط، مثل تصيير نافذة حوار.

إذا كنت جديدًا على Laravel، فنوصيك بأن تتعرف أولًا على الاستخدام الأساسي لـ[العروض (views)](/docs/{{version}}/views) و[Blade](/docs/{{version}}/blade). ثم راجع [توثيق Laravel Livewire](https://livewire.laravel.com/docs) الرسمي لتتعلم كيف ترتقي بتطبيقك بمكوّنات Livewire التفاعلية.

<a name="php-starter-kits"></a>
### حزم البداية

إذا أردت بناء الواجهة الأمامية باستخدام PHP وLivewire، فيمكنك الاستفادة من [حزمة البداية الخاصة بـLivewire](/docs/{{version}}/starter-kits) لتسريع بدء تطوير تطبيقك.

<a name="using-react-svelte-or-vue"></a>
## استخدام React أو Svelte أو Vue

مع أن بناء واجهات أمامية حديثة ممكن باستخدام Laravel وLivewire، لا يزال كثير من المطوّرين يفضّلون الاستفادة من قوة إطار عمل JavaScript مثل React أو Svelte أو Vue. فهذا يتيح لهم الاستفادة من المنظومة الغنية لحزم JavaScript وأدواتها المتاحة عبر NPM.

لكن من دون أدوات إضافية، سيضعنا الجمع بين Laravel وReact أو Svelte أو Vue أمام مشكلات معقدة متنوعة، مثل التوجيه من جهة العميل وتعبئة البيانات (data hydration) والمصادقة. وغالبًا ما يُبسَّط التوجيه من جهة العميل باستخدام أطر عمل React / Svelte / Vue التي تفرض أسلوبًا محددًا (opinionated) مثل [Next](https://nextjs.org/) و[Nuxt](https://nuxt.com/)، إلا أن تعبئة البيانات والمصادقة تبقيان مشكلتين معقدتين ومرهقتين عند الجمع بين إطار عمل خلفي مثل Laravel وهذه الأطر الأمامية.

إضافة إلى ذلك، يجد المطوّرون أنفسهم مضطرين إلى صيانة مستودعين برمجيين منفصلين، وغالبًا ما يحتاجون إلى تنسيق الصيانة والإصدارات والنشر في كليهما. ومع أن هذه المشكلات ليست مستعصية، فإننا لا نعتقد أن هذه طريقة منتجة أو ممتعة لتطوير التطبيقات.

<a name="inertia"></a>
### Inertia

لحسن الحظ، يجمع لك Laravel أفضل ما في الطريقتين. يسدّ [Inertia](https://inertiajs.com) الفجوة بين تطبيق Laravel وواجهتك الأمامية الحديثة المبنية بـReact أو Svelte أو Vue، فيتيح لك بناء واجهات أمامية حديثة متكاملة باستخدام React أو Svelte أو Vue، مع الاستفادة من مسارات Laravel ومتحكّماته في التوجيه وتعبئة البيانات والمصادقة، وكل ذلك داخل مستودع برمجي واحد. وبهذه الطريقة يمكنك التمتع بكامل قوة Laravel وReact / Svelte / Vue دون أن تقيّد إمكانيات أي منهما.

بعد تثبيت Inertia في تطبيق Laravel، ستكتب المسارات والمتحكّمات كالمعتاد. لكن بدلًا من إرجاع قالب Blade من المتحكّم، سترجع صفحة Inertia:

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

تقابل صفحة Inertia مكوّن React أو Svelte أو Vue، وتُخزَّن عادةً في المجلد `resources/js/pages` من تطبيقك. وتُستخدم البيانات الممرَّرة إلى الصفحة عبر التابع `Inertia::render` لتعبئة «خصائص» (props) مكوّن الصفحة:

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

كما ترى، يتيح لك Inertia الاستفادة من كامل قوة React أو Svelte أو Vue عند بناء الواجهة الأمامية، ويوفّر في الوقت نفسه جسرًا خفيفًا بين واجهتك الخلفية المدعومة بـLaravel وواجهتك الأمامية المدعومة بـJavaScript.

#### التصيير من جهة الخادم

إذا كان ترددك في اعتماد Inertia سببه أن تطبيقك يحتاج إلى التصيير من جهة الخادم (server-side rendering)، فلا داعي للقلق. يوفّر Inertia [دعمًا للتصيير من جهة الخادم](https://inertiajs.com/server-side-rendering). وعند نشر تطبيقك عبر [Laravel Cloud](https://cloud.laravel.com) أو [Laravel Forge](https://forge.laravel.com)، يصبح ضمان بقاء عملية التصيير من جهة الخادم الخاصة بـInertia قيد التشغيل دائمًا أمرًا سهلًا جدًا.

<a name="inertia-starter-kits"></a>
### حزم البداية

إذا أردت بناء الواجهة الأمامية باستخدام Inertia وReact / Svelte / Vue، فيمكنك الاستفادة من [حزم البداية للتطبيقات بـReact أو Svelte أو Vue](/docs/{{version}}/starter-kits) لتسريع بدء تطوير تطبيقك. وتهيّئ جميع حزم البداية هذه تدفق المصادقة في الواجهتين الخلفية والأمامية باستخدام Inertia وReact / Svelte / Vue و[Tailwind](https://tailwindcss.com) و[Vite](https://vitejs.dev)، لتتمكن من البدء في بناء فكرتك الكبيرة التالية.

<a name="bundling-assets"></a>
## تحزيم الأصول

سواء اخترت تطوير الواجهة الأمامية باستخدام Blade وLivewire أو باستخدام React / Svelte / Vue وInertia، فمن المرجح أنك ستحتاج إلى تحزيم ملفات CSS الخاصة بتطبيقك في أصول (assets) جاهزة لبيئة الإنتاج. وبالطبع، إذا اخترت بناء الواجهة الأمامية بـReact أو Svelte أو Vue، فستحتاج أيضًا إلى تحزيم مكوّناتك في أصول JavaScript جاهزة للمتصفح.

افتراضيًا، يستخدم Laravel أداة [Vite](https://vitejs.dev) لتحزيم الأصول. يوفّر Vite أوقات بناء فائقة السرعة، واستبدالًا شبه لحظي للوحدات (Hot Module Replacement أو HMR) أثناء التطوير المحلي. وفي جميع تطبيقات Laravel الجديدة، بما فيها تلك التي تستخدم [حزم البداية](/docs/{{version}}/starter-kits)، ستجد الملف `vite.config.js` الذي يحمّل إضافة Laravel Vite الخفيفة التي تجعل استخدام Vite مع تطبيقات Laravel ممتعًا.

أسرع طريقة للبدء مع Laravel وVite هي بدء تطوير تطبيقك باستخدام [حزم بداية التطبيقات لدينا](/docs/{{version}}/starter-kits)، التي تسرّع بدء تطبيقك بتوفير هيكل المصادقة للواجهتين الأمامية والخلفية.

> [!NOTE]
> لمزيد من التفاصيل حول استخدام Vite مع Laravel، راجع [التوثيق المخصص لتحزيم الأصول وتصريفها](/docs/{{version}}/vite).
