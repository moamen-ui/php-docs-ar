# التطوير بمساعدة الذكاء الاصطناعي

 - [مقدمة](#introduction)
     - [لماذا Laravel للتطوير بالذكاء الاصطناعي؟](#why-laravel-for-ai-development)
 - [Laravel Boost](#laravel-boost)
     - [التثبيت](#installation)
     - [الأدوات المتاحة](#available-tools)
     - [إرشادات الذكاء الاصطناعي](#ai-guidelines)
     - [مهارات الـ agents](#agent-skills)
     - [البحث في التوثيق](#documentation-search)
     - [التكامل مع الـ agents](#agents-integration)

<a name="introduction"></a>
## مقدمة

يتمتع Laravel بموقع فريد يجعله أفضل إطار عمل (framework) للتطوير بمساعدة الذكاء الاصطناعي والتطوير القائم على الـ agents. فقد غيّر ظهور الـ AI coding agents، مثل [Claude Code](https://docs.anthropic.com/en/docs/claude-code) و[OpenCode](https://opencode.ai) و[Cursor](https://cursor.com) و[GitHub Copilot](https://github.com/features/copilot)، طريقة كتابة المطورين للشيفرة. تستطيع هذه الأدوات توليد ميزات كاملة وتصحيح المشكلات المعقدة وإعادة هيكلة الشيفرة بسرعة غير مسبوقة، لكن فعاليتها تعتمد اعتمادًا كبيرًا على مدى فهمها لشيفرة مشروعك.

<a name="why-laravel-for-ai-development"></a>
### لماذا Laravel للتطوير بالذكاء الاصطناعي؟

تجعل اصطلاحات Laravel المحددة سلفًا وبنيته الواضحة المعالم منه إطار عمل (framework) مثاليًا للتطوير بمساعدة الذكاء الاصطناعي. فعندما تطلب من AI agent إضافة controller، يعرف تمامًا أين يضعه. وعندما تحتاج إلى migration جديد، تكون قواعد التسمية ومواقع الملفات متوقعة. يزيل هذا الاتساق التخمين الذي كثيرًا ما يُربك أدوات الذكاء الاصطناعي في أطر العمل الأكثر مرونة.

وإلى جانب تنظيم الملفات، تمنح صياغة (syntax) Laravel المعبّرة وتوثيقه الشامل الـ AI agents السياق الذي تحتاج إليه لتوليد شيفرة دقيقة تتبع أسلوب Laravel المعتاد. فميزات مثل علاقات (relationship) Eloquent والـ form requests والـ middleware تتبع أنماطًا تستطيع الـ agents فهمها وتكرارها بموثوقية. والنتيجة شيفرة مولّدة بالذكاء الاصطناعي تبدو كأن مطور Laravel متمرّسًا كتبها، لا كأنها مجموعة مقتطفات PHP عامة جُمعت معًا.

<a name="laravel-boost"></a>
## Laravel Boost

يسدّ [Laravel Boost](https://github.com/laravel/boost) الفجوة بين الـ AI coding agents وتطبيق Laravel الخاص بك. Boost هو خادم (server) MCP (بروتوكول سياق النموذج، Model Context Protocol) مجهّز بأكثر من 15 أداة متخصصة تمنح الـ AI agents رؤية عميقة لبنية تطبيقك وقاعدة بياناته والـ routes وغير ذلك. وعند تثبيت Boost، يتحول الـ AI agent لديك من مساعد برمجة عام الأغراض إلى خبير في Laravel يفهم تطبيقك تحديدًا.

يوفّر Boost ثلاث قدرات رئيسية: مجموعة من أدوات MCP لفحص تطبيقك والتفاعل معه، وإرشادات ذكاء اصطناعي قابلة للتركيب صُمّمت خصيصًا لمنظومة Laravel، وAPI قوي للتوثيق يضم أكثر من 17,000 معلومة خاصة بـ Laravel.

<a name="installation"></a>
### التثبيت

يمكن تثبيت Boost في تطبيقات Laravel ذات الإصدارات 10 و11 و12 و13 التي تعمل بـ PHP 8.1 أو أحدث. للبدء، ثبّت Boost بوصفه development dependency:

```shell
composer require laravel/boost --dev
```

بعد التثبيت، شغّل المثبّت التفاعلي:

```shell
php artisan boost:install
```

سيكتشف المثبّت الـ IDE والـ AI agents لديك تلقائيًا، مما يتيح لك اختيار التكاملات المناسبة لمشروعك. وسينشئ Boost ملفات الإعدادات اللازمة، مثل `.mcp.json` للمحررات المتوافقة مع MCP وملفات إرشادات لسياق الذكاء الاصطناعي.

> [!NOTE]
> يمكنك إضافة ملفات الإعدادات المولّدة مثل `.mcp.json` و`CLAUDE.md` و`boost.json` إلى `.gitignore` بأمان إن فضّلت أن يضبط كل مطور بيئته بنفسه.

<a name="available-tools"></a>
### الأدوات المتاحة

يتيح Boost مجموعة شاملة من الأدوات للـ AI agents عبر بروتوكول سياق النموذج. تتيح هذه الأدوات للـ agents فهم تطبيق Laravel الخاص بك فهمًا عميقًا والتفاعل معه:

<div class="content-list" markdown="1">

- **فحص التطبيق** - استعلم عن إصدارَي PHP وLaravel، واعرض الـ packages المثبّتة، وافحص إعدادات تطبيقك ومتغيرات البيئة (environment variable).
- **أدوات قاعدة البيانات** - افحص الـ schema في قاعدة البيانات، ونفّذ queries للقراءة فقط، وافهم بنية بياناتك دون مغادرة المحادثة.
- **فحص الـ routes** - اعرض جميع الـ routes المسجّلة مع الـ middleware والـ controllers والـ route parameters الخاصة بها.
- **أوامر Artisan** - اكتشف أوامر Artisan المتاحة ووسائطها (argument)، لتتمكن الـ agents من اقتراح الأوامر المناسبة لمهمتك وتنفيذها.
- **تحليل السجلات** - اقرأ ملفات سجل تطبيقك وحلّلها للمساعدة في تصحيح المشكلات.
- **سجلات المتصفح** - اطّلع على سجلات الـ console في المتصفح وأخطائه عند التطوير باستخدام أدوات الـ frontend في Laravel.
- **تكامل Tinker** - نفّذ شيفرة PHP في سياق تطبيقك عبر Laravel Tinker، ما يتيح للـ agents اختبار فرضياتها والتحقق من السلوك.
- **البحث في التوثيق** - ابحث في توثيق منظومة Laravel بنتائج مخصصة لإصدارات الـ packages المثبّتة لديك.

</div>

<a name="ai-guidelines"></a>
### إرشادات الذكاء الاصطناعي

يتضمن Boost مجموعة شاملة من إرشادات الذكاء الاصطناعي صُمّمت خصيصًا لمنظومة Laravel. تعلّم هذه الإرشادات الـ AI agents كتابة شيفرة Laravel بالأسلوب المعتاد، واتباع اصطلاحات إطار العمل (framework)، وتجنب الأخطاء الشائعة. الإرشادات قابلة للتركيب وتراعي الإصدارات، أي أن الـ agents تتلقى تعليمات مناسبة لإصدارات الـ packages لديك بالضبط.

تتوفر الإرشادات لـ Laravel نفسه ولأكثر من 16 package في منظومة Laravel، منها:

<div class="content-list" markdown="1">

- Livewire (الإصدارات 2.x و3.x و4.x)
- Inertia.js (لكل من React وSvelte وVue)
- Tailwind CSS (الإصداران 3.x و4.x)
- Filament (الإصداران 3.x و4.x)
- PHPUnit
- Pest PHP
- Laravel Pint
- والمزيد

</div>

عند تشغيل `boost:install`، يكتشف Boost تلقائيًا الـ packages التي يستخدمها تطبيقك ويجمع الإرشادات ذات الصلة في ملفات سياق الذكاء الاصطناعي الخاصة بمشروعك.

<a name="agent-skills"></a>
### مهارات الـ agents

[Agent Skills](https://agentskills.io/home) وحدات معرفية خفيفة ومحددة الهدف، تستطيع الـ agents تفعيلها عند الطلب أثناء العمل على مجالات معينة. وعلى خلاف الإرشادات التي تُحمَّل مسبقًا، تتيح المهارات تحميل الأنماط التفصيلية وأفضل الممارسات عند الحاجة إليها فقط، فتقلّ كمية السياق غير الضرورية وتزداد صلة الشيفرة المولّدة بالذكاء الاصطناعي بالمطلوب.

تتوفر المهارات للـ packages الشائعة في Laravel مثل Livewire وInertia وTailwind CSS وPest وغيرها. وعند تشغيل `boost:install` واختيار المهارات كإحدى الميزات، تُثبَّت المهارات تلقائيًا بحسب الـ packages المكتشفة في ملف `composer.json` لديك.

<a name="documentation-search"></a>
### البحث في التوثيق

يتضمن Boost API قوي للتوثيق يمنح الـ AI agents إمكانية الوصول إلى أكثر من 17,000 معلومة من توثيق منظومة Laravel. وعلى خلاف عمليات البحث العامة على الويب، هذا التوثيق مفهرس ومحوّل إلى متجهات (vectorized) ومصفّى ليطابق إصدارات الـ packages لديك بالضبط.

وعندما يحتاج الـ agent إلى فهم طريقة عمل ميزة ما، يستطيع البحث في الـ documentation API في Boost والحصول على معلومات دقيقة خاصة بالإصدار. وهذا يحل المشكلة الشائعة المتمثلة في اقتراح الـ AI agents دوال الصنف (method) مهملة (deprecated) أو صياغة (syntax) من إصدارات أقدم من إطار العمل (framework).

<a name="agents-integration"></a>
### التكامل مع الـ agents

يتكامل Boost مع الـ IDEs وأدوات الذكاء الاصطناعي الشائعة التي تدعم بروتوكول سياق النموذج. للاطلاع على تعليمات الإعداد التفصيلية لـ Cursor وClaude Code وCodex وGemini CLI وGitHub Copilot وJunie، راجع قسم [إعداد الـ agents](/docs/{{version}}/boost#set-up-your-agents) في توثيق Boost.
