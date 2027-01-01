# الـ starter kits

- [مقدمة](#introduction)
- [إنشاء تطبيق باستخدام starter kit](#creating-an-application)
- [الـ starter kits المتاحة](#available-starter-kits)
    - [React](#react)
    - [Svelte](#svelte)
    - [Vue](#vue)
    - [Livewire](#livewire)
    - [Agent Kit](#agent-kit)
- [تخصيص الـ starter kit](#starter-kit-customization)
    - [React](#react-customization)
    - [Svelte](#svelte-customization)
    - [Vue](#vue-customization)
    - [Livewire](#livewire-customization)
- [المصادقة](#authentication)
    - [تفعيل الميزات وتعطيلها](#enabling-and-disabling-features)
    - [تخصيص إنشاء المستخدم وإعادة تعيين كلمة المرور](#customizing-actions)
    - [المصادقة الثنائية](#two-factor-authentication)
    - [مفاتيح المرور](#passkeys)
    - [الـ rate limiting](#rate-limiting)
- [الفرق](#teams)
- [مصادقة WorkOS AuthKit](#workos)
    - [إعداد الـ WorkOS starter kit](#configuring-your-workos-starter-kit)
- [Inertia SSR](#inertia-ssr)
- [الـ starter kits التي يصونها المجتمع](#community-maintained-starter-kits)
- [الأسئلة الشائعة](#faqs)

<a name="introduction"></a>
## مقدمة

لمنحك انطلاقة سريعة في بناء تطبيق Laravel الجديد، يسعدنا أن نقدّم [الـ application starter kits](https://laravel.com/starter-kits). تمنحك هذه الـ starter kits انطلاقة سريعة في بناء تطبيق Laravel القادم، وتتضمن الـ routes والـ controllers والـ views التي تحتاج إليها لتسجيل مستخدمي تطبيقك ومصادقتهم. وتستخدم الـ starter kits [Laravel Fortify](/docs/{{version}}/fortify) لتوفير المصادقة (authentication).

ومع أنك مرحَّب بك في استخدام هذه الـ starter kits، فإنها ليست إلزامية. يمكنك بناء تطبيقك الخاص من الصفر ببساطة عبر تثبيت نسخة جديدة من Laravel. وفي الحالتين، نحن على ثقة بأنك ستبني شيئًا رائعًا!

<a name="creating-an-application"></a>
## إنشاء تطبيق باستخدام starter kit

لإنشاء تطبيق Laravel جديد باستخدام إحدى الـ starter kits لدينا، ينبغي أولًا [تثبيت PHP وأداة Laravel CLI](/docs/{{version}}/installation#installing-php). وإذا كان PHP وComposer مثبّتين لديك بالفعل، فيمكنك تثبيت Laravel CLI مباشرةً:

```shell tab=macOS / Linux
curl -fsSL https://laravel.com/install.sh | sh
```

```powershell tab=Windows PowerShell
powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"
```

ثم أنشئ تطبيق Laravel جديدًا باستخدام Laravel CLI. ستطلب منك الأداة اختيار لغتك والـ starter kit المفضّل لديك:

```shell
laravel new my-app
```

بعد إنشاء تطبيق Laravel، كل ما عليك هو تثبيت dependencies الـ frontend الخاصة به عبر NPM وتشغيل خادم (server) التطوير في Laravel:

```shell
cd my-app
npm install && npm run build
composer run dev
```

بعد تشغيل خادم التطوير في Laravel، سيكون تطبيقك متاحًا في المتصفح على العنوان [http://localhost:8000](http://localhost:8000).

<a name="available-starter-kits"></a>
## الـ starter kits المتاحة

<a name="react"></a>
### React

توفّر الـ React starter kit نقطة انطلاق متينة وحديثة لبناء تطبيقات Laravel بـ frontend مبني على React باستخدام [Inertia](https://inertiajs.com).

يتيح لك Inertia بناء تطبيقات React حديثة أحادية الصفحة (single-page) باستخدام الـ routing التقليدي والـ controllers في جانب الخادم (server). وبذلك تجمع بين قوة React في الـ frontend والإنتاجية المذهلة لـ Laravel في الـ backend والتصريف (compile) السريع جدًا عبر Vite.

تستخدم الـ React starter kit React 19 وTypeScript وTailwind ومكتبة الـ components [shadcn/ui](https://ui.shadcn.com).

<a name="svelte"></a>
### Svelte

توفّر الـ Svelte starter kit نقطة انطلاق متينة وحديثة لبناء تطبيقات Laravel بـ frontend مبني على Svelte باستخدام [Inertia](https://inertiajs.com).

يتيح لك Inertia بناء تطبيقات Svelte حديثة أحادية الصفحة باستخدام الـ routing التقليدي والـ controllers في جانب الخادم (server). وبذلك تجمع بين قوة Svelte في الـ frontend والإنتاجية المذهلة لـ Laravel في الـ backend والتصريف (compile) السريع جدًا عبر Vite.

تستخدم الـ Svelte starter kit Svelte 5 وTypeScript وTailwind ومكتبة الـ components [shadcn-svelte](https://www.shadcn-svelte.com/).

<a name="vue"></a>
### Vue

توفّر الـ Vue starter kit نقطة انطلاق رائعة لبناء تطبيقات Laravel بـ frontend مبني على Vue باستخدام [Inertia](https://inertiajs.com).

يتيح لك Inertia بناء تطبيقات Vue حديثة أحادية الصفحة باستخدام الـ routing التقليدي والـ controllers في جانب الخادم (server). وبذلك تجمع بين قوة Vue في الـ frontend والإنتاجية المذهلة لـ Laravel في الـ backend والتصريف (compile) السريع جدًا عبر Vite.

تستخدم الـ Vue starter kit كلًّا من Vue Composition API وTypeScript وTailwind ومكتبة الـ components [shadcn-vue](https://www.shadcn-vue.com/).

<a name="livewire"></a>
### Livewire

يوفّر الـ Livewire starter kit نقطة الانطلاق المثالية لبناء تطبيقات Laravel بـ frontend مبني على [Laravel Livewire](https://livewire.laravel.com).

Livewire طريقة قوية لبناء واجهات مستخدم frontend ديناميكية وتفاعلية باستخدام PHP وحدها. وهي مناسبة جدًا للفرق التي تعتمد أساسًا على الـ Blade templates وتبحث عن بديل أبسط لأطر SPA المعتمدة على JavaScript مثل React وSvelte وVue.

يستخدم الـ Livewire starter kit كلًّا من Livewire وTailwind ومكتبة الـ components [Flux UI](https://fluxui.dev).

<a name="agent-kit"></a>
### Agent Kit

[Agent Kit](/docs/{{version}}/agent-kit) starter kit لبناء الـ AI agents التي تعمل في Slack وTelegram وGitHub. وعلى عكس الـ starter kits الأخرى، لا يتضمن frontend ويب ولا مصادقة (authentication) للمستخدمين. يمكنك إنشاء تطبيق Agent Kit باستخدام Composer:

```shell
composer create-project laravel/agent-kit my-agent
```

<a name="starter-kit-customization"></a>
## تخصيص الـ starter kit

<a name="react-customization"></a>
### React

بُني الـ React starter kit باستخدام Inertia 3 وReact 19 وTailwind 4 و[shadcn/ui](https://ui.shadcn.com). وكما في جميع الـ starter kits لدينا، توجد جميع شيفرات الـ backend والـ frontend داخل تطبيقك، ما يتيح التخصيص الكامل.

توجد غالبية شيفرة الـ frontend في المجلد `resources/js`. ولك مطلق الحرية في تعديل أي جزء من الشيفرة لتخصيص مظهر تطبيقك وسلوكه:

```text
resources/js/
├── components/    # Reusable React components
├── hooks/         # React hooks
├── layouts/       # Application layouts
├── lib/           # Utility functions and configuration
├── pages/         # Page components
└── types/         # TypeScript definitions
```

لنشر components shadcn إضافية، [ابحث أولًا عن الـ component الذي تريد نشره](https://ui.shadcn.com). ثم انشر الـ component باستخدام `npx`:

```shell
npx shadcn@latest add switch
```

في هذا المثال، سينشر الأمر الـ component Switch في `resources/js/components/ui/switch.tsx`. وبعد نشر الـ component، يمكنك استخدامه في أي من صفحاتك:

```jsx
import { Switch } from "@/components/ui/switch"

const MyPage = () => {
  return (
    <div>
      <Switch />
    </div>
  );
};

export default MyPage;
```

<a name="react-available-layouts"></a>
#### الـ layouts المتاحة

تتضمن الـ React starter kit اثنين من الـ layouts الرئيسية المختلفة لتختار بينهما: layout «الشريط الجانبي» (sidebar) وlayout «header». الـ layout «الشريط الجانبي» هو الافتراضي، لكن يمكنك التحويل إلى الـ layout «header» بتعديل الـ layout المستورد في أعلى الملف `resources/js/layouts/app-layout.tsx` في تطبيقك:

```js
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout'; // [tl! remove]
import AppLayoutTemplate from '@/layouts/app/app-header-layout'; // [tl! add]
```

<a name="react-sidebar-variants"></a>
#### أنماط الشريط الجانبي

يتضمن الـ layout «الشريط الجانبي» ثلاثة أنماط مختلفة: النمط الافتراضي، والنمط «المضمَّن» (inset)، والنمط «العائم» (floating). يمكنك اختيار النمط الذي يعجبك أكثر بتعديل الـ component `resources/js/components/app-sidebar.tsx`:

```text
<Sidebar collapsible="icon" variant="sidebar"> [tl! remove]
<Sidebar collapsible="icon" variant="inset"> [tl! add]
```

<a name="react-authentication-page-layout-variants"></a>
#### أنماط layout صفحات المصادقة

تقدّم صفحات المصادقة (authentication) المضمّنة في الـ React starter kit، مثل صفحة تسجيل الدخول وصفحة التسجيل، ثلاثة أنماط مختلفة للـ layout أيضًا: «بسيط» (simple) و«بطاقة» (card) و«مقسوم» (split).

لتغيير layout المصادقة، عدّل الـ layout المستورد في أعلى الملف `resources/js/layouts/auth-layout.tsx` في تطبيقك:

```js
import AuthLayoutTemplate from '@/layouts/auth/auth-simple-layout'; // [tl! remove]
import AuthLayoutTemplate from '@/layouts/auth/auth-split-layout'; // [tl! add]
```

<a name="svelte-customization"></a>
### Svelte

بُني الـ Svelte starter kit باستخدام Inertia 3 وSvelte 5 وTailwind و[shadcn-svelte](https://www.shadcn-svelte.com/). وكما في جميع الـ starter kits لدينا، توجد جميع شيفرات الـ backend والـ frontend داخل تطبيقك، ما يتيح التخصيص الكامل.

توجد غالبية شيفرة الـ frontend في المجلد `resources/js`. ولك مطلق الحرية في تعديل أي جزء من الشيفرة لتخصيص مظهر تطبيقك وسلوكه:

```text
resources/js/
├── components/    # Reusable Svelte components
├── layouts/       # Application layouts
├── lib/           # Utility functions and configuration and Svelte rune modules
├── pages/         # Page components
└── types/         # TypeScript definitions
```

لنشر components shadcn-svelte إضافية، [ابحث أولًا عن الـ component الذي تريد نشره](https://www.shadcn-svelte.com). ثم انشر الـ component باستخدام `npx`:

```shell
npx shadcn-svelte@latest add switch
```

في هذا المثال، سينشر الأمر الـ component Switch في `resources/js/components/ui/switch/switch.svelte`. وبعد نشر الـ component، يمكنك استخدامه في أي من صفحاتك:

```svelte
<script lang="ts">
    import { Switch } from '@/components/ui/switch'
</script>

<div>
    <Switch />
</div>
```

<a name="svelte-available-layouts"></a>
#### الـ layouts المتاحة

تتضمن الـ Svelte starter kit اثنين من الـ layouts الرئيسية المختلفة لتختار بينهما: layout «الشريط الجانبي» (sidebar) وlayout «header». الـ layout «الشريط الجانبي» هو الافتراضي، لكن يمكنك التحويل إلى الـ layout «header» بتعديل الـ layout المستورد في أعلى الملف `resources/js/layouts/AppLayout.svelte` في تطبيقك:

```js
import AppLayout from '@/layouts/app/AppSidebarLayout.svelte'; // [tl! remove]
import AppLayout from '@/layouts/app/AppHeaderLayout.svelte'; // [tl! add]
```

<a name="svelte-sidebar-variants"></a>
#### أنماط الشريط الجانبي

يتضمن الـ layout «الشريط الجانبي» ثلاثة أنماط مختلفة: النمط الافتراضي، والنمط «المضمَّن» (inset)، والنمط «العائم» (floating). يمكنك اختيار النمط الذي يعجبك أكثر بتعديل الـ component `resources/js/components/AppSidebar.svelte`:

```text
<Sidebar collapsible="icon" variant="sidebar"> [tl! remove]
<Sidebar collapsible="icon" variant="inset"> [tl! add]
```

<a name="svelte-authentication-page-layout-variants"></a>
#### أنماط layout صفحات المصادقة

تقدّم صفحات المصادقة (authentication) المضمّنة في الـ Svelte starter kit، مثل صفحة تسجيل الدخول وصفحة التسجيل، ثلاثة أنماط مختلفة للـ layout أيضًا: «بسيط» (simple) و«بطاقة» (card) و«مقسوم» (split).

لتغيير layout المصادقة، عدّل الـ layout المستورد في أعلى الملف `resources/js/layouts/AuthLayout.svelte` في تطبيقك:

```js
import AuthLayout from '@/layouts/auth/AuthSimpleLayout.svelte'; // [tl! remove]
import AuthLayout from '@/layouts/auth/AuthSplitLayout.svelte'; // [tl! add]
```

<a name="vue-customization"></a>
### Vue

بُني الـ Vue starter kit باستخدام Inertia 3 وVue 3 Composition API وTailwind و[shadcn-vue](https://www.shadcn-vue.com/). وكما في جميع الـ starter kits لدينا، توجد جميع شيفرات الـ backend والـ frontend داخل تطبيقك، ما يتيح التخصيص الكامل.

توجد غالبية شيفرة الـ frontend في المجلد `resources/js`. ولك مطلق الحرية في تعديل أي جزء من الشيفرة لتخصيص مظهر تطبيقك وسلوكه:

```text
resources/js/
├── components/    # Reusable Vue components
├── composables/   # Vue composables / hooks
├── layouts/       # Application layouts
├── lib/           # Utility functions and configuration
├── pages/         # Page components
└── types/         # TypeScript definitions
```

لنشر components shadcn-vue إضافية، [ابحث أولًا عن الـ component الذي تريد نشره](https://www.shadcn-vue.com). ثم انشر الـ component باستخدام `npx`:

```shell
npx shadcn-vue@latest add switch
```

في هذا المثال، سينشر الأمر الـ component Switch في `resources/js/components/ui/Switch.vue`. وبعد نشر الـ component، يمكنك استخدامه في أي من صفحاتك:

```vue
<script setup lang="ts">
import { Switch } from '@/components/ui/switch'
</script>

<template>
    <div>
        <Switch />
    </div>
</template>
```

<a name="vue-available-layouts"></a>
#### الـ layouts المتاحة

تتضمن الـ Vue starter kit اثنين من الـ layouts الرئيسية المختلفة لتختار بينهما: layout «الشريط الجانبي» (sidebar) وlayout «header». الـ layout «الشريط الجانبي» هو الافتراضي، لكن يمكنك التحويل إلى الـ layout «header» بتعديل الـ layout المستورد في أعلى الملف `resources/js/layouts/AppLayout.vue` في تطبيقك:

```js
import AppLayout from '@/layouts/app/AppSidebarLayout.vue'; // [tl! remove]
import AppLayout from '@/layouts/app/AppHeaderLayout.vue'; // [tl! add]
```

<a name="vue-sidebar-variants"></a>
#### أنماط الشريط الجانبي

يتضمن الـ layout «الشريط الجانبي» ثلاثة أنماط مختلفة: النمط الافتراضي، والنمط «المضمَّن» (inset)، والنمط «العائم» (floating). يمكنك اختيار النمط الذي يعجبك أكثر بتعديل الـ component `resources/js/components/AppSidebar.vue`:

```text
<Sidebar collapsible="icon" variant="sidebar"> [tl! remove]
<Sidebar collapsible="icon" variant="inset"> [tl! add]
```

<a name="vue-authentication-page-layout-variants"></a>
#### أنماط layout صفحات المصادقة

تقدّم صفحات المصادقة (authentication) المضمّنة في الـ Vue starter kit، مثل صفحة تسجيل الدخول وصفحة التسجيل، ثلاثة أنماط مختلفة للـ layout أيضًا: «بسيط» (simple) و«بطاقة» (card) و«مقسوم» (split).

لتغيير layout المصادقة، عدّل الـ layout المستورد في أعلى الملف `resources/js/layouts/AuthLayout.vue` في تطبيقك:

```js
import AuthLayout from '@/layouts/auth/AuthSimpleLayout.vue'; // [tl! remove]
import AuthLayout from '@/layouts/auth/AuthSplitLayout.vue'; // [tl! add]
```

<a name="livewire-customization"></a>
### Livewire

بُني الـ Livewire starter kit باستخدام Livewire 4 وTailwind و[Flux UI](https://fluxui.dev/). وكما في جميع الـ starter kits لدينا، توجد جميع شيفرات الـ backend والـ frontend داخل تطبيقك، ما يتيح التخصيص الكامل.

توجد غالبية شيفرة الـ frontend في المجلد `resources/views`. ولك مطلق الحرية في تعديل أي جزء من الشيفرة لتخصيص مظهر تطبيقك وسلوكه:

```text
resources/views
├── components            # Reusable components
├── flux                  # Customized Flux components
├── layouts               # Application layouts
├── pages                 # Livewire pages
├── partials              # Reusable Blade partials
├── dashboard.blade.php   # Authenticated user dashboard
├── welcome.blade.php     # Guest user welcome page
```

<a name="livewire-available-layouts"></a>
#### الـ layouts المتاحة

يتضمن الـ Livewire starter kit اثنين من الـ layouts الرئيسية المختلفة لتختار بينهما: layout «الشريط الجانبي» (sidebar) وlayout «header». الـ layout «الشريط الجانبي» هو الافتراضي، لكن يمكنك التحويل إلى الـ layout «header» بتعديل الـ layout الذي يستخدمه الملف `resources/views/layouts/app.blade.php` في تطبيقك. وإضافةً إلى ذلك، ينبغي أن تضيف السمة `container` إلى الـ component الرئيسي في Flux:

```blade
<x-layouts::app.header>
    <flux:main container>
        {{ $slot }}
    </flux:main>
</x-layouts::app.header>
```

<a name="livewire-authentication-page-layout-variants"></a>
#### أنماط layout صفحات المصادقة

تقدّم صفحات المصادقة (authentication) المضمّنة في الـ Livewire starter kit، مثل صفحة تسجيل الدخول وصفحة التسجيل، ثلاثة أنماط مختلفة للـ layout أيضًا: «بسيط» (simple) و«بطاقة» (card) و«مقسوم» (split).

لتغيير layout المصادقة، عدّل الـ layout الذي يستخدمه الملف `resources/views/layouts/auth.blade.php` في تطبيقك:

```blade
<x-layouts::auth.split>
    {{ $slot }}
</x-layouts::auth.split>
```

<a name="authentication"></a>
## المصادقة

تستخدم جميع الـ starter kits [Laravel Fortify](/docs/{{version}}/fortify) لمعالجة المصادقة (authentication). يوفّر Fortify الـ routes والـ controllers والمنطق اللازم لتسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها.

يسجّل Fortify تلقائيًا الـ routes التالية للمصادقة بحسب الميزات المفعّلة في ملف الإعدادات `config/fortify.php` في تطبيقك:

<div class="overflow-auto">

| الـ route                           | طريقة HTTP (HTTP method)            | الوصف                               |
| ---------------------------------- | ------ | ----------------------------------- |
| `/login`                           | `GET`    | عرض نموذج تسجيل الدخول              |
| `/login`                           | `POST`   | مصادقة المستخدم                     |
| `/logout`                          | `POST`   | تسجيل خروج المستخدم                 |
| `/register`                        | `GET`    | عرض نموذج التسجيل                   |
| `/register`                        | `POST`   | إنشاء مستخدم جديد                   |
| `/forgot-password`                 | `GET`    | عرض نموذج طلب إعادة تعيين كلمة المرور |
| `/forgot-password`                 | `POST`   | إرسال رابط إعادة تعيين كلمة المرور  |
| `/reset-password/{token}`          | `GET`    | عرض نموذج إعادة تعيين كلمة المرور   |
| `/reset-password`                  | `POST`   | تحديث كلمة المرور                   |
| `/email/verify`                    | `GET`    | عرض إشعار التحقق من البريد الإلكتروني |
| `/email/verify/{id}/{hash}`        | `GET`    | التحقق من عنوان البريد الإلكتروني   |
| `/email/verification-notification` | `POST`   | إعادة إرسال رسالة التحقق            |
| `/user/confirm-password`           | `GET`    | عرض نموذج تأكيد كلمة المرور         |
| `/user/confirm-password`           | `POST`   | تأكيد كلمة المرور                   |
| `/two-factor-challenge`            | `GET`    | عرض نموذج تحدّي المصادقة الثنائية   |
| `/two-factor-challenge`            | `POST`   | التحقق من رمز المصادقة الثنائية     |

</div>

يمكن استخدام أمر Artisan المسمى `php artisan route:list` لعرض جميع الـ routes في تطبيقك.

<a name="enabling-and-disabling-features"></a>
### تفعيل الميزات وتعطيلها

يمكنك التحكم في ميزات Fortify المفعّلة في تطبيقك من خلال ملف الإعدادات `config/fortify.php`:

```php
use Laravel\Fortify\Features;

'features' => [
    Features::registration(),
    Features::resetPasswords(),
    Features::emailVerification(),
    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]),
    Features::passkeys([
        'confirmPassword' => true,
    ]),
],
```

لتعطيل ميزة، حوّل مدخل هذه الميزة في المصفوفة `features` إلى تعليق أو احذفه. فعلى سبيل المثال، احذف `Features::registration()` لتعطيل التسجيل العام.

عند استخدام الـ starter kits [React](#react) أو [Svelte](#svelte) أو [Vue](#vue)، ستحتاج أيضًا إلى إزالة أي إشارات إلى routes الميزة المعطّلة في شيفرة الـ frontend. فعلى سبيل المثال، إذا عطّلت التحقق من البريد الإلكتروني، فينبغي أن تزيل عمليات الاستيراد والإشارات إلى routes `verification` في components React أو Svelte أو Vue. وهذا ضروري لأن هذه الـ starter kits تستخدم Wayfinder للـ routing الآمن من حيث الأنواع (type-safe)، الذي يولّد تعريفات الـ routes وقت البناء. وإذا أشرت إلى routes لم تعد موجودة، فسيفشل بناء تطبيقك.

<a name="customizing-actions"></a>
### تخصيص إنشاء المستخدم وإعادة تعيين كلمة المرور

عندما يسجّل مستخدم حسابًا أو يعيد تعيين كلمة مروره، يستدعي Fortify أصناف (class) الـ actions الموجودة في المجلد `app/Actions/Fortify` في تطبيقك:

<div class="overflow-auto">

| الملف                         | الوصف                                 |
| ----------------------------- | ------------------------------------- |
| `CreateNewUser.php`           | يتحقق من صحة بيانات المستخدمين الجدد وينشئهم |
| `ResetUserPassword.php`       | يتحقق من صحة كلمات مرور المستخدمين ويحدّثها |
| `PasswordValidationRules.php` | يعرّف قواعد التحقق من كلمة المرور     |

</div>

فعلى سبيل المثال، لتخصيص منطق التسجيل في تطبيقك، عدّل الـ action `CreateNewUser`:

```php
public function create(array $input): User
{
    Validator::make($input, [
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'email', 'max:255', 'unique:users'],
        'phone' => ['required', 'string', 'max:20'], // [tl! add]
        'password' => $this->passwordRules(),
    ])->validate();

    return User::create([
        'name' => $input['name'],
        'email' => $input['email'],
        'phone' => $input['phone'], // [tl! add]
        'password' => Hash::make($input['password']),
    ]);
}
```

<a name="two-factor-authentication"></a>
### المصادقة الثنائية

تتضمن الـ starter kits مصادقة (authentication) ثنائية (2FA) مدمجة، تتيح للمستخدمين تأمين حساباتهم باستخدام أي تطبيق مصادقة متوافق مع TOTP. وتكون المصادقة الثنائية مفعّلة افتراضيًا عبر `Features::twoFactorAuthentication()` في ملف الإعدادات `config/fortify.php` في تطبيقك.

يتطلب الخيار `confirm` أن يؤكّد المستخدمون رمز تحقق قبل تفعيل المصادقة الثنائية بالكامل، بينما يتطلب الخيار `confirmPassword` تأكيد كلمة المرور قبل تفعيل المصادقة الثنائية أو تعطيلها. لمزيد من التفاصيل، راجع [توثيق المصادقة الثنائية في Fortify](/docs/{{version}}/fortify#two-factor-authentication).

<a name="passkeys"></a>
### مفاتيح المرور

تتضمن الـ starter kits دعمًا مدمجًا لمفاتيح المرور (passkeys)، يتيح للمستخدمين تسجيل الدخول باستخدام Face ID أو Touch ID أو Windows Hello أو مفتاح أمان مادي بدلًا من كلمة المرور. وتكون مفاتيح المرور مفعّلة افتراضيًا عبر `Features::passkeys()` في ملف الإعدادات `config/fortify.php` في تطبيقك.

يتطلب الخيار `confirmPassword` تأكيد كلمة المرور قبل أن يسجّل المستخدم مفتاح مرور أو يحذفه. لمزيد من التفاصيل، راجع [توثيق مفاتيح المرور في Fortify](/docs/{{version}}/fortify#passkeys).

<a name="rate-limiting"></a>
### الـ rate limiting

يمنع الـ rate limiting هجمات التخمين بالقوة الغاشمة ومحاولات تسجيل الدخول المتكررة من إغراق endpoints المصادقة (authentication) لديك. ويمكنك تخصيص سلوك الـ rate limiting في Fortify داخل `FortifyServiceProvider` في تطبيقك:

```php
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Cache\RateLimiting\Limit;

RateLimiter::for('login', function ($request) {
    return Limit::perMinute(5)->by($request->email.$request->ip());
});
```

<a name="teams"></a>
## الفرق

يمكن أيضًا توليد الـ starter kits الخاصة بـ React وSvelte وVue وLivewire مع دعم الفرق. وعند تفعيل ميزة الفرق، ينتمي كل مستخدم إلى فريق واحد أو أكثر، ويكون له فريق حالي. وأثناء التسجيل، يُمنح المستخدمون الجدد فريقًا شخصيًا تلقائيًا. كما تتضمن الـ starter kits شاشات لإدارة الفرق، لإنشاء الفرق، والتبديل بينها، ودعوة الأعضاء، وتحديث تفاصيل الفريق.

عندما يكون الـ route مقيّدًا بالفريق الحالي، يُضمَّن الـ slug للفريق الحالي في رابط URL. فعلى سبيل المثال، يصبح route لوحة التحكم `/{current_team}/dashboard`، بينما تستخدم صفحات إدارة الفرق routes مثل `settings/teams/{team}`. وعند استخدام معاملَي (parameter) الـ route `{current_team}` و`{team}`، تتأكد الـ starter kits تلقائيًا من أن المستخدم المصادَق عليه ينتمي إلى الفريق المطلوب قبل السماح له بالوصول إلى الـ route.

ولتسهيل توليد روابط URL المراعية للفرق، تسجّل الـ starter kits قيمًا افتراضية لروابط URL تخص الفريق الحالي للمستخدم المصادَق عليه. وهذا يتيح لاستدعاءات الـ helpers مثل `route('dashboard')` أن تضمّن الـ slug للفريق الحالي تلقائيًا. وعندما يسجّل المستخدم الدخول أو ينشئ حسابًا أو يبدّل الفريق، تحدّث الـ starter kits الفريق الحالي وتجدّد هذه القيم الافتراضية، حتى تواصل الروابط المولَّدة استخدام سياق الفريق الصحيح.

وعند إنشاء فريق أو إعادة تسميته، تمنع الـ starter kits أيضًا المستخدمين من اختيار أسماء محجوزة قد تنتج أجزاء routes غير آمنة أو متعارضة. فعلى سبيل المثال، لا يمكن استخدام الأسماء التي قد تتعارض مع بادئات الـ routes مثل `settings` أو `login` أو `dashboard`.

<a name="workos"></a>
## مصادقة WorkOS AuthKit

افتراضيًا، تستخدم الـ starter kits الخاصة بـ React وSvelte وVue وLivewire جميعها نظام المصادقة (authentication) المدمج في Laravel لتوفير تسجيل الدخول والتسجيل وإعادة تعيين كلمة المرور والتحقق من البريد الإلكتروني وغيرها. وإضافةً إلى ذلك، نقدّم لكل starter kit نسخة بديلة تعمل بـ[WorkOS AuthKit](https://authkit.com) وتوفّر:

<div class="content-list" markdown="1">

- المصادقة الاجتماعية (Google وMicrosoft وGitHub وApple)
- المصادقة بمفاتيح المرور
- «Magic Auth» المعتمدة على البريد الإلكتروني
- SSO

</div>

يتطلب استخدام WorkOS بوصفه الـ authentication provider لديك [حسابًا في WorkOS](https://workos.com). وتقدّم WorkOS مصادقة مجانية للتطبيقات التي لا يتجاوز عدد مستخدميها النشطين شهريًا مليون مستخدم.

لاستخدام WorkOS AuthKit بوصفه الـ authentication provider في تطبيقك، اختر خيار WorkOS عند إنشاء تطبيقك الجديد المعتمد على starter kit عبر `laravel new`.

<a name="configuring-your-workos-starter-kit"></a>
### إعداد الـ WorkOS starter kit

بعد إنشاء تطبيق جديد باستخدام starter kit يعمل بـ WorkOS، ينبغي أن تضبط متغيرات البيئة `WORKOS_CLIENT_ID` و`WORKOS_API_KEY` و`WORKOS_REDIRECT_URL` في ملف `.env` الخاص بتطبيقك. ويجب أن تطابق هذه المتغيرات القيم التي توفّرها لك لوحة تحكم WorkOS لتطبيقك:

```ini
WORKOS_CLIENT_ID=your-client-id
WORKOS_API_KEY=your-api-key
WORKOS_REDIRECT_URL="${APP_URL}/authenticate"
```

وإضافةً إلى ذلك، ينبغي أن تضبط رابط URL للصفحة الرئيسية لتطبيقك في لوحة تحكم WorkOS. وهذا هو الرابط الذي سيُعمل redirect للمستخدمين إليه بعد تسجيل خروجهم من تطبيقك.

<a name="configuring-authkit-authentication-methods"></a>
#### إعداد طرق المصادقة في AuthKit

عند استخدام starter kit يعمل بـ WorkOS، نوصي بتعطيل المصادقة (authentication) بـ«البريد الإلكتروني + كلمة المرور» في إعدادات WorkOS AuthKit لتطبيقك، بحيث لا تجري مصادقة المستخدمين إلا عبر providers المصادقة الاجتماعية ومفاتيح المرور و«Magic Auth» وSSO. وبهذا يتجنب تطبيقك تمامًا التعامل مع كلمات مرور المستخدمين.

<a name="configuring-authkit-session-timeouts"></a>
#### إعداد مهلات الـ session في AuthKit

وإضافةً إلى ذلك، نوصي بضبط مهلة عدم النشاط للـ session في WorkOS AuthKit بحيث تطابق حد مهلة الـ session المضبوط في تطبيق Laravel لديك، وهو عادةً ساعتان.

<a name="inertia-ssr"></a>
### Inertia SSR

الـ starter kits الخاصة بـ React وSvelte وVue متوافقة مع إمكانات [الـ server-side rendering](https://inertiajs.com/server-side-rendering) في Inertia. ولبناء bundle متوافق مع Inertia SSR لتطبيقك، شغّل الأمر `build:ssr`:

```shell
npm run build:ssr
```

وللتسهيل، يتوفر أيضًا الأمر `composer dev:ssr`. يشغّل هذا الأمر خادم (server) التطوير في Laravel وخادم Inertia SSR بعد بناء bundle متوافق مع SSR لتطبيقك، ما يتيح لك اختبار تطبيقك محليًا باستخدام محرك الـ server-side rendering في Inertia:

```shell
composer dev:ssr
```

<a name="community-maintained-starter-kits"></a>
### الـ starter kits التي يصونها المجتمع

عند إنشاء تطبيق Laravel جديد باستخدام مثبّت Laravel (Laravel installer)، يمكنك تمرير أي starter kit يصونه المجتمع ومتاح على Packagist إلى خيار سطر الأوامر (flag) `--using`:

```shell
laravel new my-app --using=example/starter-kit
```

<a name="creating-starter-kits"></a>
#### إنشاء الـ starter kits

لضمان توفّر الـ starter kit للآخرين، ستحتاج إلى نشره على [Packagist](https://packagist.org). وينبغي أن تعرّف الـ starter kit متغيرات البيئة (environment variable) التي يحتاج إليها في ملف `.env.example` الخاص به، وأن تُدرج أي أوامر لازمة بعد التثبيت في المصفوفة `post-create-project-cmd` في ملف `composer.json` الخاص بالـ starter kit.

<a name="faqs"></a>
### الأسئلة الشائعة

<a name="faq-upgrade"></a>
#### كيف أرقّي الـ starter kit؟

تمنحك كل starter kit نقطة انطلاق متينة لتطبيقك القادم. وبفضل ملكيتك الكاملة للشيفرة، يمكنك التعديل والتخصيص وبناء تطبيقك تمامًا كما تتصوره. ومع ذلك، لا حاجة إلى تحديث الـ starter kit نفسه.

<a name="faq-enable-email-verification"></a>
#### كيف أفعّل التحقق من البريد الإلكتروني؟

يمكن إضافة التحقق من البريد الإلكتروني بإلغاء التعليق عن استيراد `MustVerifyEmail` في الـ model `App/Models/User.php` والتأكد من أن الـ model ينفّذ (implement) الواجهة `MustVerifyEmail`:

```php
<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
// ...

class User extends Authenticatable implements MustVerifyEmail
{
    // ...
}
```

بعد التسجيل، سيتلقى المستخدمون رسالة بريد للتحقق. ولتقييد الوصول إلى routes معينة إلى أن يُتحقَّق من عنوان البريد الإلكتروني للمستخدم، أضِف الـ middleware `verified` إلى الـ routes:

```php
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});
```

> [!NOTE]
> لا يُشترط التحقق من البريد الإلكتروني عند استخدام نسخة [WorkOS](#workos) من الـ starter kits.

<a name="faq-modify-email-template"></a>
#### كيف أعدّل الـ template الافتراضي للبريد الإلكتروني؟

قد ترغب في تخصيص الـ template الافتراضي للبريد الإلكتروني ليتوافق أكثر مع هوية تطبيقك. ولتعديل هذا الـ template، انشر الـ views الخاصة بالبريد الإلكتروني في تطبيقك بالأمر التالي:

```shell
php artisan vendor:publish --tag=laravel-mail
```

سيولّد هذا عدة ملفات في `resources/views/vendor/mail`. ويمكنك تعديل أي منها، إضافةً إلى الملف `resources/views/vendor/mail/themes/default.css`، لتغيير شكل الـ template الافتراضي للبريد الإلكتروني ومظهره.
