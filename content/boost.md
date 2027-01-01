# Laravel Boost

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [إعداد الـ agents](#set-up-your-agents)
    - [إبقاء موارد Boost محدّثة](#keeping-boost-resources-updated)
- [خادم MCP](#mcp-server)
    - [أدوات MCP المتاحة](#available-mcp-tools)
    - [تسجيل خادم MCP يدويًا](#manually-registering-the-mcp-server)
- [إرشادات الذكاء الاصطناعي](#ai-guidelines)
    - [إرشادات الذكاء الاصطناعي المتاحة](#available-ai-guidelines)
    - [إضافة إرشادات ذكاء اصطناعي مخصصة](#adding-custom-ai-guidelines)
    - [تجاوز إرشادات الذكاء الاصطناعي في Boost](#overriding-boost-ai-guidelines)
    - [إرشادات الذكاء الاصطناعي للـ packages من الأطراف الثالثة](#third-party-package-ai-guidelines)
- [مهارات الـ agents](#agent-skills)
    - [المهارات المتاحة](#available-skills)
    - [مهارات مخصصة](#custom-skills)
    - [تجاوز المهارات](#overriding-skills)
    - [مهارات الـ packages من الأطراف الثالثة](#third-party-package-skills)
- [الإرشادات مقابل المهارات](#guidelines-vs-skills)
- [قواعد المشروع](#project-rules)
    - [تسجيل القواعد](#recording-rules)
    - [استنتاج أعراف تطبيقك](#inferring-your-applications-conventions)
    - [تعطيل قواعد المشروع](#disabling-project-rules)
- [الـ API الخاص بالتوثيق](#documentation-api)
- [توسيع Boost](#extending-boost)
    - [إضافة دعم لـ IDEs وAI agents أخرى](#adding-support-for-other-ides-ai-agents)

<a name="introduction"></a>
## مقدمة

يسرّع Laravel Boost التطوير بمساعدة الذكاء الاصطناعي، إذ يوفّر الإرشادات الأساسية ومهارات (skills) الـ agent التي تساعد الـ AI agents على كتابة تطبيقات Laravel عالية الجودة تلتزم بأفضل ممارسات Laravel.

كما يوفّر Boost API قويًا لتوثيق منظومة Laravel، يجمع بين أداة MCP مضمّنة وقاعدة معرفية واسعة تضم أكثر من 17,000 معلومة خاصة بـ Laravel، وكلها معزَّزة بإمكانات البحث الدلالي باستخدام الـ embeddings للحصول على نتائج دقيقة تراعي السياق. ويوجّه Boost الـ AI agents مثل Claude Code وCursor إلى استخدام هذا الـ API للتعرف على أحدث ميزات Laravel وأفضل ممارساته.

<a name="installation"></a>
## التثبيت

يمكن تثبيت Laravel Boost عبر Composer:

```shell
composer require laravel/boost --dev
```

بعد ذلك، ثبّت خادم (server) MCP وإرشادات البرمجة:

```shell
php artisan boost:install
```

سيولّد الأمر `boost:install` ملفات الإرشادات والمهارات المناسبة للـ coding agents التي اخترتها أثناء عملية التثبيت. وإذا كان ملف إرشادات مثل `CLAUDE.md` أو `AGENTS.md` موجودًا مسبقًا، فإن Boost يستبدل فقط المحتوى الموجود داخل الكتلة `<laravel-boost-guidelines>`، وبذلك يبقى كل ما كتبته خارج تلك الكتلة محفوظًا.

وبعد تثبيت Laravel Boost، تكون جاهزًا لبدء البرمجة باستخدام Cursor أو Claude Code أو أي AI agent تفضّله.

> [!NOTE]
> يمكنك إضافة ملف إعدادات MCP المولَّد (`.mcp.json`)، وملفات الإرشادات (`CLAUDE.md` و`AGENTS.md` و`junie/` وغيرها)، وملف الإعدادات `boost.json` إلى ملف `.gitignore` في تطبيقك، لأن هذه الملفات يُعاد توليدها تلقائيًا عند تشغيل `boost:install` و`boost:update`.

<a name="set-up-your-agents"></a>
### إعداد الـ agents

```text tab=Cursor
1. Open the command palette (`Cmd+Shift+P` or `Ctrl+Shift+P`)
2. Press `enter` on "/open MCP Settings"
3. Turn the toggle on for `laravel-boost`
```

```text tab=Claude Code
Claude Code support is typically enabled automatically. If you find it isn't, open a shell in the project's directory and run the following command:

claude mcp add -s local -t stdio laravel-boost php artisan boost:mcp
```

```text tab=Codex
Codex support is typically enabled automatically. If you find it isn't, open a shell in the project's directory and run the following command:

codex mcp add laravel-boost -- php "artisan" "boost:mcp"
```

```text tab=GitHub Copilot (VS Code)
1. Open the command palette (`Cmd+Shift+P` or `Ctrl+Shift+P`)
2. Press `enter` on "MCP: List Servers"
3. Arrow to `laravel-boost` and press `enter`
4. Choose "Start server"
```

```text tab=Junie
1. Press `shift` twice to open the command palette
2. Search "MCP Settings" and press `enter`
3. Check the box next to `laravel-boost`
4. Click "Apply" at the bottom right
```

<a name="keeping-boost-resources-updated"></a>
### إبقاء موارد Boost محدّثة

قد ترغب في تحديث موارد Boost المحلية (إرشادات الذكاء الاصطناعي والمهارات) دوريًا لتعكس أحدث إصدارات الـ packages في منظومة Laravel المثبتة لديك. ولفعل ذلك يمكنك استخدام أمر Artisan `boost:update`.

```shell
php artisan boost:update
```

ويمكنك أيضًا أتمتة هذه العملية بإضافتها إلى سكربتات Composer «post-update-cmd»:

```json
{
  "scripts": {
    "post-update-cmd": [
      "@php artisan boost:update --ansi"
    ]
  }
}
```

افتراضيًا، سيفحص الأمر `boost:update` تطبيقك أيضًا بحثًا عن أي packages ثُبّتت حديثًا، ويعرض نشر الإرشادات والمهارات المقابلة لها. ويُتخطى هذا الـ prompt عندما يعمل الأمر بلا تفاعل، كما في حالة تشغيله من سكربت Composer. وإذا أردت أن يحدّث Boost موارده الموجودة فقط والمنشورة أصلًا في تطبيقك، فيمكنك استخدام الخيار `--no-discover`:

```shell
php artisan boost:update --no-discover
```

<a name="mcp-server"></a>
## خادم MCP

يوفّر Laravel Boost خادم (server) MCP (بروتوكول سياق الـ model، Model Context Protocol) يتيح أدوات تتفاعل بها الـ AI agents مع تطبيق Laravel الخاص بك. تمنح هذه الأدوات الـ agents القدرة على فحص بنية تطبيقك، وتنفيذ query على قاعدة البيانات، وتنفيذ الشيفرة، وغير ذلك.

<a name="available-mcp-tools"></a>
### أدوات MCP المتاحة

<div class="overflow-auto">

| الاسم                | الملاحظات                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| Browser Logs         | قراءة السجلات والأخطاء من المتصفح                                                                           |
| Database Connections | فحص اتصالات قاعدة البيانات المتاحة، بما فيها الاتصال الافتراضي                                              |
| Database Query       | تنفيذ query على قاعدة البيانات                                                                              |
| Database Schema      | قراءة مخطط قاعدة البيانات                                                                                  |
| Get Absolute URL     | تحويل URI ذات المسار النسبي (path) إلى مطلقة لتولّد الـ agents روابط صالحة                                     |
| Last Error           | قراءة آخر خطأ من ملفات سجل التطبيق                                                                         |
| Read Log Entries     | قراءة آخر N من إدخالات السجل، ويمكن اختيار log channel محدد                                                |
| Record Rule          | تسجيل [قاعدة مشروع](#project-rules) دائمة في `.ai/rules` لترثها الـ agents لاحقًا                            |
| Search Docs          | عمل query على خدمة الـ API المستضافة للتوثيق لـ Laravel لجلب التوثيق بحسب الـ packages المثبتة              |

</div>

<a name="manually-registering-the-mcp-server"></a>
### تسجيل خادم MCP يدويًا

قد تحتاج أحيانًا إلى تسجيل خادم (server) Laravel Boost MCP يدويًا في المحرر الذي تفضّله. يجب أن تسجّل خادم MCP باستخدام التفاصيل التالية:

<table>
<tr><td><strong>الأمر</strong></td><td><code>php</code></td></tr>
<tr><td><strong>الوسائط</strong></td><td><code>artisan boost:mcp</code></td></tr>
</table>

مثال JSON:

```json
{
    "mcpServers": {
        "laravel-boost": {
            "command": "php",
            "args": ["artisan", "boost:mcp"]
        }
    }
}
```

<a name="ai-guidelines"></a>
## إرشادات الذكاء الاصطناعي

إرشادات الذكاء الاصطناعي هي ملفات تعليمات قابلة للتركيب تُحمَّل مسبقًا لتزويد الـ AI agents بسياق أساسي عن الـ packages في منظومة Laravel. تحتوي هذه الإرشادات على الأعراف الأساسية وأفضل الممارسات وأنماط خاصة بإطار العمل (framework)، تساعد الـ agents على توليد شيفرة متسقة وعالية الجودة.

<a name="available-ai-guidelines"></a>
### إرشادات الذكاء الاصطناعي المتاحة

يتضمن Laravel Boost إرشادات ذكاء اصطناعي للـ packages وأطر العمل (framework) التالية. توفّر إرشادات `core` نصائح عامة وشاملة للذكاء الاصطناعي بخصوص الـ package المعني، وتنطبق على جميع الإصدارات.

<div class="overflow-auto">

| الـ package       | الإصدارات المدعومة     |
| ----------------- | ---------------------- |
| Core & Boost      | core                   |
| Laravel Framework | core, 10.x, 11.x, 12.x, 13.x |
| Livewire          | core, 2.x, 3.x, 4.x    |
| Flux UI           | core, free, pro        |
| Folio             | core                   |
| Herd              | core                   |
| Inertia Laravel   | core, 1.x, 2.x, 3.x    |
| Inertia React     | core, 1.x, 2.x, 3.x    |
| Inertia Vue       | core, 1.x, 2.x, 3.x    |
| Inertia Svelte    | core, 1.x, 2.x, 3.x    |
| MCP               | core                   |
| Pennant           | core                   |
| Pest              | core, 3.x, 4.x         |
| PHPUnit           | core                   |
| Pint              | core                   |
| Sail              | core                   |
| Tailwind CSS      | core, 3.x, 4.x         |
| Livewire Volt     | core                   |
| Wayfinder         | core                   |
| Enforce Tests     | مشروط                  |

</div>

> **ملاحظة:** لإبقاء إرشادات الذكاء الاصطناعي محدّثة، راجع قسم [إبقاء موارد Boost محدّثة](#keeping-boost-resources-updated).

<a name="adding-custom-ai-guidelines"></a>
### إضافة إرشادات ذكاء اصطناعي مخصصة

لتعزيز Laravel Boost بإرشادات ذكاء اصطناعي مخصصة تكتبها بنفسك، أضف ملفات `.blade.php` أو `.md` إلى المجلد `.ai/guidelines/*` في تطبيقك. ستُضمَّن هذه الملفات تلقائيًا مع إرشادات Laravel Boost عند تشغيل `boost:install`.

<a name="overriding-boost-ai-guidelines"></a>
### تجاوز إرشادات الذكاء الاصطناعي في Boost

يمكنك تجاوز (override) إرشادات الذكاء الاصطناعي المضمّنة في Boost بإنشاء إرشاداتك المخصصة بمسارات ملفات مطابقة. فعندما تنشئ إرشادًا مخصصًا يطابق مسار إرشاد موجود في Boost، سيستخدم Boost نسختك المخصصة بدلًا من المضمّنة.

فعلى سبيل المثال، لتجاوز إرشادات «Inertia React v2 Form Guidance» في Boost، أنشئ ملفًا في `.ai/guidelines/inertia-react/2/forms.blade.php`. وعند تشغيل `boost:install`، سيضمّن Boost إرشادك المخصص بدلًا من الإرشاد الافتراضي.

<a name="third-party-package-ai-guidelines"></a>
### إرشادات الذكاء الاصطناعي للـ packages من الأطراف الثالثة

إذا كنت تتولى صيانة package تابع لطرف ثالث وتريد أن يضمّن Boost إرشادات الذكاء الاصطناعي الخاصة به، فيمكنك ذلك بإضافة الملف `resources/boost/guidelines/core.blade.php` إلى الـ package. وعندما يشغّل مستخدمو الـ package الأمر `php artisan boost:install`، سيحمّل Boost إرشاداتك تلقائيًا.

ينبغي أن تقدّم إرشادات الذكاء الاصطناعي نظرة موجزة عمّا يفعله الـ package، وتوضّح أي بنية ملفات أو أعراف مطلوبة، وتشرح كيفية إنشاء ميزاته الرئيسية أو استخدامها (مع أوامر أو مقتطفات شيفرة توضيحية). اجعلها موجزة وقابلة للتنفيذ ومركّزة على أفضل الممارسات ليتمكن الذكاء الاصطناعي من توليد شيفرة صحيحة لمستخدمي الـ package. وهذا مثال على ذلك:

```markdown
## Package Name

This package provides [brief description of functionality].

### Features

- Feature 1: [clear & short description].
- Feature 2: [clear & short description]. Example usage:

@verbatim
<code-snippet name="How to use Feature 2" lang="php">
$result = PackageName::featureTwo($param1, $param2);
</code-snippet>
@endverbatim
```

<a name="agent-skills"></a>
## مهارات الـ agents

[مهارات الـ agents](https://agentskills.io/home) (Agent Skills) هي وحدات معرفية خفيفة ومحددة الهدف، يمكن للـ agents تفعيلها عند الطلب أثناء العمل على مجالات معينة. وعلى خلاف الإرشادات التي تُحمَّل مسبقًا، تتيح المهارات تحميل الأنماط التفصيلية وأفضل الممارسات عند الحاجة إليها فقط، مما يقلل تضخم السياق ويحسّن صلة الشيفرة التي يولّدها الذكاء الاصطناعي بالمهمة.

عندما تشغّل `boost:install` وتختار المهارات ضمن الميزات، تُثبَّت المهارات تلقائيًا بحسب الـ packages المكتشفة في ملف `composer.json`. فمثلًا، إذا كان مشروعك يتضمن `livewire/livewire`، فستُثبَّت المهارة `livewire-development` تلقائيًا. أما المهارات المضمّنة مع Boost، مثل `infer-conventions`، فتُثبَّت بغض النظر عن الـ packages التي لديك.

<a name="available-skills"></a>
### المهارات المتاحة

<div class="overflow-auto">

| المهارة                    | الـ package    |
| -------------------------- | -------------- |
| fluxui-development         | Flux UI        |
| folio-routing              | Folio          |
| infer-conventions          | Boost          |
| inertia-react-development  | Inertia React  |
| inertia-svelte-development | Inertia Svelte |
| inertia-vue-development    | Inertia Vue    |
| livewire-development       | Livewire       |
| mcp-development            | MCP            |
| pennant-development        | Pennant        |
| pest-testing               | Pest           |
| tailwindcss-development    | Tailwind CSS   |
| volt-development           | Volt           |
| wayfinder-development      | Wayfinder      |

</div>

> **ملاحظة:** لإبقاء مهاراتك محدّثة، راجع قسم [إبقاء موارد Boost محدّثة](#keeping-boost-resources-updated).

<a name="custom-skills"></a>
### مهارات مخصصة

لإنشاء مهاراتك المخصصة، أضف ملف `SKILL.md` إلى المجلد `.ai/skills/{skill-name}/` في تطبيقك. وعند تشغيل `boost:update`، ستُثبَّت مهاراتك المخصصة إلى جانب المهارات المضمّنة في Boost.

فعلى سبيل المثال، لإنشاء مهارة مخصصة لمنطق مجال تطبيقك:

```
.ai/skills/creating-invoices/SKILL.md
```

<a name="overriding-skills"></a>
### تجاوز المهارات

يمكنك تجاوز المهارات المضمّنة في Boost بإنشاء مهاراتك المخصصة بأسماء مطابقة. فعندما تنشئ مهارة مخصصة تطابق اسم مهارة موجودة في Boost، سيستخدم Boost نسختك المخصصة بدلًا من المضمّنة.

فعلى سبيل المثال، لتجاوز المهارة `livewire-development` في Boost، أنشئ ملفًا في `.ai/skills/livewire-development/SKILL.md`. وعند تشغيل `boost:update`، سيضمّن Boost مهارتك المخصصة بدلًا من الافتراضية.

<a name="third-party-package-skills"></a>
### مهارات الـ packages من الأطراف الثالثة

إذا كنت تتولى صيانة package تابع لطرف ثالث وتريد أن يضمّن Boost مهارات خاصة به، فيمكنك ذلك بإضافة الملف `resources/boost/skills/{skill-name}/SKILL.md` إلى الـ package. وعندما يشغّل مستخدمو الـ package الأمر `php artisan boost:install`، سيثبّت Boost مهاراتك تلقائيًا بحسب تفضيل المستخدم.

تدعم مهارات Boost [صيغة Agent Skills](https://agentskills.io/what-are-skills)، وينبغي أن تُبنى على شكل مجلد يحتوي على ملف `SKILL.md` فيه YAML frontmatter وتعليمات Markdown. ويجب أن يتضمن الملف `SKILL.md` بيانات frontmatter المطلوبة (`name` و`description`)، ويمكن أن يتضمن اختياريًا سكربتات وtemplates ومواد مرجعية.

وينبغي أن توضّح المهارات أي بنية ملفات أو أعراف مطلوبة، وتشرح كيفية إنشاء ميزاتها الرئيسية أو استخدامها (مع أوامر أو مقتطفات شيفرة توضيحية). اجعلها موجزة وقابلة للتنفيذ ومركّزة على أفضل الممارسات ليتمكن الذكاء الاصطناعي من توليد شيفرة صحيحة لمستخدمي الـ package:

```markdown
---
name: package-name-development
description: Build and work with PackageName features, including components and workflows.
---

# Package Name Development

## When to use this skill
Use this skill when working with PackageName features...

## Features

- Feature 1: [clear & short description].
- Feature 2: [clear & short description]. Example usage:

$result = PackageName::featureTwo($param1, $param2);
```

<a name="guidelines-vs-skills"></a>
## الإرشادات مقابل المهارات

يوفّر Laravel Boost طريقتين مختلفتين لإعطاء الـ AI agents سياقًا عن تطبيقك: **الإرشادات** و**المهارات**.

**الإرشادات** تُحمَّل مسبقًا عند بدء الـ AI agent، وتقدّم سياقًا أساسيًا عن أعراف Laravel وأفضل ممارساته التي تنطبق على نطاق واسع في شيفرتك.

**المهارات** تُفعَّل عند الطلب أثناء العمل على مهام محددة، وتحتوي على أنماط تفصيلية لمجالات بعينها (مثل Livewire components أو اختبارات Pest). ويقلل تحميل المهارات عند الحاجة فقط تضخم السياق ويحسّن جودة الشيفرة.

<div class="overflow-auto">

| الجانب      | الإرشادات                         | المهارات                         |
| ----------- | --------------------------------- | -------------------------------- |
| **التحميل** | مسبقًا، وحاضرة دائمًا             | عند الطلب، حين تلزم              |
| **النطاق**  | واسع وتأسيسي                      | مركّز ومحدد بالمهمة              |
| **الغرض**   | الأعراف الأساسية وأفضل الممارسات  | أنماط التنفيذ التفصيلية          |

</div>

تصف الإرشادات والمهارات معًا منظومة Laravel. ولتوثيق أعراف تطبيقك أنت، ينبغي أن تستخدم [قواعد المشروع](#project-rules).

<a name="project-rules"></a>
## قواعد المشروع

بينما تعلّم الإرشادات والمهارات الـ agents كيف تكتب Laravel، فإن قواعد المشروع تعلّمها كيف تكتب تطبيقك أنت. القاعدة هي أي شيء كنت ستضطر إلى شرحه من جديد في كل session جديد:

<div class="content-list" markdown="1">

- القرارات التي اتخذتها أنت أو الـ agents أو زملاؤك أثناء العمل.
- إرشادات الأسلوب والتفضيلات التي يصعب جعل الـ agent يلتزم بها.
- الفخاخ والقيود التي لا يمكن استنتاجها من الشيفرة المحيطة.

</div>

تُخزَّن القواعد في ملفات Markdown داخل المجلد `.ai/rules` في تطبيقك، وينبغي إيداعها في نظام التحكم بالإصدارات. وعلى خلاف ذاكرة الـ agent نفسه التي تكون شخصية ومقصورة على الـ session، فإن قواعدك مشتركة مع فريقك ومع كل agent يعمل على تطبيقك.

يحدد كل ملف قاعدة أنماط الملفات (globs) التي ينطبق عليها ضمن بيانات frontmatter فيه:

```markdown
---
paths:
  - app/Http/Controllers/**
---

# Http Controllers

## Extend BaseController for tenant scoping

All controllers must extend `App\Http\Controllers\BaseController`, which applies the
current tenant's query scope. Extending Laravel's base controller directly will leak
data across tenants.
```

بالإضافة إلى ذلك، يحتفظ Boost بملف `.ai/rules/index.md` يربط أنماط الملفات بملفات قواعدها. وتُوجَّه الـ agents إلى الرجوع إلى هذا الفهرس (index) قبل التخطيط لتعديل أي ملف أو تعديله، بحيث لا تُحمَّل القاعدة إلا عندما تكون ذات صلة:

```markdown
# Project Rules Index

Before planning or editing, find the row whose globs match the file's path and read that rule file.

| Applies to | Rule file |
| --- | --- |
| app/Http/Controllers/** | .ai/rules/controllers.md |
| app/Models/** | .ai/rules/models.md |
```

> [!NOTE]
> على خلاف الملف `.mcp.json` وملفات الإرشادات المولَّدة، ينبغي إيداع المجلد `.ai/rules` في نظام التحكم بالإصدارات لتكون قواعدك مشتركة مع فريقك.

<a name="recording-rules"></a>
### تسجيل القواعد

لتسجيل قاعدة، يمكنك ببساطة أن تطلب من الـ agent تذكّرها:

```text
Remember that all money values are stored as integer cents, never as floats.
```

سيستدعي الـ agent أداة MCP الخاصة بـ Boost واسمها `record-rule` مع `glob` و`title` قصير و`note`. وبعد ذلك سيُدرج Boost القاعدة تحت المجال المطابق، وينشئ ملف القاعدة إن لزم، ويحدّث الفهرس (index).

ينبغي دائمًا أن تسجّل القواعد باستخدام الأداة `record-rule` بدلًا من إنشاء ملفات القواعد يدويًا، إذ يعيد Boost توليد `.ai/rules/index.md` ضمن عملية تسجيل القاعدة، وتعتمد الـ agents على ذلك الفهرس لاكتشاف القواعد التي تنطبق على الملف الذي تعمل عليه. أما ملف القاعدة المضاف يدويًا فلن يُكتشف إلى أن يُعاد توليد الفهرس في المرة التالية.

<a name="inferring-your-applications-conventions"></a>
### استنتاج أعراف تطبيقك

تسجيل القواعد واحدةً تلو الأخرى مناسب من الآن فصاعدًا؛ لكن التطبيق القائم يحتوي أصلًا على أعراف تراكمت عبر سنوات. وتتولى المهارة `infer-conventions` بناء قواعدك الأولى من الشيفرة التي كتبتها بالفعل. وللبدء، اطلب من الـ agent استخدام هذه المهارة:

```text
Use the infer-conventions skill
```

ستمسح المهارة تطبيقك وفق قائمة تدقيق لأبعاد أعراف Laravel، تشمل التحقق (validation)، والـ controllers، والتفويض (authorization)، والـ models، والبنية المعمارية، والاختبار، والـ frontend، وقاعدة البيانات، والـ console، ثم تجري جولة بحث مفتوحة عن أنماط مثل الأصناف (class) الأساسية والـ traits المشتركة وتنظيمات الـ modules.

توثّق المهارة ما تفعله شيفرتك فعلًا لا ما ينبغي أن تفعله. فهي لا تسجّل إلا الأعراف المدعومة جيدًا وغير الافتراضية، وتتخطى ما هو افتراضي في إطار العمل (framework) وكل ما يفرضه Pint أو Rector أصلًا، وتبلّغ عن الأنماط المختلطة فعلًا بدلًا من تسجيلها. وقبل كتابة أي قواعد، ستعرض المهارة عليك كل عرف اكتشفته مع الأدلة التي تدعمه لتوافق عليه. وإذا أردت أن تسجّل المهارة جميع الأعراف المكتشفة دون تأكيد، فيمكنك أن تطلب منها ذلك بقول «yolo».

<a name="disabling-project-rules"></a>
### تعطيل قواعد المشروع

قواعد المشروع مفعّلة افتراضيًا. ولتعطيلها بالكامل، عرّف متغير البيئة (environment variable) التالي. يزيل ذلك أداة MCP المسماة `record-rule` ويوقف Boost عن إدارة المجلد `.ai/rules`:

```ini
BOOST_RULES_ENABLED=false
```

<a name="documentation-api"></a>
## الـ API الخاص بالتوثيق

يتضمن Laravel Boost الـ Documentation API الذي يتيح للـ AI agents الوصول إلى قاعدة معرفية واسعة تضم أكثر من 17,000 معلومة خاصة بـ Laravel. ويستخدم الـ API البحث الدلالي بالـ embeddings لتقديم نتائج دقيقة تراعي السياق.

تتيح أداة MCP المسماة `Search Docs` للـ agents عمل query على خدمة الـ API المستضافة للتوثيق لـ Laravel لجلب التوثيق بحسب الـ packages المثبتة لديك. وستوجّه إرشادات الذكاء الاصطناعي ومهارات Boost الـ coding agent لديك تلقائيًا إلى استخدام هذا الـ API.

<div class="overflow-auto">

| الـ package       | الإصدارات المدعومة |
| ----------------- | ------------------ |
| Laravel Framework | 10.x, 11.x, 12.x, 13.x |
| Filament          | 2.x, 3.x, 4.x, 5.x |
| Flux UI           | 2.x Free, 2.x Pro  |
| Inertia           | 1.x, 2.x           |
| Livewire          | 1.x, 2.x, 3.x, 4.x |
| Nova              | 4.x, 5.x           |
| Pest              | 3.x, 4.x           |
| Tailwind CSS      | 3.x, 4.x           |

</div>

<a name="extending-boost"></a>
## توسيع Boost

يعمل Boost مع كثير من الـ IDEs الشائعة والـ AI agents الشائعة دون إعداد مسبق. وإذا لم تكن أداة البرمجة التي تستخدمها مدعومة بعد، فيمكنك إنشاء agent خاص بك ودمجه مع Boost.

<a name="adding-support-for-other-ides-ai-agents"></a>
### إضافة دعم لـ IDEs وAI agents أخرى

لإضافة دعم لـ IDE أو AI agent جديد، أنشئ صنفًا (class) يوسّع `Laravel\Boost\Install\Agents\Agent` ونفّذ (implement) واحدًا أو أكثر من الـ contracts التالية بحسب حاجتك:

- `Laravel\Boost\Contracts\SupportsGuidelines` - يضيف دعم إرشادات الذكاء الاصطناعي.
- `Laravel\Boost\Contracts\SupportsMcp` - يضيف دعم MCP.
- `Laravel\Boost\Contracts\SupportsSkills` - يضيف دعم مهارات الـ agents (Agent Skills).

<a name="writing-the-agent"></a>
#### كتابة الـ agent

```php
<?php

declare(strict_types=1);

namespace App;

use Laravel\Boost\Contracts\SupportsGuidelines;
use Laravel\Boost\Contracts\SupportsMcp;
use Laravel\Boost\Contracts\SupportsSkills;
use Laravel\Boost\Install\Agents\Agent;

class CustomAgent extends Agent implements SupportsGuidelines, SupportsMcp, SupportsSkills
{
    // Your implementation...
}
```

للاطلاع على مثال للتنفيذ، راجع [ClaudeCode.php](https://github.com/laravel/boost/blob/main/src/Install/Agents/ClaudeCode.php).

<a name="registering-the-agent"></a>
#### تسجيل الـ agent

سجّل الـ agent المخصص في الدالة `boot` في الصنف `App\Providers\AppServiceProvider` في تطبيقك:

```php
use Laravel\Boost\Boost;

public function boot(): void
{
    Boost::registerAgent('customagent', CustomAgent::class);
}
```

بعد التسجيل، سيكون الـ agent متاحًا للاختيار عند تشغيل `php artisan boost:install`.
