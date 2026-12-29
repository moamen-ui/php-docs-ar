# Agent Kit

- [مقدمة](#introduction)
- [إنشاء تطبيق](#creating-an-application)
    - [إعداد مزوّد الذكاء الاصطناعي](#configuring-your-ai-provider)
    - [بنية التطبيق](#application-structure)
- [بناء أول وكيل لك](#building-your-first-agent)
    - [كتابة التعليمات](#writing-the-instructions)
    - [منح الوكيل أداة](#giving-the-agent-a-tool)
    - [تسجيل البوت](#registering-the-bot)
    - [الدردشة مع الوكيل](#chatting-with-the-agent)
    - [تقييم الوكيل](#evaluating-the-agent)
    - [نشر الوكيل](#deploying-the-agent)
    - [ربط الوكيل بـSlack](#connecting-the-agent-to-slack)
- [الخطوات التالية](#next-steps)

<a name="introduction"></a>
## مقدمة

[Agent Kit](https://github.com/laravel/agent-kit) هي حزمة بداية (starter kit) من Laravel لبناء وكلاء ذكاء اصطناعي (agents) يعملون إلى جانب فريقك في Slack وTelegram وGitHub وMicrosoft Teams. وهي تجمع بين [Laravel AI SDK](/docs/{{version}}/ai-sdk) لكتابة وكلائك وأدواتك، و[Laravel Converse](/docs/{{version}}/converse) لربطهم بمنصات الدردشة، و[Laravel MCP](/docs/{{version}}/mcp) لاستدعاء الأدوات على خوادم MCP الخارجية. وقد أُعدّت ذاكرة المحادثات وتوجيه webhook ومعالجة قوائم الانتظار مسبقًا، فتتفرغ لما يفعله وكيلك.

لا تتضمن Agent Kit واجهة ويب أمامية ولا مصادقة للمستخدمين. وإذا أردت أن يتحدث المستخدمون مع وكيلك في صفحات تطبيقك نفسه، فابدأ من إحدى [حزم البداية](/docs/{{version}}/starter-kits) المتكاملة في Laravel، واتبع بدلًا من ذلك [دليل محادثة الويب](/docs/{{version}}/converse#web-chat) في Converse.

<a name="creating-an-application"></a>
## إنشاء تطبيق

تتطلب Agent Kit الإصدار 8.4 من PHP أو أحدث. أنشئ تطبيقًا جديدًا باستخدام الأمر `create-project` في Composer:

```shell
composer create-project laravel/agent-kit my-agent
```

يثبّت هذا الأمر تبعيات تطبيقك، وينشئ ملف `.env` الخاص به وقاعدة بيانات SQLite، ويولّد مفتاح التطبيق، وينفّذ تهجيرات (migrations) قاعدة البيانات. ثم يشغّل مثبّت [Laravel Boost](/docs/{{version}}/boost) الذي يسألك عن وكلاء البرمجة الذين تستخدمهم، مثل Claude Code أو Cursor، ويُعدّ الإرشادات الخاصة بـAI SDK وConverse وAgent Kit.

<a name="configuring-your-ai-provider"></a>
### إعداد مزوّد الذكاء الاصطناعي

يستخدم التطبيق الجديد OpenAI افتراضيًا. أضف مفتاح OpenAI API الخاص بك إلى الملف `.env`:

```ini
OPENAI_API_KEY=sk-your-key
```

ويمكنك استخدام أي مزوّد [تدعمه AI SDK](/docs/{{version}}/ai-sdk#provider-support). فمثلًا، إذا كنت تفضّل استخدام Anthropic، فاضبط `ANTHROPIC_API_KEY` في الملف `.env` وغيّر الخيار `default` في `config/ai.php` إلى `anthropic`.

<a name="application-structure"></a>
### بنية التطبيق

تتبع Agent Kit [بنية المجلدات](/docs/{{version}}/structure) في Laravel، بعد تقليصها لتناسب الوكلاء مع بعض الإضافات:

<div class="content-list" markdown="1">

- يحتوي `app/Ai/Agents` على وكلائك. يبدأ التطبيق الجديد بوكيل `Assistant`.
- يحتوي `app/Ai/Tools` على الأدوات التي يستطيع وكلاؤك استدعاءها. ينشئ Artisan هذا المجلد عند أول تشغيل للأمر `make:tool`.
- يسجّل `routes/bot.php` البوتات التي تربط وكلاءك بمنصات الدردشة.
- يحتوي `tests/Evals` على تقييماتك (evals)، التي ترسل موجّهات حقيقية إلى وكلائك وتقيّم إجاباتهم.

</div>

<a name="building-your-first-agent"></a>
## بناء أول وكيل لك

لمعرفة كيف تتكامل الأجزاء معًا، سنبني وكيل طقس يجيب عن الأسئلة في Slack. ستكتب تعليماته، وتمنحه أداة تبحث عن بيانات الطقس الحية، وتتحدث معه في الطرفية، وتتحقق من إجاباته بتقييم (eval)، ثم تربطه بـSlack.

<a name="writing-the-instructions"></a>
### كتابة التعليمات

يبدأ التطبيق الجديد بوكيل `Assistant` في الملف `app/Ai/Agents/Assistant.php`. يعرّف الصنف التعليمات التي يتبعها الوكيل والأدوات التي يستطيع استدعاءها:

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Concerns\RemembersConversations;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Promptable;
use Laravel\Ai\Providers\Tools\ProviderTool;
use Stringable;

class Assistant implements Agent, Conversational, HasTools
{
    use Promptable, RemembersConversations;

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        return <<<'MD'
        You are a helpful assistant.
        MD;
    }

    /**
     * Get the tools available to the agent.
     *
     * @return list<Agent|Tool|ProviderTool>
     */
    public function tools(): iterable
    {
        return [
            // ...Mcp::client('github')->tools(),
        ];
    }
}
```

تخزّن السمة (trait) [`RemembersConversations`](/docs/{{version}}/ai-sdk#remembering-conversations) كل محادثة في قاعدة بياناتك، فيحتفظ الوكيل بالرسائل السابقة من محادثة (thread) في Slack في سجل محادثاته.

يمكن أن يُرجع التابع `instructions` الخاص بالوكيل سلسلة نصية عادية أو [عرض Blade](/docs/{{version}}/blade). وإرجاع عرض يتيح لك تضمين بيانات حية من التطبيق، مثل تاريخ اليوم، مباشرةً في الموجّه النصي (prompt). وبما أن التطبيق الجديد لا يتضمن مجلد `resources`، أنشئ الملف `resources/views/instructions/assistant.blade.php`:

```blade
You are a weather assistant for a team spread across many cities.

Answer questions about the weather and nothing else. Keep replies to a
sentence or two. You are talking in a chat window, not writing a report.
Always name the city a reading is for.

Today is {{ now()->toFormattedDateString() }}.
```

ثم عدّل الملف `app/Ai/Agents/Assistant.php` ليُرجع تابعه `instructions` ذلك العرض:

```php
/**
 * Get the instructions that the agent should follow.
 */
public function instructions(): Stringable|string
{
    return view('instructions.assistant');
}
```

<a name="giving-the-agent-a-tool"></a>
### منح الوكيل أداة

تتيح الأدوات (tools) للوكيل البحث عن بيانات حية وتنفيذ إجراءات. فبدون أداة، لا يستطيع النموذج الاعتماد إلا على ما تعلّمه أثناء التدريب، فلا سبيل له إلى معرفة طقس اليوم. ولّد أداة للطقس باستخدام أمر Artisan `make:tool`:

```shell
php artisan make:tool CurrentWeatherTool
```

تعرّف كل أداة ثلاثة توابع: يشرح `description` ما تفعله الأداة، ويصرّح `schema` بالوسائط التي تقبلها، وينفَّذ `handle` عندما يستدعيها النموذج. تجلب هذه الأداة بيانات الطقس الحية من [Open-Meteo](https://open-meteo.com)، وهي مجانية ولا تتطلب مفتاح API. استبدل محتويات الملف `app/Ai/Tools/CurrentWeatherTool.php` بما يلي:

```php
<?php

namespace App\Ai\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Facades\Http;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

class CurrentWeatherTool implements Tool
{
    /**
     * Get the description of the tool's purpose.
     */
    public function description(): Stringable|string
    {
        return 'Get the current weather in a city.';
    }

    /**
     * Execute the tool.
     */
    public function handle(Request $request): Stringable|string
    {
        $city = $request->string('city')->trim()->toString();

        $place = Http::get('https://geocoding-api.open-meteo.com/v1/search', [
            'name' => $city,
            'count' => 1,
        ])->json('results.0');

        if ($place === null) {
            return "No city named [{$city}] could be found. Ask the user to confirm the spelling.";
        }

        $current = Http::get('https://api.open-meteo.com/v1/forecast', [
            'latitude' => $place['latitude'],
            'longitude' => $place['longitude'],
            'current' => 'temperature_2m,wind_speed_10m',
        ])->json('current');

        return "{$place['name']}, {$place['country']}: {$current['temperature_2m']}°C, wind {$current['wind_speed_10m']} km/h.";
    }

    /**
     * Get the tool's schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'city' => $schema->string()
                ->description('The city to look up, such as "Lisbon" or "Austin, Texas".')
                ->required(),
        ];
    }
}
```

يحدّد الطلب الأول إحداثيات المدينة، ويجلب الطلب الثاني درجة الحرارة الحالية وسرعة الرياح عند تلك الإحداثيات. وإذا لم تعثر Open-Meteo على المدينة، فإن الأداة تُرجع رسالة نصية بسيطة ليتمكن النموذج من أن يطلب من المستخدم التأكد من الإملاء. ويقرأ النموذج `description` وأوصاف الوسائط في `schema` ليقرر متى يستدعي الأداة وما الوسائط التي يمررها.

ثم سجّل الأداة في `app/Ai/Agents/Assistant.php` بإرجاعها من التابع `tools`:

```php
use App\Ai\Tools\CurrentWeatherTool;

/**
 * Get the tools available to the agent.
 *
 * @return list<Agent|Tool|ProviderTool>
 */
public function tools(): iterable
{
    return [
        new CurrentWeatherTool,
    ];
}
```

تمرّر AI SDK كل أداة إلى النموذج باسم صنفها، لذا يمكنك الإشارة إلى `CurrentWeatherTool` باسمها في الموجّه النصي. عدّل الملف `resources/views/instructions/assistant.blade.php` ليُلزم باستخدام الأداة في كل سؤال عن الطقس:

```blade
You are a weather assistant for a team spread across many cities.

Use the `CurrentWeatherTool` tool before answering any question about the weather.
It is your only source, so never answer from memory.

Answer questions about the weather and nothing else. Keep replies to a
sentence or two. You are talking in a chat window, not writing a report.
Always name the city a reading is for.

Today is {{ now()->toFormattedDateString() }}.
```

<a name="registering-the-bot"></a>
### تسجيل البوت

يربط [البوت](/docs/{{version}}/converse#defining-bots) (bot) وكيلًا بمنصة دردشة واحدة أو أكثر. تسجّل البوتات في `routes/bot.php`، فتعطي كل بوت اسمًا وصنف وكيل والاتصالات التي يستمع عليها. يسجّل التطبيق الجديد `Assistant` باسم `assistant` دون أي اتصالات بمنصات. استبدل `routes/bot.php` لتسمّي البوت `weather` وتفعّل الاتصال `slack`:

```php
<?php

use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('weather', Assistant::class)
    ->connection('slack');
```

يصبح اسم البوت جزءًا من مسار webhook الخاص به، لذا يستقبل هذا البوت أحداث Slack على `/converse/weather/slack`. وبعد الاتصال، يردّ البوت على الرسائل المباشرة وعلى الإشارات إليه في القنوات. وبعد أن يشير أحدهم إلى البوت في محادثة (thread) داخل قناة، يجعل Converse البوت مشتركًا في تلك المحادثة كي لا تحتاج الردود اللاحقة إلى إشارة أخرى.

للتحقق من تسجيل البوت، شغّل أمر Artisan `converse:list`:

```shell
php artisan converse:list
```

يُظهر الناتج `weather` على أنه بوت من النوع `agent` يستمع على `slack` و`terminal`. يُلحق Converse الاتصال `terminal` بكل بوت تلقائيًا لتتمكن من الدردشة معه من سطر الأوامر:

```text
+---------+-------+-------------------------+-----------------+----------+-----------+
| Bot     | Kind  | Handlers                | Connections     | Debounce | Schedules |
+---------+-------+-------------------------+-----------------+----------+-----------+
| weather | agent | App\Ai\Agents\Assistant | slack, terminal | 0s       | -         |
+---------+-------+-------------------------+-----------------+----------+-----------+
```

<a name="chatting-with-the-agent"></a>
### الدردشة مع الوكيل

قبل ربط وكيلك بـSlack، جرّبه محليًا في الطرفية باستخدام `converse:chat`. تعمل الدردشة في الطرفية بشكل متزامن (synchronous) في الصدفة (shell) لديك، فلا تحتاج إلى عامل قائمة انتظار (queue worker) ولا إلى نشر ولا إلى تطبيق Slack:

```shell
php artisan converse:chat weather
```

اطرح سؤالًا عن الطقس. وأثناء ردّ الوكيل، تطبع الطرفية كل استدعاء أداة وناتجه، يليه ردّ الوكيل وعدد الرموز (tokens) والوقت المنقضي:

```text
 ┌ You ─────────────────────────────────────────────────────────┐
 │ Do I need a jacket in Lisbon?                                │
 └──────────────────────────────────────────────────────────────┘

  ⋮ is thinking...
  ⋮ Running CurrentWeatherTool...
  ⏺ CurrentWeatherTool(city: "Lisbon") 812ms
    ⎿ Lisbon, Portugal: 18.4°C, wind 12.6 km/h.

  weather ───────────────────────────────────────────────────────
  It is 18°C and breezy in Lisbon, so a light jacket is enough.

  498 tokens · 2.4s
```

اكتب `exit` أو اضغط Escape لمغادرة الدردشة.

<a name="evaluating-the-agent"></a>
### تقييم الوكيل

بما أن صياغة الوكيل تختلف من تشغيل إلى آخر، فإن تأكيدات (assertions) المطابقة الحرفية للنصوص هشّة. ترسل التقييمات (evals) موجّهات حقيقية إلى وكيلك وتطلب من نموذج أن يقيّم ما إذا كانت كل إجابة تستوفي المعايير التي تصفها. تتضمن Agent Kit إضافة التقييمات من [Pest](https://pestphp.com)، التي توفّر التوقع `toSatisfy`. استبدل مثال التقييم في `tests/Evals/AssistantTest.php` باختبار لوكيل الطقس الخاص بك:

```php
<?php

use App\Ai\Agents\Assistant;

it('reports the weather for a city', function () {
    expect(Assistant::class)
        ->prompt('Do I need a jacket in Lisbon?')
        ->toSatisfy('Gives the current temperature in Lisbon');
});
```

وبما أن هذا التقييم يخاطب `Assistant` مباشرةً لا عبر محادثة (thread) في Converse، فإن الوكيل لا يتلقى [الأدوات المدمجة التي يضيفها Converse](/docs/{{version}}/converse#agent-tools) أثناء الدردشة، مثل `ListMessages`.

تتخطى Pest التقييمات أثناء تشغيلات الاختبار العادية لكي تبقى اختبارات الوحدة سريعة ومجانية. شغّل تقييماتك بتمرير `--evals` إلى سكربت Composer `test`:

```shell
composer test -- --evals
```

> [!WARNING]
> ترسل التقييمات طلبات حية إلى مزوّد الذكاء الاصطناعي لديك وتقيّم كل إجابة باستخدام OpenAI افتراضيًا، لذا تترتب على كل تشغيل تكاليف API. ولتقييم الإجابات باستخدام مزوّد آخر، اضبط `PEST_EVALS_LARAVEL_SCORING_PROVIDER` و`PEST_EVALS_LARAVEL_SCORING_MODEL` في `.env`.

<a name="deploying-the-agent"></a>
### نشر الوكيل

قبل ربط البوت بـSlack، يجب أن يكون تطبيقك متاحًا على رابط HTTPS عام ليتمكن Slack من التحقق من نقطة نهاية webhook وتسليم الأحداث. وأسرع طريقة لجعل وكيلك متاحًا على الإنترنت هي نشره على [Laravel Cloud](https://cloud.laravel.com)، الذي يمنح كل بيئة نطاقًا مجانيًا من `laravel.cloud` مع HTTPS، ويتيح لك إرفاق نطاق مخصص لاحقًا.

ادفع تطبيقك إلى مستودع Git على GitHub أو GitLab أو Bitbucket، ثم أنشئ تطبيق Laravel Cloud من ذلك المستودع. في إعدادات بيئتك، أرفق قاعدة بيانات، وفعّل عامل قائمة انتظار، وأضف متغير البيئة `OPENAI_API_KEY` قبل النشر. يعالج Converse كل حدث وارد من Slack عبر قائمة الانتظار لديك، لذا يجب أن يكون عامل قائمة الانتظار قيد التشغيل لكي يرد البوت.

وبعد النشر، يكون رابط webhook الخاص بالبوت في Slack هو نطاق بيئتك متبوعًا بمسار webhook الخاص بالبوت:

```text
https://weather-agent.laravel.cloud/converse/weather/slack
```

> [!NOTE]
> إذا كنت تفضّل تجربة وكيلك في Slack قبل النشر، فشغّل `composer run dev` لبدء خادم تطوير محلي وعامل قائمة انتظار معًا. أتِح الوصول إلى ذلك الخادم عبر نفق (tunnel) مثل [Expose](https://expose.dev) أو [ngrok](https://ngrok.com) أو [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/)، وأدخل رابط HTTPS الخاص بالنفق عندما يسألك `converse:setup` عن رابط تطبيقك.

<a name="connecting-the-agent-to-slack"></a>
### ربط الوكيل بـSlack

يربط Converse بوتك بمنصة دردشة عبر أمر Artisan `converse:setup`. تأكد من أن بوتك مسجّل مسبقًا على الاتصال `slack` في `routes/bot.php`، لأن Converse يردّ برمز الحالة `404` على أي webhook يخص اتصالًا لم يُسجَّل عليه البوت. شغّل أمر الإعداد الخاص بـSlack:

```shell
php artisan converse:setup slack
```

يرشدك الأمر خطوة بخطوة إلى إنشاء تطبيق Slack، ويكتب بيانات اعتماده في ملف `.env` المحلي، ويوجّه تطبيق Slack إلى رابط webhook الخاص ببوتك. انسخ المتغيرات التي كتبها `converse:setup` إلى متغيرات بيئة Laravel Cloud لديك وأعد النشر. ثم شغّل `php artisan converse:setup slack` مرة أخرى وأدخل رابط تطبيقك المنشور. أعد تشغيل هذا الأمر كلما تغيّر رابط تطبيقك.

بعد ذلك، ادعُ البوت إلى كل قناة ينبغي أن يقرأها بإرسال `/invite @weather` في القناة. يتلقى البوت الرسائل المباشرة دون دعوة.

والآن أشِر إلى `@weather` في قناة دعوته إليها. أثناء تشغيل `CurrentWeatherTool`، يعرض Slack الحالة «Running CurrentWeatherTool...»، ثم يرد البوت في المحادثة (thread).

وإذا كان بوتك يستخدم أوامر الشرطة المائلة (slash commands)، فأضفها في صفحة **Slash Commands** من تطبيق Slack، لأن `converse:setup` لا ينشئها لك. كما أن إعادة تشغيل `converse:setup slack` تحدّث أوامر الشرطة المائلة الموجودة لديك لتشير إلى الرابط الجديد.

> [!NOTE]
> إذا لم يرد البوت على إشارة إليه، فتحقق من أن بيئتك فيها عامل قائمة انتظار قيد التشغيل وأن `OPENAI_API_KEY` مضبوط.

<a name="next-steps"></a>
## الخطوات التالية

الآن وقد صار وكيل الطقس يجيب عن الأسئلة في Slack، أصبحت جاهزًا لتوسيع ما يستطيع فعله. ولإرجاع مخرجات منظّمة، أو اشتراط [الموافقة البشرية على الأدوات](/docs/{{version}}/ai-sdk#human-tool-approval)، أو إعداد التبديل بين المزوّدين عند الفشل (failover)، أو استخدام بدائل وهمية (fakes) للوكلاء في اختباراتك، اطّلع على [توثيق AI SDK](/docs/{{version}}/ai-sdk).

ولإرسال بطاقات تفاعلية، أو معالجة أوامر الشرطة المائلة، أو التفاعل مع الرسائل في الدردشة، اطّلع على [توثيق Converse](/docs/{{version}}/converse). ويشرح قسم [وكلاء الذكاء الاصطناعي](/docs/{{version}}/converse#ai-agents) فيه [أدوات الوكلاء المدمجة](/docs/{{version}}/converse#agent-tools) و[الموافقة على الأدوات](/docs/{{version}}/converse#tool-approvals) و[الأدوار المجدولة](/docs/{{version}}/converse#scheduled-turns).

ويمكنك أيضًا ربط بوتك بـ[Telegram](/docs/{{version}}/converse#telegram) أو [GitHub](/docs/{{version}}/converse#github) أو [Microsoft Teams](/docs/{{version}}/converse#microsoft-teams). أضف الاتصالات في `routes/bot.php`:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('weather', Assistant::class)
    ->connection('slack', 'telegram', 'github', 'teams');
```

ثم شغّل `converse:setup` لكل اتصال جديد، مثل `php artisan converse:setup telegram`.

وتأتي Agent Kit أيضًا مع [Laravel MCP](/docs/{{version}}/mcp)، ويعرّف `config/mcp.php` مسبقًا عملاء لـGitHub وLinear وPlaywright. ولمنح وكيلك [أدوات من خادم MCP](/docs/{{version}}/ai-sdk#mcp-tools)، أرجعها من التابع `tools` في `app/Ai/Agents/Assistant.php`:

```php
use App\Ai\Tools\CurrentWeatherTool;
use Laravel\Mcp\Facades\Mcp;

/**
 * Get the tools available to the agent.
 *
 * @return list<Agent|Tool|ProviderTool>
 */
public function tools(): iterable
{
    return [
        new CurrentWeatherTool,
        ...Mcp::client('github')->tools(),
    ];
}
```

يصادق العميل `github` باستخدام رمز وصول شخصي (personal access token) من GitHub، لذا اضبط `MCP_GITHUB_TOKEN` في `.env` قبل إرجاع أدواته.
