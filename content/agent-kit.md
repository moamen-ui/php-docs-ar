# Agent Kit

- [مقدمة](#introduction)
- [إنشاء تطبيق](#creating-an-application)
    - [إعداد الـ provider للذكاء الاصطناعي](#configuring-your-ai-provider)
    - [بنية التطبيق](#application-structure)
- [بناء أول agent لك](#building-your-first-agent)
    - [كتابة التعليمات](#writing-the-instructions)
    - [منح الـ agent أداة](#giving-the-agent-a-tool)
    - [تسجيل البوت](#registering-the-bot)
    - [الدردشة مع الـ agent](#chatting-with-the-agent)
    - [تقييم الـ agent](#evaluating-the-agent)
    - [نشر الـ agent](#deploying-the-agent)
    - [ربط الـ agent بـ Slack](#connecting-the-agent-to-slack)
- [الخطوات التالية](#next-steps)

<a name="introduction"></a>
## مقدمة

[Agent Kit](https://github.com/laravel/agent-kit) هو starter kit من Laravel لبناء AI agents تعمل إلى جانب فريقك في Slack وTelegram وGitHub وMicrosoft Teams. وهو يجمع بين [Laravel AI SDK](/docs/{{version}}/ai-sdk) لكتابة الـ agents والأدوات، و[Laravel Converse](/docs/{{version}}/converse) لربطها بمنصات الدردشة، و[Laravel MCP](/docs/{{version}}/mcp) لاستدعاء الأدوات على خوادم (server) MCP الخارجية. وقد أُعدّت ذاكرة المحادثات والـ routing الخاص بالـ webhook ومعالجة الـ queue مسبقًا، فتتفرغ لما يفعله الـ agent.

لا يتضمن Agent Kit frontend ويب ولا مصادقة (authentication) للمستخدمين. وإذا أردت أن يتحدث المستخدمون مع الـ agent في صفحات تطبيقك نفسه، فابدأ من إحدى [starter kits](/docs/{{version}}/starter-kits) المتكاملة في Laravel، واتبع بدلًا من ذلك [دليل محادثة الويب](/docs/{{version}}/converse#web-chat) في Converse.

<a name="creating-an-application"></a>
## إنشاء تطبيق

يتطلب Agent Kit الإصدار 8.4 من PHP أو أحدث. أنشئ تطبيقًا جديدًا باستخدام الأمر `create-project` في Composer:

```shell
composer create-project laravel/agent-kit my-agent
```

يثبّت هذا الأمر الـ dependencies في تطبيقك، وينشئ ملف `.env` الخاص به وقاعدة بيانات SQLite، ويولّد مفتاح التطبيق، ويشغّل الـ migrations الخاصة بقاعدة البيانات. ثم يشغّل مثبّت [Laravel Boost](/docs/{{version}}/boost) الذي يسألك عن الـ coding agents التي تستخدمها، مثل Claude Code أو Cursor، ويُعدّ الإرشادات الخاصة بـ AI SDK وConverse وAgent Kit.

<a name="configuring-your-ai-provider"></a>
### إعداد الـ provider للذكاء الاصطناعي

يستخدم التطبيق الجديد OpenAI افتراضيًا. أضف مفتاح OpenAI API إلى الملف `.env`:

```ini
OPENAI_API_KEY=sk-your-key
```

ويمكنك استخدام أي provider [يدعمه AI SDK](/docs/{{version}}/ai-sdk#provider-support). فمثلًا، إذا كنت تفضّل استخدام Anthropic، فاضبط `ANTHROPIC_API_KEY` في الملف `.env` وغيّر الخيار `default` في `config/ai.php` إلى `anthropic`.

<a name="application-structure"></a>
### بنية التطبيق

يتبع Agent Kit [بنية المجلدات](/docs/{{version}}/structure) في Laravel، بعد تقليصها لتناسب الـ agents مع بعض الإضافات:

<div class="content-list" markdown="1">

- يحتوي `app/Ai/Agents` على الـ agents. يبدأ التطبيق الجديد بـ agent `Assistant`.
- يحتوي `app/Ai/Tools` على الأدوات التي تستطيع الـ agents استدعاءها. ينشئ Artisan هذا المجلد عند أول تشغيل للأمر `make:tool`.
- يسجّل `routes/bot.php` البوتات التي تربط الـ agents بمنصات الدردشة.
- يحتوي `tests/Evals` على تقييماتك (eval)، التي ترسل prompts حقيقية إلى الـ agents وتقيّم إجاباتها.

</div>

<a name="building-your-first-agent"></a>
## بناء أول agent لك

لمعرفة كيف تتكامل الأجزاء معًا، سنبني agent للطقس يجيب عن الأسئلة في Slack. ستكتب تعليماته، وتمنحه أداة تبحث عن بيانات الطقس الحية، وتتحدث معه في الطرفية (terminal)، وتتحقق من إجاباته بتقييم (eval)، ثم تربطه بـ Slack.

<a name="writing-the-instructions"></a>
### كتابة التعليمات

يبدأ التطبيق الجديد بـ agent `Assistant` في الملف `app/Ai/Agents/Assistant.php`. يعرّف الصنف (class) التعليمات التي يتبعها الـ agent والأدوات التي يستطيع استدعاءها:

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

يخزّن الـ trait [`RemembersConversations`](/docs/{{version}}/ai-sdk#remembering-conversations) كل محادثة في قاعدة بياناتك، فيحتفظ الـ agent بالرسائل السابقة من محادثة (thread) في Slack في سجل محادثاته.

يمكن أن تُرجع الدالة `instructions` في الـ agent سلسلة نصية (string) عادية أو [Blade view](/docs/{{version}}/blade). وإرجاع view يتيح لك تضمين بيانات حية من التطبيق، مثل تاريخ اليوم، مباشرةً في الـ prompt. وبما أن التطبيق الجديد لا يتضمن مجلد `resources`، أنشئ الملف `resources/views/instructions/assistant.blade.php`:

```blade
You are a weather assistant for a team spread across many cities.

Answer questions about the weather and nothing else. Keep replies to a
sentence or two. You are talking in a chat window, not writing a report.
Always name the city a reading is for.

Today is {{ now()->toFormattedDateString() }}.
```

ثم عدّل الملف `app/Ai/Agents/Assistant.php` لتُرجع الدالة `instructions` فيه ذلك الـ view:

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
### منح الـ agent أداة

تتيح الأدوات (tools) للـ agent البحث عن بيانات حية وتنفيذ إجراءات. فبدون أداة، لا يستطيع الـ model الاعتماد إلا على ما تعلّمه أثناء التدريب، فلا سبيل له إلى معرفة طقس اليوم. ولّد أداة للطقس باستخدام أمر Artisan `make:tool`:

```shell
php artisan make:tool CurrentWeatherTool
```

تعرّف كل أداة ثلاث دوال: يشرح `description` ما تفعله الأداة، ويصرّح `schema` عن الوسائط (argument) التي تقبلها، وينفَّذ `handle` عندما يستدعيها الـ model. تجلب هذه الأداة بيانات الطقس الحية من [Open-Meteo](https://open-meteo.com)، وهي مجانية ولا تتطلب مفتاح API. استبدل محتويات الملف `app/Ai/Tools/CurrentWeatherTool.php` بما يلي:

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

يحدّد الطلب (request) الأول إحداثيات المدينة، ويجلب الطلب الثاني درجة الحرارة الحالية وسرعة الرياح عند تلك الإحداثيات. وإذا لم تعثر Open-Meteo على المدينة، فإن الأداة تُرجع رسالة نصية بسيطة ليتمكن الـ model من أن يطلب من المستخدم التأكد من الإملاء. ويقرأ الـ model `description` وأوصاف الوسائط في `schema` ليقرر متى يستدعي الأداة وما الوسائط التي يمررها.

ثم سجّل الأداة في `app/Ai/Agents/Assistant.php` بإرجاعها من الدالة `tools`:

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

يمرّر AI SDK كل أداة إلى الـ model باسم صنفها (class)، لذا يمكنك الإشارة إلى `CurrentWeatherTool` باسمها في الـ prompt. عدّل الملف `resources/views/instructions/assistant.blade.php` ليُلزم باستخدام الأداة في كل سؤال عن الطقس:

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

يربط [البوت](/docs/{{version}}/converse#defining-bots) (bot) الـ agent بمنصة دردشة واحدة أو أكثر. تسجّل البوتات في `routes/bot.php`، فتعطي كل بوت اسمًا وصنف (class) الـ agent والاتصالات التي يستمع عليها. يسجّل التطبيق الجديد `Assistant` باسم `assistant` دون أي اتصالات بمنصات. استبدل `routes/bot.php` لتسمّي البوت `weather` وتفعّل الاتصال `slack`:

```php
<?php

use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('weather', Assistant::class)
    ->connection('slack');
```

يصبح اسم البوت جزءًا من مسار webhook الخاص به، لذا يستقبل هذا البوت أحداث (event) Slack على `/converse/weather/slack`. وبعد الاتصال، يردّ البوت على الرسائل المباشرة وعلى الإشارات إليه في الـ channels. وبعد أن يشير أحدهم إلى البوت في محادثة (thread) داخل channel، يجعل Converse البوت يعمل subscribe في تلك المحادثة كي لا تحتاج الردود اللاحقة إلى إشارة أخرى.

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
### الدردشة مع الـ agent

قبل ربط الـ agent بـ Slack، جرّبه محليًا في الطرفية (terminal) باستخدام `converse:chat`. تعمل الدردشة في الطرفية بشكل متزامن (synchronous) في الصدفة (shell) لديك، فلا تحتاج إلى queue worker ولا إلى نشر ولا إلى تطبيق Slack:

```shell
php artisan converse:chat weather
```

اطرح سؤالًا عن الطقس. وأثناء ردّ الـ agent، تطبع الطرفية كل استدعاء أداة وناتجه، يليه ردّ الـ agent وعدد الـ tokens والوقت المنقضي:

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
### تقييم الـ agent

بما أن صياغة الـ agent تختلف من تشغيل إلى آخر، فإن الـ assertions المعتمدة على المطابقة الحرفية للنصوص هشّة. ترسل التقييمات (eval) prompts حقيقية إلى الـ agent وتطلب من الـ model أن يقيّم ما إذا كانت كل إجابة تستوفي المعايير التي تصفها. يتضمن Agent Kit plugin التقييمات من [Pest](https://pestphp.com)، الذي يوفّر التوقع `toSatisfy`. استبدل مثال التقييم في `tests/Evals/AssistantTest.php` باختبار لـ agent الطقس لديك:

```php
<?php

use App\Ai\Agents\Assistant;

it('reports the weather for a city', function () {
    expect(Assistant::class)
        ->prompt('Do I need a jacket in Lisbon?')
        ->toSatisfy('Gives the current temperature in Lisbon');
});
```

وبما أن هذا التقييم يخاطب `Assistant` مباشرةً لا عبر محادثة (thread) في Converse، فإن الـ agent لا يتلقى [الأدوات المدمجة التي يضيفها Converse](/docs/{{version}}/converse#agent-tools) أثناء الدردشة، مثل `ListMessages`.

يتخطى Pest التقييمات أثناء تشغيلات الاختبار العادية لكي تبقى اختبارات الوحدة (unit test) سريعة ومجانية. شغّل تقييماتك بتمرير `--evals` إلى سكربت Composer `test`:

```shell
composer test -- --evals
```

> [!WARNING]
> ترسل التقييمات طلبات (request) حية إلى الـ provider الذي تستخدمه للذكاء الاصطناعي وتقيّم كل إجابة باستخدام OpenAI افتراضيًا، لذا تترتب على كل تشغيل تكاليف API. ولتقييم الإجابات باستخدام provider آخر، اضبط `PEST_EVALS_LARAVEL_SCORING_PROVIDER` و`PEST_EVALS_LARAVEL_SCORING_MODEL` في `.env`.

<a name="deploying-the-agent"></a>
### نشر الـ agent

قبل ربط البوت بـ Slack، يجب أن يكون تطبيقك متاحًا على URL عام يعمل بـ HTTPS ليتمكن Slack من التحقق من الـ endpoint الخاص بالـ webhook وتسليم الأحداث (event). وأسرع طريقة لجعل الـ agent متاحًا على الإنترنت هي نشره على [Laravel Cloud](https://cloud.laravel.com)، الذي يمنح كل بيئة نطاقًا مجانيًا من `laravel.cloud` مع HTTPS، ويتيح لك إرفاق نطاق مخصص لاحقًا.

ادفع تطبيقك إلى مستودع Git على GitHub أو GitLab أو Bitbucket، ثم أنشئ تطبيق Laravel Cloud من ذلك المستودع. في إعدادات بيئتك، أرفق قاعدة بيانات، وفعّل queue worker، وأضف متغير البيئة `OPENAI_API_KEY` قبل النشر. يعالج Converse كل حدث وارد من Slack عبر الـ queue لديك، لذا يجب أن يكون الـ queue worker قيد التشغيل لكي يرد البوت.

وبعد النشر، يكون الـ webhook URL الخاص بالبوت في Slack هو نطاق بيئتك متبوعًا بمسار webhook الخاص بالبوت:

```text
https://weather-agent.laravel.cloud/converse/weather/slack
```

> [!NOTE]
> إذا كنت تفضّل تجربة الـ agent في Slack قبل النشر، فشغّل `composer run dev` لبدء خادم (server) تطوير محلي والـ queue worker معًا. أتِح الوصول إلى ذلك الخادم عبر نفق (tunnel) مثل [Expose](https://expose.dev) أو [ngrok](https://ngrok.com) أو [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/)، وأدخل الـ HTTPS URL الخاص بالنفق عندما يسألك `converse:setup` عن الـ URL الخاص بتطبيقك.

<a name="connecting-the-agent-to-slack"></a>
### ربط الـ agent بـ Slack

يربط Converse بوتك بمنصة دردشة عبر أمر Artisan `converse:setup`. تأكد من أن بوتك مسجّل مسبقًا على الاتصال `slack` في `routes/bot.php`، لأن Converse يردّ برمز الحالة `404` على أي webhook يخص اتصالًا لم يُسجَّل عليه البوت. شغّل أمر الإعداد الخاص بـ Slack:

```shell
php artisan converse:setup slack
```

يرشدك الأمر خطوة بخطوة إلى إنشاء تطبيق Slack، ويكتب بيانات اعتماده في ملف `.env` المحلي، ويوجّه تطبيق Slack إلى الـ webhook URL الخاص ببوتك. انسخ المتغيرات (variable) التي كتبها `converse:setup` إلى متغيرات بيئة Laravel Cloud لديك وأعد النشر. ثم شغّل `php artisan converse:setup slack` مرة أخرى وأدخل الـ URL الخاص بتطبيقك المنشور. أعد تشغيل هذا الأمر كلما تغيّر الـ URL الخاص بتطبيقك.

بعد ذلك، ادعُ البوت إلى كل channel ينبغي أن يقرأه بإرسال `/invite @weather` في الـ channel. يتلقى البوت الرسائل المباشرة دون دعوة.

والآن أشِر إلى `@weather` في channel دعوته إليه. أثناء تشغيل `CurrentWeatherTool`، يعرض Slack الحالة «Running CurrentWeatherTool...»، ثم يرد البوت في المحادثة (thread).

وإذا كان بوتك يستخدم أوامر الشرطة المائلة (slash commands)، فأضفها في صفحة **Slash Commands** من تطبيق Slack، لأن `converse:setup` لا ينشئها لك. كما أن إعادة تشغيل `converse:setup slack` تحدّث أوامر الشرطة المائلة الموجودة لديك لتشير إلى الـ URL الجديد.

> [!NOTE]
> إذا لم يرد البوت على إشارة إليه، فتحقق من أن بيئتك فيها queue worker قيد التشغيل وأن `OPENAI_API_KEY` مضبوط.

<a name="next-steps"></a>
## الخطوات التالية

الآن وقد صار agent الطقس يجيب عن الأسئلة في Slack، أصبحت جاهزًا لتوسيع ما يستطيع فعله. ولإرجاع مخرجات منظّمة، أو اشتراط [الموافقة البشرية على الأدوات](/docs/{{version}}/ai-sdk#human-tool-approval)، أو إعداد الـ failover بين الـ providers، أو عمل fake للـ agents في اختباراتك، اطّلع على [توثيق AI SDK](/docs/{{version}}/ai-sdk).

ولإرسال بطاقات تفاعلية، أو معالجة أوامر الشرطة المائلة، أو التفاعل مع الرسائل في الدردشة، اطّلع على [توثيق Converse](/docs/{{version}}/converse). ويشرح قسم [AI agents](/docs/{{version}}/converse#ai-agents) فيه [الأدوات المدمجة للـ agents](/docs/{{version}}/converse#agent-tools) و[الموافقة على الأدوات](/docs/{{version}}/converse#tool-approvals) و[الأدوار المجدولة](/docs/{{version}}/converse#scheduled-turns).

ويمكنك أيضًا ربط بوتك بـ[Telegram](/docs/{{version}}/converse#telegram) أو [GitHub](/docs/{{version}}/converse#github) أو [Microsoft Teams](/docs/{{version}}/converse#microsoft-teams). أضف الاتصالات في `routes/bot.php`:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('weather', Assistant::class)
    ->connection('slack', 'telegram', 'github', 'teams');
```

ثم شغّل `converse:setup` لكل اتصال جديد، مثل `php artisan converse:setup telegram`.

ويأتي Agent Kit أيضًا مع [Laravel MCP](/docs/{{version}}/mcp)، ويعرّف `config/mcp.php` مسبقًا عملاء (client) لـ GitHub وLinear وPlaywright. ولمنح الـ agent [أدوات من خادم (server) MCP](/docs/{{version}}/ai-sdk#mcp-tools)، أرجعها من الدالة `tools` في `app/Ai/Agents/Assistant.php`:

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

يصادق العميل `github` باستخدام personal access token من GitHub، لذا اضبط `MCP_GITHUB_TOKEN` في `.env` قبل إرجاع أدواته.
