# الذكاء الاصطناعي: البداية

- [مقدمة](#ai-introduction)
- [إضافة الذكاء الاصطناعي إلى تطبيق قائم](#adding-ai-to-an-existing-application)
- [بناء agent جديد](#building-a-new-agent)

<a name="ai-introduction"></a>
## مقدمة

يوفّر Laravel packages رسمية لإضافة الذكاء الاصطناعي إلى تطبيقاتك، سواء كنت تضيف ميزة ذكاء اصطناعي واحدة إلى تطبيق قائم أو تبني agent مستقلًا من الصفر. يتولى كل package جزءًا واحدًا من العمل، ويمكنك استخدامها منفردة أو معًا:

<div class="content-list" markdown="1">

- [Laravel AI SDK](/docs/{{version}}/ai-sdk) يوفّر API موحّدًا للتعامل مع الـ providers مثل OpenAI وAnthropic وGemini. استخدمه لبناء الـ agents وأدواتها، وتوليد الصور، وتحويل الصوت إلى نص، وإنشاء embeddings، وغير ذلك.
- [Laravel Converse](/docs/{{version}}/converse) يربط الـ agents بـ Slack وTelegram وGitHub وMicrosoft Teams ودردشة الويب داخل صفحات تطبيقك.
- [Laravel MCP](/docs/{{version}}/mcp) يتيح لعملاء (client) الذكاء الاصطناعي مثل ChatGPT وClaude التفاعل مع تطبيقك، ويتيح للـ agents استدعاء الأدوات على خوادم (server) MCP الخارجية.
- [Laravel Boost](/docs/{{version}}/boost) يزوّد الـ coding agents مثل Claude Code وCursor بإرشادات Laravel وتوثيقه وأدواته لتكتب شيفرة Laravel دقيقة.

</div>

تعتمد نقطة البداية على ما إذا كنت تضيف الذكاء الاصطناعي إلى تطبيق قائم أم تبني agent جديدًا.

<a name="adding-ai-to-an-existing-application"></a>
## إضافة الذكاء الاصطناعي إلى تطبيق قائم

ابدأ بـ[AI SDK](/docs/{{version}}/ai-sdk) عندما تريد إضافة الذكاء الاصطناعي إلى تطبيق Laravel قائم. فهو يمنحك كل ما تحتاجه لاستدعاء الـ models من شيفرة PHP، سواء كنت تلخّص المستندات، أو تصنّف تذاكر الدعم، أو تجيب عن الأسئلة اعتمادًا على بياناتك الخاصة.

وعندما تريد أن يتحدث المستخدمون مع الـ agents في Slack أو Telegram أو GitHub أو Microsoft Teams، أو عبر أداة دردشة في صفحات تطبيقك، أضف [Laravel Converse](/docs/{{version}}/converse). Converse اختياري، ويمكنك تثبيته في أي وقت تحتاج فيه إلى تكاملات الدردشة.

ولكي تتيح لعملاء (client) الذكاء الاصطناعي مثل ChatGPT وClaude قراءة بيانات تطبيقك أو تنفيذ إجراءات نيابة عن مستخدميك، أضف [Laravel MCP](/docs/{{version}}/mcp). فهو يمكّنك من عرض أجزاء من تطبيقك على شكل أدوات وموارد وprompts يستطيع عملاء MCP استدعاءها. ويعمل كذلك في الاتجاه المعاكس: يمكن للـ agents [الاتصال بخوادم (server) MCP الخارجية](/docs/{{version}}/mcp#client)، مثل GitHub أو Linear، واستخدام الأدوات التي توفّرها تلك الخوادم.

<a name="building-a-new-agent"></a>
## بناء agent جديد

إذا كنت تبني agent جديدًا، فابدأ بـ[Agent Kit](/docs/{{version}}/agent-kit). Agent Kit هو starter kit من Laravel يأتي مع AI SDK وConverse وLaravel MCP وLaravel Boost مثبّتة ومترابطة. وقد جرى إعداد ذاكرة المحادثة والـ routing الخاص بالـ webhook ومعالجة الـ queue مسبقًا، فيمكنك إنشاء تطبيق بأمر واحد والبدء بكتابة الـ agent فورًا.

لا يتضمن Agent Kit frontend ويب ولا مصادقة (authentication) للمستخدمين. وإذا أردت أن يتحدث المستخدمون مع الـ agent في صفحات تطبيقك، فابدأ بدلًا من ذلك من أحد [starter kits](/docs/{{version}}/starter-kits) المتكاملة في Laravel، ثم أضف AI SDK وConverse.
