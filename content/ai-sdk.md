# Laravel AI SDK

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
    - [روابط URL أساسية مخصّصة](#custom-base-urls)
    - [الـ providers المتوافقة مع OpenAI](#openai-compatible-providers)
    - [الـ providers عند الطلب](#on-demand-providers)
    - [دعم الـ providers](#provider-support)
- [الـ agents](#agents)
    - [إرسال الـ prompts إلى الـ agent](#prompting)
    - [سياق المحادثة](#conversation-context)
    - [المخرجات المنظّمة](#structured-output)
    - [المرفقات](#attachments)
    - [الـ streaming](#streaming)
    - [الـ broadcasting](#broadcasting)
    - [استخدام الـ queue](#queueing)
    - [الأدوات](#tools)
    - [تأجيل تحميل الأدوات](#deferred-tool-loading)
    - [أدوات تخزين الملفات](#file-storage-tools)
    - [أدوات MCP](#mcp-tools)
    - [المهارات](#skills)
    - [أدوات الـ provider](#provider-tools)
    - [الـ sub-agents](#sub-agents)
    - [الـ middleware](#middleware)
    - [الـ agents المجهولة](#anonymous-agents)
    - [إعدادات الـ agent](#agent-configuration)
    - [خيارات الـ provider](#provider-options)
    - [الـ prompt caching](#prompt-caching)
- [الموافقة البشرية على الأدوات](#human-tool-approval)
    - [تدفق الموافقة الكامل](#complete-approval-flow)
- [الصور](#images)
- [الصوت](#audio)
- [التفريغ الصوتي](#transcription)
- [تلخيص النصوص](#text-summarization)
- [الـ embeddings](#embeddings)
    - [الـ embeddings متعددة الوسائط](#multimodal-embeddings)
    - [عمل query على الـ embeddings](#querying-embeddings)
    - [حفظ الـ embeddings في الـ cache](#caching-embeddings)
- [إعادة الترتيب](#reranking)
    - [إعادة ترتيب الـ collections](#reranking-collections)
- [التصنيف](#classification)
    - [تصنيف الصور](#classifying-images)
    - [قرارات نعم أو لا](#yes-or-no-decisions)
    - [الاختيار من الـ collections](#choosing-from-collections)
- [الملفات](#files)
    - [استخدام الملفات المخزّنة في المحادثات](#using-stored-files-in-conversations)
- [مخازن المتجهات](#vector-stores)
    - [إضافة الملفات إلى المخازن](#adding-files-to-stores)
    - [سرد مستندات المخزن](#listing-store-documents)
- [الاستخدام](#usage)
- [التبديل عند الفشل](#failover)
- [الاختبار](#testing)
    - [الـ agents](#testing-agents)
    - [الصور](#testing-images)
    - [الصوت](#testing-audio)
    - [التفريغ الصوتي](#testing-transcriptions)
    - [الـ embeddings](#testing-embeddings)
    - [إعادة الترتيب](#testing-reranking)
    - [التصنيف](#testing-classification)
    - [الملفات](#testing-files)
    - [مخازن المتجهات](#testing-vector-stores)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel AI SDK](https://github.com/laravel/ai) API موحّدًا ومعبّرًا للتعامل مع الـ providers الخاصة بالذكاء الاصطناعي مثل OpenAI وAnthropic وGemini وغيرها. باستخدام AI SDK يمكنك بناء agents ذكية مزوّدة بأدوات ومخرجات منظّمة، وتوليد الصور، وتحويل النص إلى كلام وتفريغ الصوت إلى نص، وإنشاء متجهات الـ embeddings، وغير ذلك الكثير، وكل ذلك عبر واجهة (interface) متسقة تناسب أسلوب Laravel.

لربط الـ agents بـ Slack أو Telegram أو GitHub أو محادثة الويب، استخدم [Laravel Converse](/docs/{{version}}/converse). ولبدء agent جديد تأتي جميع أجزائه مترابطة جاهزة، استخدم [Agent Kit](/docs/{{version}}/agent-kit).

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel AI SDK عبر Composer:

```shell
composer require laravel/ai
```

بعد ذلك، يجب أن تنشر ملفات الإعدادات وملفات الـ migration الخاصة بـ AI SDK باستخدام أمر Artisan المسمّى `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Ai\AiServiceProvider"
```

وأخيرًا، يجب أن تشغّل الـ migrations الخاصة بقاعدة بيانات تطبيقك. سيؤدي ذلك إلى إنشاء الجدولين `agent_conversations` و`agent_conversation_messages` اللذين يستخدمهما AI SDK لتخزين المحادثات:

```shell
php artisan migrate
```

<a name="configuration"></a>
### الإعدادات

يمكنك تعريف بيانات اعتماد الـ providers الخاصة بالذكاء الاصطناعي في ملف إعدادات تطبيقك `config/ai.php` أو بوصفها متغيرات بيئة (environment variable) في ملف `.env` الخاص بتطبيقك:

```ini
ANTHROPIC_API_KEY=
AZURE_OPENAI_API_KEY=
COHERE_API_KEY=
DEEPSEEK_API_KEY=
ELEVENLABS_API_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
LARAVEL_CLOUD_MODEL_GATEWAY_API_KEY=
MISTRAL_API_KEY=
OLLAMA_API_KEY=
OPENAI_API_KEY=
OPENAI_COMPATIBLE_API_KEY=
OPENAI_COMPATIBLE_URL=
OPENROUTER_API_KEY=
JINA_API_KEY=
TYPESAFE_API_KEY=
VOYAGEAI_API_KEY=
XAI_API_KEY=
```

ويمكنك أيضًا ضبط الـ models الافتراضية المستخدمة للنصوص والصور والصوت والتفريغ الصوتي وعمليات الـ embeddings في ملف الإعدادات `config/ai.php` نفسه.

<a name="custom-base-urls"></a>
### روابط URL أساسية مخصّصة

افتراضيًا، يتصل Laravel AI SDK مباشرة بالـ API endpoint العام لكل provider. لكنك قد تحتاج إلى توجيه الطلبات (request) عبر endpoint مختلف، مثلًا عند استخدام خدمة وسيطة (proxy) لإدارة مفاتيح API من مكان واحد، أو لتطبيق rate limiting، أو لتمرير حركة البيانات عبر بوابة خاصة بالمؤسسة.

يمكنك ضبط روابط URL أساسية مخصّصة بإضافة معامل `url` إلى إعدادات الـ provider:

```php
'providers' => [
    'openai' => [
        'driver' => 'openai',
        'key' => env('OPENAI_API_KEY'),
        'url' => env('OPENAI_URL'),
    ],

    'anthropic' => [
        'driver' => 'anthropic',
        'key' => env('ANTHROPIC_API_KEY'),
        'url' => env('ANTHROPIC_URL'),
    ],
],
```

يفيد هذا عند توجيه الطلبات عبر خدمة وسيطة (مثل LiteLLM أو Azure OpenAI Gateway) أو عند استخدام endpoints بديلة.

العناوين الأساسية المخصّصة مدعومة لدى الـ providers التالية: OpenAI وAnthropic وGemini وGroq وCohere وDeepSeek وxAI وOpenRouter وTypeSafe.

<a name="openai-compatible-providers"></a>
### الـ providers المتوافقة مع OpenAI

إذا كنت تستخدم API متوافقًا مع OpenAI، مثل LM Studio أو vLLM أو Together أو Fireworks أو بوابة محلية، فيمكنك ضبط provider من النوع `openai-compatible`. الخيار `url` مطلوب، أما الخيار `key` فاختياري، ويُرسَل على هيئة bearer token عند وجوده:

```php
'providers' => [
    'local' => [
        'driver' => 'openai-compatible',
        'url' => env('LOCAL_AI_URL'),
        'key' => env('LOCAL_AI_API_KEY'),
    ],
],
```

بعد الإعداد، يمكنك استخدام الـ provider المسمّى مثل أي provider آخر:

```php
agent()->prompt('What is Laravel?', provider: 'local', model: 'local-model');
```

ويمكنك أيضًا ضبط model نصي افتراضي للـ provider حتى لا تحتاج إلى تمرير الـ model صراحةً:

```php
'local' => [
    'driver' => 'openai-compatible',
    'url' => env('LOCAL_AI_URL'),
    'key' => env('LOCAL_AI_API_KEY'),
    'models' => [
        'text' => [
            'default' => env('LOCAL_AI_MODEL'),
        ],
    ],
],
```

ويمكنك إضافة HTTP headers مخصّصة إلى كل طلب (request) صادر لهذا الـ provider بتعريف مصفوفة `headers` في إعداداته. يفيد هذا عندما يتطلب الـ endpoint header تعريف أو مصادقة (authentication) إضافيًا إلى جانب الـ bearer token:

```php
'local' => [
    'driver' => 'openai-compatible',
    'url' => env('LOCAL_AI_URL'),
    'key' => env('LOCAL_AI_API_KEY'),
    'headers' => [
        'X-Tenant-Id' => env('LOCAL_AI_TENANT_ID'),
    ],
],
```

تدعم الـ providers المتوافقة مع OpenAI توليد النصوص، والـ streaming، والأدوات، والمخرجات المنظّمة، ومرفقات الصور، وعمليات الـ embeddings، والتفريغ الصوتي، والتصنيف. وإذا كان الـ endpoint لديك يتطلب حقولًا إضافية في متن الطلب، فمرّرها باستخدام [خيارات الـ provider](#provider-options).

<a name="openai-compatible-embeddings"></a>
#### الـ embeddings مع الـ providers المتوافقة مع OpenAI

بما أن الـ endpoint قد يكون أي خدمة ولا تُعرف الـ models الخاصة به مسبقًا، يجب أن تضبط model افتراضيًا للـ embeddings لتستخدم `embeddings()` مع provider متوافق مع OpenAI. ويمكنك أيضًا ضبط قيمة ثابتة للأبعاد (dimensions)؛ وإن حذفتها يُرسَل الطلب (request) دون المعامل `dimensions` وتُستخدم الأبعاد الأصلية للـ model.

```php
'local' => [
    'driver' => 'openai-compatible',
    'url' => env('LOCAL_AI_URL'),
    'key' => env('LOCAL_AI_API_KEY'),
    'models' => [
        'embeddings' => [
            'default' => 'text-embedding-qwen3-embedding-0.6b',
            'dimensions' => 1024, // optional
        ],
    ],
],
```

<a name="openai-compatible-transcriptions"></a>
#### التفريغ الصوتي مع الـ providers المتوافقة مع OpenAI

وبالمثل، يجب أن تضبط model تفريغ صوتي افتراضيًا لتستخدم `Transcription` مع provider متوافق مع OpenAI. سيُرفع الصوت إلى الـ route `/audio/transcriptions` في الـ endpoint ضمن طلب (request) multipart عادي:

```php
'local' => [
    'driver' => 'openai-compatible',
    'url' => env('LOCAL_AI_URL'),
    'key' => env('LOCAL_AI_API_KEY'),
    'models' => [
        'transcription' => [
            'default' => 'whisper-1',
        ],
    ],
],
```

> [!NOTE]
> لا تدعم الـ providers المتوافقة مع OpenAI ولا Groq تمييز المتحدثين (diarization). سيؤدي استدعاء الدالة `diarize` عند استخدام هذه الـ providers إلى رمي استثناء (exception).

<a name="openai-compatible-classification"></a>
#### التصنيف مع الـ providers المتوافقة مع OpenAI

إذا كان الـ endpoint لديك ينفّذ (implement) الـ decisions endpoint الخاص بـ OpenAI، فيمكنك استخدام [التصنيف](#classification) مع provider متوافق مع OpenAI. يرسل الـ SDK الأسئلة إلى الـ route `/decisions` في الـ endpoint، ويدعم [مرفقات الصور](#classifying-images). ولأن الـ SDK لا يعرف الـ models التي يدعمها الـ endpoint لديك، اضبط model تصنيف افتراضيًا أو مرّر model إلى الدالة `classify`:

```php
'local' => [
    'driver' => 'openai-compatible',
    'url' => env('LOCAL_AI_URL'),
    'key' => env('LOCAL_AI_API_KEY'),
    'models' => [
        'classification' => [
            'default' => env('LOCAL_AI_MODEL'),
        ],
    ],
],
```

<a name="on-demand-providers"></a>
### الـ providers عند الطلب

قد تحتاج أحيانًا إلى استخدام بيانات اعتماد provider غير معرّفة في ملف إعدادات تطبيقك، مثل مفاتيح API المخزّنة في قاعدة بياناتك لكل مستأجر (tenant) في تطبيق متعدد المستأجرين. يمكنك استخدام الدالة `Ai::build` لإنشاء provider من مصفوفة (array) إعدادات. ينبغي أن تكون بنية المصفوفة مطابقة لبنية مدخل الـ provider في ملف إعدادات تطبيقك `config/ai.php`:

```php
use App\Ai\Agents\SalesCoach;
use Laravel\Ai\Ai;

$response = (new SalesCoach)->prompt('Analyze this sales transcript...', provider: [
    Ai::build([
        'driver' => 'anthropic',
        'key' => $user->anthropic_key,
    ]),
]);
```

يمكن استخدام الـ providers عند الطلب في أي موضع يقبل provider، بما في ذلك قوائم [التبديل عند الفشل](#failover) وعند توليد الصور والصوت والتفريغ الصوتي وعمليات الـ embeddings. ولتحديد model لـ provider عند الطلب، أضف مصفوفة `models` إلى إعداداته:

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...', provider: [
    Ai::build(['driver' => 'anthropic', 'key' => $user->anthropic_key]),
    Ai::build([
        'driver' => 'openai',
        'key' => $user->openai_key,
        'models' => ['text' => ['default' => 'gpt-6']],
    ]),
]);
```

وعندما ينبغي أن يستخدم agent ما provider عند الطلب دائمًا، يمكنك إرجاع الـ provider من الدالة `provider` في الـ agent. ولأن الـ provider يُعاد بناؤه عند استخدام الـ agent، فإن هذا الأسلوب يناسب أيضًا الـ agents [التي تعمل في الـ queue](#queueing):

```php
use Laravel\Ai\Ai;
use Laravel\Ai\Providers\Provider;

public function provider(): Provider
{
    return Ai::build($this->user->aiConfiguration());
}
```

> [!NOTE]
> يجب أن تمرّر الـ providers عند الطلب داخل مصفوفة، كما في الأمثلة أعلاه. وإذا أعطيت provider عند الطلب اسمًا `name` في مصفوفة إعداداته، فلا يجوز أن يطابق الاسم provider مدمجًا أو provider معرّفًا في ملف الإعدادات `config/ai.php`.

<a name="provider-support"></a>
### دعم الـ providers

يدعم AI SDK مجموعة متنوعة من الـ providers عبر ميزاته. يلخّص الجدول التالي الـ providers المتاحة لكل ميزة:

<div class="overflow-auto">

| الميزة | الـ providers |
|---|---|
| النص | OpenAI, OpenAI Compatible, Anthropic, Gemini, Azure, Bedrock, Groq, xAI, DeepSeek, Mistral, Ollama, OpenRouter, Cohere, Laravel Cloud |
| الصور | OpenAI, Gemini, xAI, Azure, Bedrock, OpenRouter |
| تحويل النص إلى كلام (TTS) | OpenAI, ElevenLabs, Gemini, Mistral, OpenRouter |
| تحويل الكلام إلى نص (STT) | OpenAI, OpenAI Compatible, ElevenLabs, Groq, Mistral, Gemini, OpenRouter |
| الـ embeddings | OpenAI, OpenAI Compatible, Gemini, Azure, Bedrock, Cohere, Mistral, Jina, VoyageAI, Ollama, OpenRouter, Laravel Cloud |
| إعادة الترتيب | Cohere, Jina, VoyageAI, Bedrock, OpenRouter |
| التصنيف | OpenAI, OpenAI Compatible, Gemini, TypeSafe, OpenRouter, Laravel Cloud |
| الملفات | OpenAI, Anthropic, Gemini, Azure, OpenRouter |

</div>

يمكن استخدام الـ enum `Laravel\Ai\Enums\Lab` للإشارة إلى الـ providers في شيفرتك بدلًا من السلاسل النصية (string) العادية:

```php
use Laravel\Ai\Enums\Lab;

Lab::Anthropic;
Lab::OpenAI;
Lab::OpenAICompatible;
Lab::Gemini;
// ...
```

<a name="agents"></a>
## الـ agents

الـ agents هي اللبنة الأساسية للتعامل مع الـ providers الخاصة بالذكاء الاصطناعي في Laravel AI SDK. كل agent هو صنف (class) PHP مخصّص يجمع التعليمات وسياق المحادثة والأدوات والـ schema الخاص بالمخرجات اللازمة للتعامل مع model لغوي كبير. فكّر في الـ agent على أنه مساعد متخصص، مثل مدرّب مبيعات أو محلّل مستندات أو روبوت دعم، تضبطه مرة واحدة ثم ترسل إليه الـ prompts متى احتجت في أنحاء تطبيقك.

يمكنك إنشاء agent بأمر Artisan المسمّى `make:agent`:

```shell
php artisan make:agent SalesCoach

php artisan make:agent SalesCoach --structured
```

داخل صنف الـ agent المولَّد، يمكنك تعريف الـ system prompt / التعليمات، وسياق الرسائل، والأدوات المتاحة، والـ schema الخاص بالمخرجات (إن لزم):

```php
<?php

namespace App\Ai\Agents;

use App\Ai\Tools\RetrievePreviousTranscripts;
use App\Models\History;
use App\Models\User;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Messages\Message;
use Laravel\Ai\Promptable;
use Stringable;

class SalesCoach implements Agent, Conversational, HasTools, HasStructuredOutput
{
    use Promptable;

    public function __construct(public User $user) {}

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): Stringable|string
    {
        return 'You are a sales coach, analyzing transcripts and providing feedback and an overall sales strength score.';
    }

    /**
     * Get the list of messages comprising the conversation so far.
     */
    public function messages(): iterable
    {
        return History::where('user_id', $this->user->id)
            ->latest()
            ->limit(50)
            ->get()
            ->reverse()
            ->map(function ($message) {
                return new Message($message->role, $message->content);
            })->all();
    }

    /**
     * Get the tools available to the agent.
     *
     * @return Tool[]
     */
    public function tools(): iterable
    {
        return [
            new RetrievePreviousTranscripts,
        ];
    }

    /**
     * Get the agent's structured output schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'feedback' => $schema->string()->required(),
            'score' => $schema->integer()->min(1)->max(10)->required(),
        ];
    }
}
```

<a name="prompting"></a>
### إرسال الـ prompts إلى الـ agent

لإرسال prompt إلى agent، أنشئ أولًا نسخة (instance) منه باستخدام الدالة `make` أو بالإنشاء المعتاد، ثم استدعِ `prompt`:

```php
$response = (new SalesCoach)
    ->prompt('Analyze this sales transcript...');

return (string) $response;
```

تستخرج الدالة `make` الـ agent من الـ container، ما يتيح الـ dependency injection التلقائي. ويمكنك أيضًا تمرير وسائط (argument) إلى الـ constructor الخاص بالـ agent:

```php
$agent = SalesCoach::make(user: $user);
```

وبتمرير وسائط إضافية إلى الدالة `prompt` يمكنك تجاوز (override) الـ provider أو الـ model أو الـ HTTP timeout الافتراضي عند إرسال الـ prompt:

```php
$response = (new SalesCoach)->prompt(
    'Analyze this sales transcript...',
    provider: Lab::Anthropic,
    model: 'claude-sonnet-5',
    timeout: 120,
);
```

<a name="raw-http-responses"></a>
#### استجابات HTTP الخام

تتيح كل استجابة (response) يُرجعها agent يولّد النصوص الوصول إلى استجابة HTTP الخام القادمة من استدعاء API الخاص بالـ provider، عبر الخاصية `raw`. يمنحك هذا الوصول إلى معلومات خاصة بالـ provider ليست جزءًا من الاستجابة العامة في AI SDK، مثل الـ rate-limit headers ومعرّفات الطلبات (request) أو حقول الـ payload الدقيقة الأخرى:

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...');

$response->raw; // Illuminate\Http\Client\Response|null

$response->raw->header('X-RateLimit-Remaining-Requests');
$response->raw->json('id');
```

في حلقة استدعاء الأدوات (tool-call loop)، تحتفظ كل خطوة بالاستجابة الخام لطلبها الخاص:

```php
foreach ($response->steps as $step) {
    $step->raw?->header('X-RateLimit-Remaining-Requests');
}
```

وتتيح استجابات الصور والتفريغ الصوتي والـ embeddings وإعادة الترتيب والتصنيف والملفات الخاصية `raw` نفسها. فمثلًا، يمكنك قراءة التكلفة التي يُبلغ عنها OpenRouter لطلب ما:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for(['Hello world'])->generate(provider: 'openrouter');

$response->raw?->json('usage.cost');
```

> **ملاحظة:** تكون الخاصية `raw` مساوية لـ`null` عند عمل streaming للاستجابة، وعند استخدام الـ provider Bedrock (الذي ينفّذ استدعاءات API عبر AWS SDK بدلًا من عميل (client) HTTP)، وفي الـ embeddings التي قُدّمت بالكامل من الـ [cache](#caching-embeddings)، وفي الاستجابات التي عُمل لها serialization، وفي الـ fake responses ما لم تُمرَّر استجابة خام صراحةً عبر `withRawResponse`.

<a name="conversation-context"></a>
### سياق المحادثة

إذا كان الـ agent ينفّذ (implement) الواجهة `Conversational`، فيمكنك استخدام الدالة `messages` لإرجاع سياق المحادثة السابقة، إن وُجد:

```php
/**
 * Get the list of messages comprising the conversation so far.
 */
public function messages(): iterable
{
    return $this->user->history()
        ->latest()
        ->limit(50)
        ->get()
        ->reverse()
        ->map(fn ($message) => new Message(
            $message->role, $message->content,
        ))->all();
}
```

وإذا كان الـ agent لا ينفّذ الواجهة `Conversational`، فيمكنك استخدام الدالة `withMessages` لتزويده بسجل المحادثة لتشغيل واحد، مثل سجل ترسله الـ frontend في تطبيقك:

```php
use Laravel\Ai\Messages\Message;

$response = (new SalesCoach)
    ->withMessages([
        new Message('user', 'Analyze this sales transcript...'),
        new Message('assistant', 'The rep never asked for the close.'),
    ])
    ->prompt('What should they say next time?');
```

الـ agents التي تنفّذ الواجهة `Conversational` تحمّل سجلها بنفسها، لذا فإن الجمع بين الأسلوبين سيؤدي إلى رمي استثناء `LogicException`.

<a name="remembering-conversations"></a>
#### تذكّر المحادثات

> **تحذير:** قبل استخدام الـ trait `RemembersConversations`، يجب أن تنشر الـ migrations الخاصة بـ AI SDK وتشغّلها باستخدام أمر Artisan المسمّى `vendor:publish`. ستنشئ هذه الـ migrations جداول قاعدة البيانات اللازمة لتخزين المحادثات.

إذا أردت أن يخزّن Laravel سجل المحادثة للـ agent ويسترجعه تلقائيًا، فيمكنك استخدام الـ trait `RemembersConversations`. يوفّر هذا الـ trait طريقة بسيطة لحفظ رسائل المحادثة في قاعدة البيانات دون تنفيذ (implement) الواجهة `Conversational` يدويًا:

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Concerns\RemembersConversations;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Promptable;

class SalesCoach implements Agent, Conversational
{
    use Promptable, RemembersConversations;

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): string
    {
        return 'You are a sales coach...';
    }
}
```

عند استخدام الـ trait `RemembersConversations`، لا تعرّف الدالة `messages` يدويًا في صنف (class) الـ agent. فإذا وُجدت الدالة `messages` فستكون لها الأولوية على تنفيذ الـ trait، ولن يُحمَّل سجل المحادثة من قاعدة البيانات.

لبدء محادثة جديدة لمستخدم، استدعِ الدالة `forUser` قبل إرسال الـ prompt:

```php
$response = (new SalesCoach)->forUser($user)->prompt('Hello!');

$conversationId = $response->conversationId;
```

يُرجَع معرّف المحادثة مع الاستجابة (response) ويمكن تخزينه للرجوع إليه لاحقًا. وإذا أردت استرجاع جميع محادثات المستخدم باستخدام Eloquent، فيمكنك إضافة الـ trait `HasConversations` إلى الـ model الخاص بالمستخدم:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Ai\Concerns\HasConversations;

class User extends Authenticatable
{
    use HasConversations;
}
```

بعد إضافة الـ trait إلى الـ model، يمكنك استرجاع محادثات المستخدم وعمل query عليها عبر العلاقة `conversations`:

```php
$conversations = $user->conversations()
    ->latest('updated_at')
    ->paginate(20);
```

ولمتابعة محادثة قائمة، استخدم الدالة `continue`:

```php
$response = (new SalesCoach)
    ->continue($conversationId, as: $user)
    ->prompt('Tell me more about that.');
```

ويمكن استخدام الدالة `continueOrStart` لمتابعة المحادثة المحدّدة، أو بدء محادثة جديدة إذا كان المعرّف المعطى `null`:

```php
$response = (new SalesCoach)
    ->continueOrStart($conversationId, as: $user)
    ->prompt('Hello!');
```

عند استخدام الـ trait `RemembersConversations`، تُحمَّل الرسائل السابقة تلقائيًا وتُضمَّن في سياق المحادثة عند إرسال الـ prompt. وتُخزَّن الرسائل الجديدة (من المستخدم ومن المساعد) تلقائيًا بعد كل تفاعل. كما تحتوي كل استجابة على معرّفات المحادثة والرسائل التي خُزّنت:

```php
$response->conversationId;
$response->userMessageId;
$response->assistantMessageId;
```

افتراضيًا، يولّد AI SDK عنوانًا لكل محادثة جديدة عبر طلب (request) ذكاء اصطناعي إضافي. وإذا أردت تعطيل العناوين التي يولّدها الذكاء الاصطناعي، فيمكنك ضبط خيار الإعدادات `ai.conversations.generate_title` على `false` في ملف إعدادات تطبيقك `config/ai.php`:

```php
'conversations' => [
    'generate_title' => false,
],
```

وعند تعطيل العناوين المولّدة بالذكاء الاصطناعي، تُستخدم بدلًا منها نسخة مقتطعة من الـ prompt الأول عنوانًا للمحادثة.

<a name="conversation-participants"></a>
#### المشاركون في المحادثة

مع أن المستخدمين هم أكثر المشاركين في المحادثات شيوعًا، يمكن أن تنتمي المحادثات إلى أي Eloquent model. استخدم الدالة `forParticipant` لبدء محادثة لنوع (type) آخر من الـ models:

```php
$response = (new SalesCoach)
    ->forParticipant($team)
    ->prompt('Review our latest sales results.');
```

يُخزَّن صنف الربط متعدد الأشكال (morph class) للمشارك ومفتاحه الأساسي (primary key) مع المحادثة. لذلك فإن الـ models المختلفة الأنواع التي لها المفتاح الأساسي نفسه، مثل `User` بالمعرّف `1` و`Team` بالمعرّف `1`، لها سجلات محادثة منفصلة. والدالة `forUser` اسم مستعار (alias) لـ`forParticipant`.

ويمكنك متابعة آخر محادثة للمشارك مع الـ agent باستخدام الدالة `continueLastConversation`. تنحصر المحادثات في نطاق الـ agent، فلا تُتابَع إلا المحادثات التي شارك فيها هذا الـ agent:

```php
$response = (new SalesCoach)
    ->continueLastConversation($team)
    ->prompt('Tell me more about that.');
```

وعند متابعة محادثة محدّدة، مرّر المشارك إلى الدالة `continue`:

```php
$response = (new SalesCoach)
    ->continue($conversationId, as: $team)
    ->prompt('Tell me more about that.');
```

يمكن إضافة الـ trait `HasConversations` إلى أي Eloquent model يشارك في المحادثات. والعلاقة `conversations` الناتجة هي علاقة (relationship) polymorphic محصورة بنوع ذلك الـ model ومفتاحه الأساسي. ويمكنك أيضًا الوصول إلى المشارك الذي يملك المحادثة عبر العلاقة العكسية:

```php
$conversations = $team->conversations;

$participant = $conversation->participant;
```

إذا كان تطبيقك يستخدم عدة أنواع من الـ models الخاصة بالمشاركين، ففكّر في تعريف [خريطة الأنواع متعددة الأشكال (morph map) في Eloquent](/docs/{{version}}/eloquent-relationships#custom-polymorphic-types) حتى لا ترتبط أنواع المشاركين المخزّنة بأسماء أصناف (class) الـ models في تطبيقك.

> [!WARNING]
> لا تتحقق الدالتان `continue` و`continueOrStart` من أن المشارك المعطى يملك المحادثة. ينبغي أن يتحقق تطبيقك من تفويض الوصول (authorize) إلى المحادثة قبل متابعتها.

<a name="inspecting-stored-conversations"></a>
#### فحص المحادثات المخزّنة

عند عرض محادثة لمستخدميك، كثيرًا ما تحتاج إلى تفاصيل مثل معرّفات الرسائل والطوابع الزمنية واستدعاءات الأدوات. يمكنك استخراج مخزن المحادثات من الـ service container لقراءة الرسائل المخزّنة دون عمل query مباشرة على جداول AI SDK:

```php
use Laravel\Ai\Contracts\ConversationStore;

$store = app(ConversationStore::class);
```

تُرجَع الرسائل مع pagination بدءًا من الأحدث باستخدام cursor، على شكل نسخ (instance) من `StoredMessage` تحتوي على معرّف كل رسالة وطوابعها الزمنية وبيانات استخدامها والـ metadata الخاصة بها ومرفقاتها:

```php
$messages = $store->paginateConversationMessages($conversationId, perPage: 25);

foreach ($messages as $message) {
    $message->id;
    $message->role;
    $message->content;
    $message->createdAt;
    $message->usage;
    $message->status;
}
```

يُخزَّن كل دور (turn)، وهو يتألف من prompt المستخدم ورد المساعد، على شكل قائمة خطوات. والخطوة هي طلب (request) واحد إلى الـ provider، لذا فإن الدور الذي يستدعي فيه الـ model أدوات سيحتوي على عدة خطوات. وتُسجَّل نتيجة كل أداة على استدعاء الأداة الذي أنتجها. وتُسطّح الدوال `toolCalls` و`providerToolCalls` و`toolResults` هذه الخطوات بالترتيب، فلا تحتاج إلى المرور عليها بنفسك:

```php
$message->steps;

$message->toolCalls();
$message->providerToolCalls();
$message->toolResults();
```

يحتوي استدعاء الأداة على `result` بعد تنفيذه. أما استدعاءات الأدوات التي تحتوي على `approval_reason` ولا تحتوي على `result` فما زالت تنتظر [موافقة على الأداة](#human-tool-approval).

تحتوي الخاصية `status` على نسخة من `Laravel\Ai\Enums\MessageStatus`. يُخزَّن الدور الذي فشل في منتصفه بالحالة `Failed` مع الخطوات التي أنجزها قبل الفشل، فتبقى استدعاءات الأدوات التي نُفّذت قبل الفشل في السجل. وعند متابعة المحادثة، يُرسَل إلى الـ model أي استدعاء أداة بلا نتيجة مسجّلة موسومًا بأنه مقاطَع، لأن Laravel لا يستطيع تحديد ما إذا كان قد نُفّذ.

وقبل متابعة محادثة عبر معرّف تقدّمه الـ frontend في تطبيقك، يجب أن تتحقق من أن المحادثة خُزّنت للمشارك المعطى:

```php
abort_unless($store->conversationBelongsTo(
    $conversationId, $user->getMorphClass(), $user->getKey()
), 403);
```

وإذا كان الدور الأخير متوقفًا في انتظار [موافقة على أداة](#human-tool-approval)، فيمكنك عرض استدعاءات الأدوات المعلّقة فيه بعد إعادة تحميل الصفحة دون استئناف التشغيل:

```php
foreach ($store->pendingApprovalsFor($conversationId) as $approval) {
    // $approval->id, $approval->tool, $approval->arguments, $approval->reason...
}
```

تُعرَّف دوال الصنف (method) هذه في الـ contracts `PaginatesConversations` و`VerifiesConversationOwnership` و`ResolvesPendingApprovals`. ينفّذ (implement) مخزن قاعدة البيانات المضمّن الـ contracts الثلاثة جميعها، بينما يمكن لمخزن مخصّص أن ينفّذ الـ contracts التي يحتاج إليها فقط.

<a name="structured-output"></a>
### المخرجات المنظّمة

إذا أردت أن يُرجع الـ agent مخرجات منظّمة، فنفّذ (implement) الواجهة `HasStructuredOutput`، التي تتطلب أن يعرّف الـ agent الدالة `schema`:

```php
<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;

class SalesCoach implements Agent, HasStructuredOutput
{
    use Promptable;

    // ...

    /**
     * Get the agent's structured output schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'score' => $schema->integer()->required(),
        ];
    }
}
```

عند إرسال prompt إلى agent يُرجع مخرجات منظّمة، يمكنك الوصول إلى `StructuredAgentResponse` المُرجَعة كما لو كانت مصفوفة (array):

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...');

return $response['score'];
```

<a name="structured-output-nested-objects"></a>
#### الكائنات المتداخلة

لتعريف مخرجات منظّمة متداخلة (nested)، استخدم الدالة `object` مع closure:

```php
<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;

class SalesCoach implements Agent, HasStructuredOutput
{
    use Promptable;

    // ...

    /**
     * Get the agent's structured output schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'score' => $schema->integer()->required(),
            'metadata' => $schema->object(fn ($schema) => [
                'confidence' => $schema->string()->enum(['low', 'medium', 'high'])->required(),
                'language' => $schema->string()->required(),
            ])->required(),
        ];
    }
}
```

<a name="structured-output-arrays-of-objects"></a>
#### مصفوفات الكائنات

إذا كان ينبغي أن يُرجع الـ agent قائمة من العناصر المنظّمة، فاجمع بين الدالتين `array` و`object`:

```php
public function schema(JsonSchema $schema): array
{
    return [
        'feedback' => $schema->array()
            ->items(
                $schema->object(fn ($schema) => [
                    'comment' => $schema->string()->required(),
                    'score' => $schema->integer()->required(),
                ])
            )
            ->required(),
    ];
}
```

وإذا كان من الممكن أن تطابق القيمة واحدًا من عدة schemas، فاستخدم الدالة `anyOf`:

```php
public function schema(JsonSchema $schema): array
{
    return [
        'content' => $schema->anyOf([
            $schema->object(fn ($schema) => [
                'type' => $schema->string()->enum(['article'])->required(),
                'title' => $schema->string()->required(),
            ]),
            $schema->object(fn ($schema) => [
                'type' => $schema->string()->enum(['image'])->required(),
                'url' => $schema->string()->required(),
            ]),
        ])->required(),
    ];
}
```

<a name="attachments"></a>
### المرفقات

عند إرسال الـ prompt، يمكنك أيضًا تمرير مرفقات معه ليتمكن الـ model من فحص الصور والمستندات:

```php
use App\Ai\Agents\SalesCoach;
use Laravel\Ai\Files;

$response = (new SalesCoach)->prompt(
    'Analyze the attached sales transcript...',
    attachments: [
        Files\Document::fromStorage('transcript.pdf'), // Attach a document from a filesystem disk...
        Files\Document::fromPath('/home/laravel/transcript.md'), // Attach a document from a local path...
        $request->file('transcript'), // Attach an uploaded file...
    ]
);
```

وبالمثل، يمكن استخدام الصنف `Laravel\Ai\Files\Image` لإرفاق الصور بالـ prompt:

```php
use App\Ai\Agents\ImageAnalyzer;
use Laravel\Ai\Files;

$response = (new ImageAnalyzer)->prompt(
    'What is in this image?',
    attachments: [
        Files\Image::fromStorage('photo.jpg'), // Attach an image from a filesystem disk...
        Files\Image::fromPath('/home/laravel/photo.jpg'), // Attach an image from a local path...
        $request->file('photo'), // Attach an uploaded file...
    ]
);
```

<a name="streaming"></a>
### الـ streaming

يمكنك عمل streaming لاستجابة (response) الـ agent باستدعاء الدالة `stream`. ويمكن إرجاع `StreamableAgentResponse` المُرجَعة من route لإرسال استجابة streaming (SSE) إلى العميل (client) تلقائيًا:

```php
use App\Ai\Agents\SalesCoach;

Route::get('/coach', function () {
    return (new SalesCoach)->stream('Analyze this sales transcript...');
});
```

ويمكن استخدام الدالة `then` لتمرير closure يُستدعى عند اكتمال عمل streaming للاستجابة كاملة إلى العميل:

```php
use App\Ai\Agents\SalesCoach;
use Laravel\Ai\Responses\StreamedAgentResponse;

Route::get('/coach', function () {
    return (new SalesCoach)
        ->stream('Analyze this sales transcript...')
        ->then(function (StreamedAgentResponse $response) {
            // $response->text, $response->events, $response->usage...
        });
});
```

وبدلًا من ذلك، يمكنك المرور يدويًا على الأحداث (event) الصادرة عبر الـ streaming:

```php
$stream = (new SalesCoach)->stream('Analyze this sales transcript...');

foreach ($stream as $event) {
    // ...
}
```

تحتوي الاستجابة أيضًا على استدلال الـ model (reasoning) وعلى أي مصادر استشهد بها. ويُخزَّن الاثنان مع رسالة المساعد عند استخدام الـ trait `RemembersConversations`:

```php
use Laravel\Ai\Responses\StreamedAgentResponse;

(new SalesCoach)
    ->stream('Analyze this sales transcript...')
    ->then(function (StreamedAgentResponse $response) {
        $response->reasoning; // '' unless the model returned reasoning text...
        $response->meta->citations;
    });
```

والاستدلال متاح أيضًا في الاستجابات التي تُرجعها الدالة `prompt`.

<a name="streaming-using-the-vercel-ai-sdk-protocol"></a>
<a name="stream-protocols"></a>
#### بروتوكولات الـ streaming

افتراضيًا، تستخدم الاستجابات (response) المُرسَلة عبر الـ streaming صيغة الأحداث (event) الخاصة بـ AI SDK. لكن يمكنك استخدام بروتوكول streaming خاص بالـ frontend بدلًا منها، ما يتيح لك ربط الـ agent بواجهة (interface) محادثة موجودة بدلًا من بناء واجهة خاصة بك.

يمكنك عمل streaming للأحداث باستخدام [بروتوكول الـ streaming في Vercel AI SDK](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol) باستدعاء الدالة `usingVercelDataProtocol` على الاستجابة التي تدعم الـ streaming:

```php
use App\Ai\Agents\SalesCoach;

Route::get('/coach', function () {
    return (new SalesCoach)
        ->stream('Analyze this sales transcript...')
        ->usingVercelDataProtocol();
});
```

ويمكنك تمرير معرّف رسالة إذا كان الـ frontend في تطبيقك يعيّن معرّفاته الخاصة:

```php
->usingVercelDataProtocol($request->string('messageId'));
```

وبدلًا من ذلك، يمكن استخدام الدالة `usingAgentUserInteractionProtocol` لعمل streaming وفق [بروتوكول Agent User Interaction (AG-UI)](https://docs.ag-ui.com):

```php
Route::post('/coach', function (Request $request) {
    return (new SalesCoach)
        ->forUser($request->user())
        ->stream($request->string('prompt'))
        ->usingAgentUserInteractionProtocol();
});
```

الوسيطان `threadId` و`runId` اختياريان، وقيمتاهما الافتراضيتان معرّف المحادثة ومعرّف الاستدعاء:

```php
->usingAgentUserInteractionProtocol(
    threadId: $request->input('threadId'),
    runId: $request->input('runId'),
);
```

ولاستخدام بروتوكول لا ينفّذه (implement) AI SDK، يمكنك تمرير تنفيذك الخاص للواجهة `Laravel\Ai\Streaming\Protocols\StreamProtocol` إلى الدالة `usingProtocol`:

```php
use App\Ai\Protocols\CustomProtocol;

return (new SalesCoach)
    ->stream('Analyze this sales transcript...')
    ->usingProtocol(new CustomProtocol);
```

<a name="chat-requests"></a>
<a name="frontend-integration"></a>
#### التكامل مع الـ frontend

لإضافة واجهة (interface) محادثة إلى صفحات تطبيقك، استخدم [محادثة الويب في Laravel Converse](/docs/{{version}}/converse#web-chat).

وإذا كنت تبني واجهتك الخاصة بمكتبة مثل `useChat` من Vercel أو CopilotKit، فكل ما يحتاج إليه تطبيقك هو معالجة الطلبات (request) التي ترسلها. يحتوي كل طلب على سجل المحادثة وأحدث رسالة من المستخدم وأي ردود على طلبات الموافقة على الأدوات.

تحوّل الدالتان `Vercel::chat` و`AgentUserInteraction::chat` هذا الطلب إلى كائن (object) يمكن تمريره مباشرةً إلى الدالة `stream` في الـ agent:

```php
use Laravel\Ai\Vercel\Vercel;

Route::post('/chat', function (Request $request) {
    $chat = Vercel::chat($request);

    return (new SupportAgent)
        ->withMessages($chat->history())
        ->stream($chat)
        ->usingProtocol($chat->protocol());
});
```

إذا كان الطلب يحتوي على [قرارات الموافقة](#human-tool-approval)، فسيستأنف الـ agent عمله بناءً على تلك القرارات. وإلا تُرسَل إلى الـ agent أحدث رسالة من المستخدم في الطلب مع مرفقاتها. وتُرجع الدالة `protocol` البروتوكول الذي يستخدمه العميل (client).

> [!NOTE]
> الـ agents التي تنفّذ (implement) الواجهة `Conversational` تحمّل سجلها بنفسها، لذا يمكن حذف الدالة `withMessages`.

وتوفّر الدالة `AgentUserInteraction::chat` الـ API نفسه لعملاء AG-UI، إضافةً إلى معرّفي سلسلة المحادثة (thread) والتشغيل (run) في الطلب:

```php
use Laravel\Ai\AgentUserInteraction\AgentUserInteraction;

$chat = AgentUserInteraction::chat($request);

$chat->threadId();
$chat->runId();
```

ويمكنك أيضًا تحويل الرسائل المخزّنة إلى الصيغة التي يتوقعها العميل، ليتمكن من عرض محادثة سابقة، كما في حالة إعادة تحميل الصفحة:

```php
$messages = $conversation->messages()->oldest()->get();

return ['messages' => Vercel::toUiMessages($messages)];
```

وتجري الدالة `AgentUserInteraction::toClientState` التحويل نفسه لعملاء AG-UI، وتُرجع إضافةً إلى ذلك أي مقاطعات موافقة معلّقة:

```php
return AgentUserInteraction::toClientState($messages);
```

<a name="broadcasting"></a>
### الـ broadcasting

يمكنك عمل broadcast لأحداث (event) الـ streaming بعدة طرق. أولًا، يمكنك ببساطة استدعاء الدالة `broadcast` أو `broadcastNow` على حدث من أحداث الـ streaming:

```php
use App\Ai\Agents\SalesCoach;
use Illuminate\Broadcasting\Channel;

$stream = (new SalesCoach)->stream('Analyze this sales transcript...');

foreach ($stream as $event) {
    $event->broadcast(new Channel('channel-name'));
}
```

أو يمكنك استدعاء الدالة `broadcastOnQueue` في الـ agent لوضع عملية الـ agent في الـ queue وعمل broadcast للأحداث فور توفرها:

```php
(new SalesCoach)->broadcastOnQueue(
    'Analyze this sales transcript...',
    new Channel('channel-name'),
);
```

يجري broadcast لكل حدث باسم نوعه (type)، مثل `stream_start` و`text_delta` و`tool_call` و`tool_result` و`stream_end`. أما الأخطاء التي يُرجعها الـ provider فيجري لها broadcast دائمًا باسم `error`، ويتوفر رمز الخطأ الخاص بالـ provider في المفتاح `type` ضمن الـ payload. وعند فشل broadcast موضوع في الـ queue، يجري broadcast للحدث `stream_failed` لتتوقف الـ frontend عن انتظار الاستجابة (response). ولأن هذه [أسماء broadcast مخصّصة](/docs/{{version}}/broadcasting#broadcast-name)، يجب أن تسبقها بنقطة `.` عند [الاستماع إليها باستخدام Laravel Echo](/docs/{{version}}/broadcasting#listening-for-events):

```js
Echo.channel('channel-name')
    .listen('.text_delta', (event) => {
        // event.delta...
    })
    .listen('.error', (event) => {
        // event.type, event.message...
    })
    .listen('.stream_failed', (event) => {
        // ...
    });
```

<a name="skipping-oversized-events"></a>
#### تخطّي الأحداث كبيرة الحجم

تحدّ بعض منصات الـ broadcasting حجم رسائل WebSocket بنحو 10KB. وقد تتجاوز أحداث (event) الـ stream الثقيلة بالبيانات، مثل نتائج الأدوات الكبيرة، هذا الحد فيفشل الـ broadcasting. يمكنك استبعاد أنواع (type) أحداث محدّدة من الـ broadcasting باستخدام سمة PHP (attribute) `WithoutBroadcasting`:

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Attributes\WithoutBroadcasting;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Promptable;
use Laravel\Ai\Streaming\Events\ToolCall;
use Laravel\Ai\Streaming\Events\ToolResult;

#[WithoutBroadcasting(ToolCall::class, ToolResult::class)]
class SearchAgent implements Agent, HasTools
{
    use Promptable;

    // ...
}
```

لا يجري broadcast للأحداث المستبعدة أبدًا، لكنها تُحفَظ مع ذلك في الجدول `agent_conversation_messages`، فتستطيع الـ frontend تحميل بيانات الأداة كاملة بعد اكتمال الـ stream. ويعمل هذا مع الـ broadcasting الذي يعمل في الـ queue (`broadcastOnQueue`) والـ broadcasting المتزامن (synchronous) (`broadcast` / `broadcastNow`) على حد سواء.

<a name="queueing"></a>
### استخدام الـ queue

باستخدام الدالة `queue` في الـ agent، يمكنك إرسال prompt إلى الـ agent مع السماح له بمعالجة الاستجابة (response) في الخلفية، فيبقى تطبيقك سريعًا ومتجاوبًا. ويمكن استخدام الدالتين `then` و`catch` لتسجيل closures تُستدعى عند توفر الاستجابة أو عند حدوث استثناء (exception):

```php
use Illuminate\Http\Request;
use Laravel\Ai\Responses\AgentResponse;
use Throwable;

Route::post('/coach', function (Request $request) {
    (new SalesCoach)
        ->queue($request->input('transcript'))
        ->then(function (AgentResponse $response) {
            // ...
        })
        ->catch(function (Throwable $e) {
            // ...
        });

    return back();
});
```

<a name="tools"></a>
### الأدوات

يمكن استخدام الأدوات (tools) لمنح الـ agents وظائف إضافية تستعين بها أثناء الرد على الـ prompts. ويمكن إنشاء الأدوات بأمر Artisan المسمّى `make:tool`:

```shell
php artisan make:tool RandomNumberGenerator
```

ستوضع الأداة المولَّدة في المجلد `app/Ai/Tools` في تطبيقك. تحتوي كل أداة على الدالة `handle` التي يستدعيها الـ agent عندما يحتاج إلى استخدام الأداة:

```php
<?php

namespace App\Ai\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

class RandomNumberGenerator implements Tool
{
    /**
     * Get the description of the tool's purpose.
     */
    public function description(): Stringable|string
    {
        return 'This tool may be used to generate cryptographically secure random numbers.';
    }

    /**
     * Execute the tool.
     */
    public function handle(Request $request): Stringable|string
    {
        return (string) random_int($request['min'], $request['max']);
    }

    /**
     * Get the tool's schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'min' => $schema->integer()->min(0)->required(),
            'max' => $schema->integer()->required(),
        ];
    }
}
```

بعد تعريف أداتك، يمكنك إرجاعها من الدالة `tools` في أي agent لديك:

```php
use App\Ai\Tools\RandomNumberGenerator;

/**
 * Get the tools available to the agent.
 *
 * @return Tool[]
 */
public function tools(): iterable
{
    return [
        new RandomNumberGenerator,
    ];
}
```

<a name="runtime-tool-overrides"></a>
#### تجاوز الأدوات وقت التشغيل

يمكن استخدام الدالة `withTools` لاستبدال الأدوات التي تعلنها نسخة (instance) agent معيّنة. يفيد هذا في مجموعات الأدوات الخاصة بكل مستأجر أو المرتبطة بالـ feature flags:

```php
$response = (new SupportAgent)
    ->withTools([new LookupOrder])
    ->prompt('Where is order 12345?');
```

ويمكنك أيضًا تمرير closure يتلقى الأدوات التي أعلنها الـ agent، ما يتيح لك الإضافة إليها أو تصفيتها:

```php
$response = (new SupportAgent)
    ->withTools(fn (array $tools) => [...$tools, new LookupOrder])
    ->prompt('Where is order 12345?');
```

<a name="validating-tool-arguments"></a>
#### التحقق من صحة وسائط الأدوات

مع أن الـ schema الخاص بالأداة يقيّد الوسائط (argument) التي يمكن للـ model تقديمها، يمكنك التحقق من صحة (validation) الوسائط الواردة باستخدام الدالة `validate` في الطلب (request):

```php
public function handle(Request $request): Stringable|string
{
    $validated = $request->validate([
        'city' => 'required|string',
        'days' => 'required|integer|max:7',
    ]);

    return $this->forecast($validated['city'], $validated['days']);
}
```

عند فشل التحقق من الصحة، تُرجَع رسائله إلى الـ model بوصفها نتيجة الأداة، ما يتيح له تصحيح الوسائط واستدعاء الأداة من جديد.

<a name="repairing-tool-calls"></a>
#### إصلاح استدعاءات الأدوات

استخدم سمة PHP (attribute) `RepairToolCalls` ليتمكن الـ agent من التعافي عندما يستدعي الـ model أداة محلية غير معروفة. يعيد Laravel الاستدعاء الفاشل إلى الـ model مع أسماء الأدوات المحلية المتاحة، ليصحّح الاستدعاء:

```php
use Laravel\Ai\Attributes\RepairToolCalls;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Promptable;

#[RepairToolCalls]
class SupportAgent implements Agent, HasTools
{
    use Promptable;

    // ...
}
```

وعندما يشتق Laravel الحد الأقصى لعدد الخطوات تلقائيًا، تضيف هذه السمة خطوة واحدة للاستدعاء المُصلَح. أما الحدود الصريحة `MaxSteps` فلا تتغير.

<a name="handling-tool-failures"></a>
#### معالجة إخفاقات الأدوات

عندما ترمي أداة استثناءً (exception)، يستمر تشغيل الـ agent. يُبلَّغ معالج الاستثناءات في تطبيقك بالاستثناء، ويجري عمل dispatch لـ[الحدث](#events) `ToolFailed`، ويتلقى الـ model الإخفاق بوصفه نتيجة الأداة، فيستطيع أن يشرح ما حدث أو يجرّب نهجًا آخر. فمثلًا، إذا رمت أداة استثناءً برسالة «Order 1234 can no longer be refunded.»، فإن الـ model يتلقى:

```text
The tool call failed: Order 1234 can no longer be refunded.
```

تتوفر النتيجة الفاشلة عبر `toolResults` في الاستجابة (response)، وتُصدرها الاستجابات المُرسَلة عبر الـ streaming في صورة حدث `tool_result` فاشل. وتُعامَل [الـ sub-agents](#sub-agents) المستخدمة كأدوات بالطريقة نفسها عندما ترمي استثناءً.

<a name="similarity-search"></a>
#### البحث بالتشابه

تتيح الأداة `SimilaritySearch` للـ agents البحث عن مستندات مشابهة لـ query معيّن باستخدام متجهات الـ embeddings المخزّنة في قاعدة بياناتك. يفيد هذا في التوليد المعزَّز بالاسترجاع (RAG) عندما تريد منح الـ agents إمكانية البحث في بيانات تطبيقك.

أبسط طريقة لإنشاء أداة بحث بالتشابه هي استخدام الدالة `usingModel` مع Eloquent model يحتوي على متجهات الـ embeddings:

```php
use App\Models\Document;
use Laravel\Ai\Tools\SimilaritySearch;

public function tools(): iterable
{
    return [
        SimilaritySearch::usingModel(Document::class, 'embedding'),
    ];
}
```

الوسيط (argument) الأول هو صنف (class) الـ Eloquent model، والوسيط الثاني هو العمود الذي يحتوي على متجهات الـ embeddings.

ويمكنك أيضًا تحديد حد أدنى للتشابه بين `0.0` و`1.0` وتمرير closure لتخصيص الـ query:

```php
SimilaritySearch::usingModel(
    model: Document::class,
    column: 'embedding',
    minSimilarity: 0.7,
    limit: 10,
    query: fn ($query) => $query->where('published', true),
),
```

ولمزيد من التحكم، يمكنك إنشاء أداة بحث بالتشابه بـ closure مخصّص يُرجع نتائج البحث:

```php
use App\Models\Document;
use Laravel\Ai\Tools\SimilaritySearch;

public function tools(): iterable
{
    return [
        new SimilaritySearch(using: function (string $query) {
            return Document::query()
                ->where('user_id', $this->user->id)
                ->whereVectorSimilarTo('embedding', $query)
                ->limit(10)
                ->get();
        }),
    ];
}
```

ويمكنك تخصيص وصف الأداة باستخدام الدالة `withDescription`:

```php
SimilaritySearch::usingModel(Document::class, 'embedding')
    ->withDescription('Search the knowledge base for relevant articles.'),
```

<a name="deferred-tool-loading"></a>
### تأجيل تحميل الأدوات

افتراضيًا، تُرسَل كل أداة يعرضها الـ agent إلى الـ provider مع كل طلب (request). وعندما يوفّر الـ agent عددًا كبيرًا من الأدوات، يستهلك ذلك tokens وقد يقلّل دقة اختيار الـ model للأدوات. وباستخدام أداة الـ provider `ToolSearch` مع OpenAI أو Azure أو Anthropic، يمكنك تأجيل تعريفات الأدوات بحيث لا يحمّلها الـ provider إلا عند الحاجة إليها:

```php
use App\Ai\Tools\RefundOrder;
use App\Ai\Tools\SearchInvoices;
use App\Ai\Tools\Weather;
use Laravel\Ai\Providers\Tools\ToolSearch;

public function tools(): iterable
{
    return [
        new Weather,
        new ToolSearch(tools: [
            new SearchInvoices,
            new RefundOrder,
        ]),
    ];
}
```

لا تتطلب الأدوات المغلَّفة أي تعديل. سيبحث عنها الـ provider ويحمّلها عندما تكون ذات صلة بالـ prompt، وبعدها يستطيع الـ agent استدعاءها كأي أداة أخرى.

عند استخدام Anthropic، يمكن استخدام الوسيط `strategy` لتحديد كيفية بحث الـ provider عن الأدوات المؤجَّلة. الاستراتيجيتان المدعومتان هما `regex` (الافتراضية) و`bm25`:

```php
new ToolSearch(tools: [new SearchInvoices], strategy: 'bm25'),
```

وعند استخدام Anthropic، يمكن تمرير خيارات إضافية خاصة بالـ provider إلى أداة البحث باستخدام الدالة `withProviderOptions`:

```php
(new ToolSearch(tools: [new SearchInvoices]))
    ->withProviderOptions(['cache_control' => ['type' => 'ephemeral']]),
```

> [!WARNING]
> سترمي الـ providers التي لا تدعم البحث عن الأدوات استثناءً (exception) بدلًا من تجاهل الأدوات المؤجَّلة بصمت. وإضافةً إلى ذلك، يشترط Anthropic تمرير أداة واحدة على الأقل خارج الـ wrapper `ToolSearch`.

<a name="file-storage-tools"></a>
### أدوات تخزين الملفات

يتيح لك الـ tool factory `FileStorage` منح الـ agents إمكانية الوصول إلى [الـ filesystem disk](/docs/{{version}}/filesystem) في Laravel. تُرجع الدالة `all` أدوات تتيح للـ agent سرد الملفات في الـ disk المعطى وقراءتها وفحصها وتوليد روابط URL لها وكتابتها وحذفها ونسخها ونقلها:

```php
use Laravel\Ai\Tools\FileStorage;

public function tools(): iterable
{
    return FileStorage::all('local');
}
```

وإذا كان ينبغي أن يقتصر الـ agent على فحص الملفات، فاستخدم الدالة `readOnly`:

```php
return FileStorage::readOnly('local');
```

تُرجع كلتاهما `Illuminate\Support\Collection`، ما يتيح لك مواصلة تصفية الأدوات المقدَّمة إلى الـ agent:

```php
use Laravel\Ai\Tools\Filesystem\DeleteFile;

return FileStorage::all('s3')
    ->reject(fn ($tool) => $tool instanceof DeleteFile);
```

<a name="mcp-tools"></a>
### أدوات MCP

إذا كان تطبيقك يستخدم [Laravel MCP](/docs/{{version}}/mcp)، فيمكنك منح الـ agents أدوات تعرضها خوادم (server) [Model Context Protocol](https://modelcontextprotocol.io). وباستخدام [عميل (client) Laravel MCP](/docs/{{version}}/mcp#client) يمكنك الاتصال بخادم MCP بعيد أو محلي وتمرير أدواته مباشرةً إلى الـ agent.

> [!NOTE]
> تتطلب أدوات MCP تثبيت الـ package [Laravel MCP](/docs/{{version}}/mcp) في تطبيقك.

ولأن الدالة `tools` في عميل MCP تُرجع collection، فوزّع عناصرها داخل مصفوفة `tools` في الـ agent باستخدام معامل العملية (operator) `...`:

```php
use App\Ai\Tools\RandomNumberGenerator;
use Laravel\Mcp\Client;

/**
 * Get the tools available to the agent.
 *
 * @return Tool[]
 */
public function tools(): iterable
{
    return [
        ...Client::web('https://mcp.example.com')
            ->withToken($token)
            ->tools(),

        new RandomNumberGenerator,
    ];
}
```

يغلّف AI SDK كل أداة MCP تلقائيًا ليتمكن الـ agent من استدعائها كأي أداة أخرى. ويمكنك أيضًا استخدام [عميل MCP مسمّى](/docs/{{version}}/mcp#named-clients):

```php
use Laravel\Mcp\Facades\Mcp;

public function tools(): iterable
{
    return [
        ...Mcp::client('github')->tools(),
    ];
}
```

أو الاتصال بـ[خادم MCP محلي](/docs/{{version}}/mcp#client-connecting):

```php
use Laravel\Mcp\Client;

public function tools(): iterable
{
    return [
        ...Client::local('php', ['artisan', 'mcp:start'])->tools(),
    ];
}
```

لمزيد من المعلومات عن إنشاء عملاء MCP ومصادقتهم (authentication)، بما في ذلك الـ bearer tokens وOAuth، راجع [توثيق عميل MCP](/docs/{{version}}/mcp#client).

<a name="skills"></a>
### المهارات

[Agent Skills](https://agentskills.io) (مهارات الـ agents) هي مجلدات تحتوي على تعليمات وملفات داعمة تعلّم الـ agent كيفية تنفيذ مهمة محدّدة. ولأن المهارات تتبع معيارًا مفتوحًا، يمكن مشاركة المهارة نفسها بين الـ agents في تطبيقك والـ coding agents التي تستخدمها لبناء تطبيقك.

كل مهارة هي مجلد داخل المجلد `resources/skills` في تطبيقك، ويحتوي على ملف `SKILL.md`. وتُضمَّن أي ملفات أخرى في المجلد، مثل المستندات المرجعية، مع المهارة:

```text
resources/skills/
└── refund-policy/
    ├── SKILL.md
    └── references/EDGE-CASES.md
```

يبدأ الملف `SKILL.md` بمقدمة YAML (frontmatter) تحتوي على `name` المهارة و`description` يبيّن متى ينبغي استخدامها، تليها تعليمات المهارة:

```markdown
---
name: refund-policy
description: Use when a customer asks for a refund or disputes a charge.
---

# Refund Policy

Customers may request a full refund within 30 days of purchase...
```

إذا حُذف `name`، فسيُستخدم اسم مجلد المهارة. وتُتجاهَل المهارات التي لا تحتوي على `description`.

ولمنح agent إمكانية الوصول إلى مهاراتك، نفّذ (implement) الواجهة `HasSkills` وأرجع مصادر مهاراتك من الدالة `skills`:

```php
use Laravel\Ai\Contracts\HasSkills;
use Laravel\Ai\Skills\Skill;

class SupportAgent implements Agent, HasSkills
{
    use Promptable;

    public function skills(): iterable
    {
        return [
            resource_path('skills'),
            base_path('.agents/skills'),
            new Skill('house-style', 'Use when you write copy for a customer.', view('skills.house-style')),
            fn () => $this->user->team->skills->map(
                fn ($skill) => new Skill($skill->name, $skill->description, $skill->instructions)
            ),
        ];
    }
}
```

يمكن أن تكون المصادر مجلدات، أو نسخًا (instance) من `Skill`، أو closures تُرجع مهارات، ولا تُستدعى هذه الـ closures إلا عندما يحتاج الـ agent إليها. وعندما تحمل مهارتان الاسم نفسه، تكون الأسبقية للمصدر المذكور أولًا.

يتلقى الـ agent أداة `LoadSkill` تسرد اسم كل مهارة ووصفها، ولا تحمّل التعليمات الكاملة للمهارة وملفاتها النصية المضمّنة إلا عندما يتطلب الـ prompt ذلك. ولا تُرجَع الملفات الثنائية ولا الملفات التي يزيد حجمها على 256 KB.

<a name="provider-tools"></a>
### أدوات الـ provider

أدوات الـ provider هي أدوات خاصة تنفّذها الـ providers الخاصة بالذكاء الاصطناعي بصورة أصلية، وتوفّر إمكانات مثل البحث في الويب وجلب روابط URL والبحث في الملفات. وعلى خلاف الأدوات العادية، ينفّذ الـ provider نفسه أدوات الـ provider بدلًا من تطبيقك.

ويمكن إرجاع أدوات الـ provider من الدالة `tools` في الـ agent.

<a name="web-search"></a>
#### البحث في الويب

تتيح أداة الـ provider `WebSearch` للـ agents البحث في الويب عن معلومات آنية. يفيد هذا في الإجابة عن أسئلة تتعلق بالأحداث الجارية أو البيانات الحديثة أو موضوعات ربما تغيّرت منذ تاريخ انتهاء بيانات تدريب الـ model.

**الـ providers المدعومة:** Anthropic وOpenAI وAzure وGemini وxAI وGroq وOpenRouter

```php
use Laravel\Ai\Providers\Tools\WebSearch;

public function tools(): iterable
{
    return [
        new WebSearch,
    ];
}
```

يمكنك ضبط أداة البحث في الويب للحد من عدد عمليات البحث أو لحصر النتائج في نطاقات محدّدة:

```php
(new WebSearch)->max(5)->allow(['laravel.com', 'php.net']),
```

ولتحسين نتائج البحث بحسب موقع المستخدم، استخدم الدالة `location`:

```php
(new WebSearch)->location(
    city: 'New York',
    region: 'NY',
    country: 'US'
);
```

> [!NOTE]
> لا يدعم Groq البحث في الويب إلا في الـ models GPT-OSS لديه، ويتجاهل الدوال `max` و`allow` و`location`.

<a name="web-fetch"></a>
#### جلب صفحات الويب

تتيح أداة الـ provider `WebFetch` للـ agents جلب محتوى صفحات الويب وقراءتها. يفيد هذا عندما تحتاج إلى أن يحلّل الـ agent روابط URL محدّدة أو يستخرج معلومات تفصيلية من صفحات ويب معروفة.

**الـ providers المدعومة:** Anthropic وGemini وOpenRouter

```php
use Laravel\Ai\Providers\Tools\WebFetch;

public function tools(): iterable
{
    return [
        new WebFetch,
    ];
}
```

يمكنك ضبط أداة جلب الصفحات للحد من عدد عمليات الجلب أو لحصرها في نطاقات محدّدة:

```php
(new WebFetch)->max(3)->allow(['docs.laravel.com']),
```

<a name="file-search"></a>
#### البحث في الملفات

تتيح أداة الـ provider `FileSearch` للـ agents البحث في [الملفات](#files) المخزّنة في [مخازن المتجهات](#vector-stores). يتيح هذا التوليد المعزَّز بالاسترجاع (RAG) إذ يستطيع الـ agent البحث في مستنداتك المرفوعة عن المعلومات ذات الصلة.

**الـ providers المدعومة:** OpenAI وAzure وGemini وxAI

```php
use Laravel\Ai\Providers\Tools\FileSearch;

public function tools(): iterable
{
    return [
        new FileSearch(stores: ['store_id']),
    ];
}
```

ويمكنك تمرير عدة معرّفات لمخازن المتجهات للبحث في عدة مخازن:

```php
new FileSearch(stores: ['store_1', 'store_2']);
```

وإذا كان لملفاتك [metadata](#adding-files-to-stores)، فيمكنك تصفية نتائج البحث بتمرير الوسيط `where`. وللتصفية البسيطة بالمساواة، مرّر مصفوفة (array):

```php
new FileSearch(stores: ['store_id'], where: [
    'author' => 'Taylor Otwell',
    'year' => 2026,
]);
```

أما للتصفية الأكثر تعقيدًا، فيمكنك تمرير closure يتلقى نسخة (instance) من `FileSearchQuery`:

```php
use Laravel\Ai\Providers\Tools\FileSearchQuery;

new FileSearch(stores: ['store_id'], where: fn (FileSearchQuery $query) =>
    $query->where('author', 'Taylor Otwell')
        ->whereNot('status', 'draft')
        ->whereIn('category', ['news', 'updates'])
);
```

<a name="code-execution"></a>
#### تنفيذ الشيفرة

تتيح أداة الـ provider `CodeExecution` للـ agents تشغيل الشيفرة في بيئة معزولة (sandbox) يستضيفها الـ provider الخاص بالذكاء الاصطناعي. يفيد هذا في إجراء العمليات الحسابية وتحليل البيانات.

**الـ providers المدعومة:** Anthropic وOpenAI وAzure وGemini وxAI وGroq

```php
use Laravel\Ai\Providers\Tools\CodeExecution;

public function tools(): iterable
{
    return [new CodeExecution];
}
```

عند استخدام OpenAI أو Azure، يمكنك إتاحة [الملفات المخزّنة](#files) للبيئة المعزولة عبر خيارات الـ provider:

```php
(new CodeExecution)->withProviderOptions([
    'container' => ['type' => 'auto', 'file_ids' => ['file_123']],
]);
```

> [!NOTE]
> لا يدعم Groq تنفيذ الشيفرة إلا في الـ models GPT-OSS لديه.

<a name="sub-agents"></a>
### الـ sub-agents

يمكن أيضًا إرجاع الـ agents من الدالة `tools` في agent آخر. وعندما يُرجَع agent بوصفه أداة، يستطيع الـ agent الأب (parent) أن يفوّض مهمة محدّدة إلى الـ sub-agent ويستفيد من استجابته (response) أثناء ردّه على الـ prompt الأصلي. يفيد هذا عندما يحتاج agent عام الغرض إلى الوصول إلى agents متخصصة لها تعليماتها وأدواتها وإعدادات الـ model أو تفضيلات الـ provider الخاصة بها.

فمثلًا، يمكن لـ agent دعم العملاء أن يفوّض أسئلة أهلية ردّ المبالغ إلى agent مخصّص لعمليات ردّ المبالغ:

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Promptable;

class CustomerSupportAgent implements Agent, HasTools
{
    use Promptable;

    /**
     * Get the instructions that the agent should follow.
     */
    public function instructions(): string
    {
        return 'You help customers with account, order, and billing questions. Delegate refund policy questions to the refunds specialist.';
    }

    /**
     * Get the tools available to the agent.
     *
     * @return Tool[]
     */
    public function tools(): iterable
    {
        return [
            new RefundsAgent,
        ];
    }
}
```

ولتخصيص طريقة عرض الـ sub-agent للـ agent الأب، نفّذ (implement) الواجهة `CanActAsTool` في الـ sub-agent وعرّف الاسم والوصف اللذين يظهر بهما بوصفه أداة:

```php
use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Contracts\CanActAsTool;
use Laravel\Ai\Enums\Lab;

#[Provider(Lab::Anthropic)]
class RefundsAgent implements Agent, CanActAsTool, HasTools
{
    /**
     * Get the agent's tool name.
     */
    public function name(): string
    {
        return 'refunds_specialist';
    }

    /**
     * Get the agent's tool description.
     */
    public function description(): string
    {
        return 'Determine whether an order is eligible for a refund and explain the next step.';
    }

    // ...
}
```

وإذا كان الـ sub-agent لا ينفّذ `CanActAsTool`، فسيستخدم Laravel الاسم الأساسي لصنف الـ agent (class basename) اسمًا للأداة، ووصفًا عامًا يطلب من الـ agent الأب تمرير وصف واضح ومكتفٍ بذاته للمهمة. يعمل كل استدعاء لـ sub-agent بمعزل عن غيره ولا يتلقى سجل محادثة الـ agent الأب.

> [!WARNING]
> لا تدعم الـ sub-agents حاليًا الأدوات التي تتطلب [موافقة بشرية](#human-tool-approval). فإذا كانت إحدى أدوات الـ sub-agent تتطلب موافقة، يتوقف الـ sub-agent. لكن الـ agent الأب يتلقى نتيجة أداة عادية ويواصل تشغيله دون إبلاغ تطبيقك بالموافقة المعلّقة. سجّل الأدوات التي تتطلب موافقة في الـ agent الأعلى مستوى.

عندما يعمل الـ agent الأب بأسلوب [streaming](#streaming)، تعمل الـ sub-agents التابعة له بالأسلوب نفسه أيضًا ما لم تنتج [مخرجات منظّمة](#structured-output). وفي حالة الـ sub-agents التي تعمل بأسلوب streaming، يُصدر الـ agent الأب أحداث `ToolResult` أولية تحتوي على النص الذي أنتجه الـ sub-agent حتى تلك اللحظة. وتأتي النتيجة النهائية لاستدعاء الأداة بعد هذه الأحداث (event)، لذا يمكنك تخطي الأحداث الأولية عند المرور على الأحداث يدويًا:

```php
use Laravel\Ai\Streaming\Events\ToolResult;

foreach ($stream as $event) {
    if ($event instanceof ToolResult && $event->preliminary) {
        continue;
    }

    // ...
}
```

تتجاهل قيم الاستجابة مثل `text` و`usage` و`toolResults` الأحداث الأولية. ويعمل render لهذه الأحداث [بروتوكول Vercel](#stream-protocols) بوصفها مخرجات أداة streaming أصيلة، فيعرض `useChat` التقدم دون أي شيفرة مخصّصة، بينما يُبلِّغ بروتوكول AG-UI عنها في صورة لقطات نشاط (activity snapshots). ويصبح النص النهائي للـ sub-agent نتيجةَ استدعاء الأداة، وهي متاحة عبر `toolResults` في الاستجابة المكتملة. أما `text` و`reasoning` و`citations` و`usage` في الاستجابة المكتملة فلا تتضمن إلا مخرجات الـ agent الأب نفسه. ولتتبّع استخدام أحد الـ sub-agents، يمكنك الاستماع إلى [الحدث](#events) `AgentStreamed` ومقارنة `prompt->parentInvocationId` في الحدث بـ`invocationId` في استجابة الـ agent الأب.

<a name="middleware"></a>
### الـ middleware

تدعم الـ agents الـ middleware، ما يتيح لك اعتراض كل خطوة توليد وتعديلها قبل إرسالها إلى الـ provider. يُستدعى الـ middleware مرة واحدة في كل خطوة، لذا فإن تشغيلًا يستغرق ثلاث خطوات سيستدعيه ثلاث مرات. ويمكن إنشاء الـ middleware بأمر Artisan المسمّى `make:agent-middleware`:

```shell
php artisan make:agent-middleware LogPrompts
```

سيوضع الـ middleware المولَّد في المجلد `app/Ai/Middleware` في تطبيقك. ولإضافة middleware إلى agent، نفّذ (implement) الواجهة `HasMiddleware` وعرّف الدالة `middleware` التي تُرجع مصفوفة (array) من أصناف (class) الـ middleware:

```php
<?php

namespace App\Ai\Agents;

use App\Ai\Middleware\LogPrompts;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasMiddleware;
use Laravel\Ai\Promptable;

class SalesCoach implements Agent, HasMiddleware
{
    use Promptable;

    // ...

    /**
     * Get the agent's middleware.
     */
    public function middleware(): array
    {
        return [
            new LogPrompts,
        ];
    }
}
```

ينبغي أن يعرّف كل صنف middleware الدالة `handle` التي تتلقى `PendingStep` ودالة `Closure` تمرّر الخطوة إلى الـ middleware التالي:

```php
<?php

namespace App\Ai\Middleware;

use Closure;
use Illuminate\Support\Facades\Log;
use Laravel\Ai\PendingStep;

class LogPrompts
{
    /**
     * Handle the pending generation step.
     */
    public function handle(PendingStep $step, Closure $next)
    {
        Log::info('Prompting agent', ['model' => $step->model]);

        return $next($step);
    }
}
```

إضافةً إلى `provider` و`model` و`instructions` و`messages` و`tools` التي توشك أن تُرسَل، تتيح الخطوة الوصول إلى الخطوات التي اكتملت بالفعل واستخدامها المجمَّع وتقدّم التشغيل:

```php
$step->steps;
$step->usage;

$step->number;
$step->isFirstStep();
$step->isFinalStep;
```

تُرجع كل من الدوال `withModel` و`withInstructions` و`withMessages` و`withTools` و`onlyTools` و`withoutTools` و`withToolChoice` و`withMaxTokens` و`withProviderOptions` نسخة من الخطوة. فمثلًا، يمكنك إزالة أداة مكلفة بعد أن يستخدمها الـ agent:

```php
public function handle(PendingStep $step, Closure $next)
{
    if (! $step->isFirstStep()) {
        $step = $step->withoutTools('SearchDocumentation');
    }

    return $next($step);
}
```

أو يمكنك إبقاء حلقة طويلة لاستدعاء الأدوات ضمن نافذة السياق بتلخيص منتصف المحادثة:

```php
use App\Ai\Agents\Summarizer;
use Laravel\Ai\Messages\UserMessage;

public function handle(PendingStep $step, Closure $next)
{
    if (count($step->messages) > 40) {
        $summary = (new Summarizer)->prompt(
            collect(array_slice($step->messages, 1, -10))->map->content->implode("\n"),
        )->text;

        $step = $step->withMessages([
            $step->messages[0],
            new UserMessage("Summary of the conversation so far: {$summary}"),
            ...array_slice($step->messages, -10),
        ]);
    }

    return $next($step);
}
```

الرسائل الممرَّرة إلى الدالة `withMessages` تغيّر فقط ما يُرسَل في الخطوة الحالية. أما الخطوات اللاحقة والمحادثة المخزّنة فتواصل استخدام السجل الكامل غير الملخَّص.

ويمكنك استخدام الدالة `then` لتنفيذ شيفرة بعد أن يجيب الـ model عن الخطوة وقبل تنفيذ استدعاءات أدواته. ويعمل هذا مع الاستجابات (response) المتزامنة (synchronous) والمُرسَلة عبر الـ streaming على حد سواء:

```php
use Laravel\Ai\Gateway\StepResponse;

public function handle(PendingStep $step, Closure $next)
{
    return $next($step)->then(function (StepResponse $response) {
        Log::info('Agent responded', ['text' => $response->text]);
    });
}
```

يجب أن يُرجع الـ middleware نتيجة `$next` أو `StepResponse` أو `StepResult::stop()`. أرجع `StepResponse` للرد على الخطوة دون استدعاء الـ model، كما في حالة تقديم استجابة محفوظة في الـ cache. وأرجع `StepResult::stop()` لإنهاء التشغيل. أما أي قيمة إرجاع أخرى فتتسبب في `LogicException`.

<a name="stopping-runs"></a>
#### إيقاف التشغيل

لإنهاء تشغيل الـ agent قبل استدعاء الـ model التالي، استخدم الـ middleware `Stop`. فمثلًا، يمكنك إيقاف التشغيل عندما يضغط المستخدم زر «إيقاف» أو عندما يبلغ التشغيل حدّ ميزانية الـ input tokens. وتحتفظ الاستجابة (response) بالخطوات المكتملة واستخدامها المجمَّع:

```php
use Illuminate\Support\Facades\Cache;
use Laravel\Ai\Contracts\HasMiddleware;
use Laravel\Ai\Middleware\Stop;
use Laravel\Ai\PendingStep;

public function middleware(): array
{
    return [
        // Stop when the user has pressed the "stop" button...
        Stop::when(fn (PendingStep $step) => Cache::has("chat:{$this->user->id}:stopped")),

        // Stop when the run has used at least 50,000 input tokens...
        Stop::unless(fn (PendingStep $step) => $step->usage->inputTokens < 50_000),
    ];
}
```

قبل كل خطوة، يوقف `when` التشغيل إذا كان الشرط صحيحًا، ويوقفه `unless` إذا كان الشرط خاطئًا. ويكون سبب انتهاء تشغيل streaming الذي أُوقف هو `cancelled`.

ويمكن للـ middleware المخصّصة أيضًا إنهاء التشغيل بإرجاع `StepResult::stop()` بدلًا من نتيجة `$next`:

```php
use Laravel\Ai\Gateway\StepResult;

public function handle(PendingStep $step, Closure $next)
{
    return $this->cancelled($step) ? StepResult::stop() : $next($step);
}
```

<a name="anonymous-agents"></a>
### الـ agents المجهولة

قد ترغب أحيانًا في التفاعل سريعًا مع model دون إنشاء صنف (class) agent مخصّص. يمكنك إنشاء agent مجهول مؤقت باستخدام الدالة `agent`:

```php
use function Laravel\Ai\{agent};

$response = agent(
    instructions: 'You are an expert at software development.',
    messages: [],
    tools: [],
)->prompt('Tell me about Laravel');
```

ويمكن للـ agents المجهولة أيضًا إنتاج مخرجات منظّمة:

```php
use Illuminate\Contracts\JsonSchema\JsonSchema;

use function Laravel\Ai\{agent};

$response = agent(
    schema: fn (JsonSchema $schema) => [
        'number' => $schema->integer()->required(),
    ],
)->prompt('Generate a random number less than 100');
```

<a name="agent-configuration"></a>
### إعدادات الـ agent

يمكنك ضبط خيارات توليد النصوص لـ agent باستخدام سمات PHP (attribute). السمات التالية متاحة:

- `MaxSteps`: الحد الأقصى لعدد الخطوات التي يمكن للـ agent تنفيذها عند استخدام الأدوات.
- `MaxTokens`: الحد الأقصى لعدد الـ tokens التي يمكن للـ model توليدها.
- `Model`: الـ model الذي ينبغي أن يستخدمه الـ agent.
- `Provider`: الـ provider الخاص بالذكاء الاصطناعي (أو الـ providers للتبديل عند الفشل) الذي يُستخدم مع الـ agent.
- `Temperature`: درجة حرارة أخذ العينات المستخدمة في التوليد (من 0.0 إلى 1.0).
- `Timeout`: الـ HTTP timeout بالثواني لطلبات (request) الـ agent (الافتراضي: 60).
- `TopP`: احتمال أخذ العينات النووية (nucleus sampling) المستخدم في التوليد (من 0.0 إلى 1.0).
- `UseCheapestModel`: استخدام أرخص model نصي لدى الـ provider لخفض التكلفة.
- `UseSmartestModel`: استخدام أقدر model نصي لدى الـ provider للمهام المعقدة.

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Attributes\MaxSteps;
use Laravel\Ai\Attributes\MaxTokens;
use Laravel\Ai\Attributes\Model;
use Laravel\Ai\Attributes\Provider;
use Laravel\Ai\Attributes\Temperature;
use Laravel\Ai\Attributes\Timeout;
use Laravel\Ai\Attributes\TopP;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Promptable;

#[Provider(Lab::Anthropic)]
#[Model('claude-sonnet-5')]
#[MaxSteps(10)]
#[MaxTokens(4096)]
#[Temperature(0.7)]
#[Timeout(120)]
#[TopP(0.9)]
class SalesCoach implements Agent
{
    use Promptable;

    // ...
}
```

تتيح لك السمتان `UseCheapestModel` و`UseSmartestModel` اختيار الـ model الأقل تكلفة أو الأكثر قدرة تلقائيًا لدى provider معيّن دون تحديد اسم model. يفيد هذا عندما تريد التحسين من حيث التكلفة أو القدرة عبر providers مختلفة:

```php
use Laravel\Ai\Attributes\UseCheapestModel;
use Laravel\Ai\Attributes\UseSmartestModel;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Promptable;

#[UseCheapestModel]
class SimpleSummarizer implements Agent
{
    use Promptable;

    // Will use the cheapest model (e.g., Haiku)...
}

#[UseSmartestModel]
class ComplexReasoner implements Agent
{
    use Promptable;

    // Will use the most capable model (e.g., Opus)...
}
```

> [!NOTE]
> قد يتغير الـ model الفعلي الذي تختاره `UseCheapestModel` و`UseSmartestModel` بين إصدارات Laravel AI SDK كلما أطلقت الـ providers models جديدة. وقد يؤدي تبديل الـ models إلى تغيّرات في السلوك ومعاملات (parameter) مهملة (deprecated) وفروق كبيرة في التكلفة. وإذا كنت تحتاج إلى model ثابت وتسعير ثابت يمكن التنبؤ بهما، فحدّد الـ model صراحةً باستخدام السمة `Model`.

<a name="provider-options"></a>
### خيارات الـ provider

إذا كان الـ agent يحتاج إلى تمرير خيارات خاصة بالـ provider (مثل جهد الاستدلال في OpenAI أو إعدادات العقوبات)، فنفّذ (implement) الـ contract `HasProviderOptions` وعرّف الدالة `providerOptions`:

```php
<?php

namespace App\Ai\Agents;

use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasProviderOptions;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Promptable;

class SalesCoach implements Agent, HasProviderOptions
{
    use Promptable;

    // ...

    /**
     * Get provider-specific generation options.
     */
    public function providerOptions(Lab|string $provider): array
    {
        return match ($provider) {
            Lab::OpenAI => [
                'reasoning' => ['effort' => 'low'],
                'frequency_penalty' => 0.5,
                'presence_penalty' => 0.3,
            ],
            Lab::Anthropic => [
                'thinking' => ['budget_tokens' => 1024],
                'cache_control' => ['type' => 'ephemeral'],
            ],
            default => [],
        };
    }
}
```

تتلقى الدالة `providerOptions` الـ provider المستخدم حاليًا (الـ enum `Lab` أو سلسلة نصية (string))، ما يتيح لك إرجاع خيارات مختلفة لكل provider. يفيد هذا خصوصًا عند استخدام [التبديل عند الفشل](#failover)، إذ يمكن أن يتلقى كل provider احتياطي إعداداته الخاصة.

ويفعّل مثال Anthropic أعلاه أيضًا [الـ prompt caching](#prompt-caching) عبر `cache_control`.

وتقبل منشئات [الصور](#images) و[الصوت](#audio) و[التفريغ الصوتي](#transcription) و[الـ embeddings](#embeddings) و[إعادة الترتيب](#reranking) خيارات الـ provider أيضًا:

```php
use Laravel\Ai\Audio;

$audio = Audio::of('I love coding with Laravel.')
    ->withProviderOptions(['speed' => 1.25])
    ->generate();
```

ويمكنك أيضًا تمرير closure بدلًا من المصفوفة (array)، وسيتلقى الـ provider المستخدم حاليًا.

<a name="custom-http-headers"></a>
#### الـ HTTP headers المخصّصة

تُرسَل الـ headers المضبوطة لـ provider في ملف إعدادات تطبيقك `config/ai.php` مع كل طلب (request) يرسله ذلك الـ provider. ولإرسال headers لكل طلب على حدة، مثل الـ metadata الذي تستخدمه بوابة ذكاء اصطناعي، يمكنك استخدام الدالة `withHeaders`، وهي متاحة في منشئات الصور والصوت والتفريغ الصوتي والـ embeddings وإعادة الترتيب، وكذلك في [رفع الملفات](#files):

```php
use Laravel\Ai\Embeddings;

$embeddings = Embeddings::for($chunks)
    ->withHeaders(['cf-aig-metadata' => json_encode(['team' => $team->id])])
    ->withProviderOptions(['dimensions' => 1024])
    ->generate();
```

ويمكن أيضًا تمرير الـ headers في closure يتلقى الـ provider المستخدم حاليًا. ولا تُضمَّن الـ headers في متن الطلب ولا تؤثر في [مفاتيح الـ cache الخاصة بالـ embeddings](#caching-embeddings).

<a name="prompt-caching"></a>
### الـ prompt caching

تحفظ معظم الـ providers تلقائيًا بدايات الـ prompts المتكررة في الـ cache، وتحاسب على الجزء المحفوظ في الـ cache بسعر مخفّض. لا يتطلب OpenAI وGemini وGroq وDeepSeek وxAI أي إعداد، ويمكنك معرفة مقدار التوفير عبر بيانات الاستخدام في الاستجابة (response):

```php
$response->usage->cacheReadInputTokens;
$response->usage->cacheWriteInputTokens;
```

كلا هذين العددين جزء من إجمالي الـ input tokens، وهو موضوع يُشرح أكثر في [توثيق الاستخدام](#usage).

أما الـ providers `anthropic` و`bedrock` فلا تحفظ في الـ cache إلا عند الطلب. تضع السمتان `CacheInstructions` و`CacheToolDefinitions` نقطة توقف (cache breakpoint) في نهاية تعليمات الـ agent وتعريفات أدواته، فتقرأ كل محادثة هذه البداية من الـ cache بدلًا من كتابتها مجددًا:

```php
use Laravel\Ai\Attributes\CacheInstructions;
use Laravel\Ai\Attributes\CacheToolDefinitions;

#[CacheInstructions]
#[CacheToolDefinitions]
class SalesCoach implements Agent
{
    use Promptable;

    // ...
}
```

وإذا كانت تعليماتك تتغير مع كل طلب (request)، كأن تتضمن التاريخ الحالي، فاستخدم `CacheToolDefinitions` وحدها. فحفظ بداية تتغير مع كل طلب في الـ cache يُنشئ مدخلًا جديدًا في الـ cache في كل مرة، فتدفع تكلفة كتابتها دون أن تُعاد الاستفادة منها أبدًا.

وتتجاهل هذه السمات (attribute) الـ providers التي لا تدعمها، لذا يمكن للـ agent أن يعلنها بأمان أثناء استخدام [التبديل عند الفشل](#failover).

تُحفَظ البدايات المحفوظة في الـ cache خمس دقائق افتراضيًا. ويمكن لـ Anthropic الاحتفاظ بها ساعة إذا مرّرت TTL إلى السمة:

```php
#[CacheInstructions('1h')]
#[CacheToolDefinitions('1h')]
```

وبدلًا من ذلك، يمكن تفعيل الحفظ التلقائي في الـ cache في Anthropic عبر [خيار الـ provider](#provider-options) `cache_control` على المستوى الأعلى. يضع هذا نقطة توقف واحدة بعد آخر كتلة في الطلب، فتتقدم نقطة التوقف مع نمو المحادثة ويقرأ كل دور الأدوار السابقة من الـ cache. ويمكن الجمع بين الآليتين.

والسمة `CacheMessages` هي البديل المكافئ للحفظ التلقائي في الـ cache في صورة سمة. فهي تضع نقطة توقف بعد آخر رسالة، فتتقدم نقطة التوقف مع نمو المحادثة، وتقبل TTL اختياريًا هو `'1h'`. وهي مدعومة لدى الـ providers `anthropic` و`bedrock` و`openrouter`:

```php
use Laravel\Ai\Attributes\CacheMessages;
use Laravel\Ai\Attributes\CacheToolDefinitions;

#[CacheToolDefinitions]
#[CacheMessages]
class SalesCoach implements Agent
{
    use Promptable;

    // ...
}
```

وإذا مرّرت أيضًا خيار الـ provider `cache_control` على المستوى الأعلى، فتكون له الأولوية على السمة `CacheMessages`.

> [!WARNING]
> تبني الـ providers الـ prompts بالترتيب: الأدوات ثم التعليمات ثم الرسائل، لذا لا يجوز أن تلي نقطة توقف مدتها ساعة نقطةَ توقف أقصر عمرًا. فمثلًا، يُسمح بـ`#[CacheToolDefinitions('1h')]` مع `#[CacheInstructions('5m')]`، لكن `#[CacheInstructions('1h')]` مع `#[CacheToolDefinitions('5m')]` ترمي `InvalidArgumentException`. وبالمثل، ترمي السمة `CacheMessages` بمدة ساعة أو خيار `cache_control` على المستوى الأعلى استثناءً (exception) إذا كانت تعليماتك أو تعريفات أدواتك محفوظة في الـ cache لأقل من ساعة.

<a name="human-tool-approval"></a>
## الموافقة البشرية على الأدوات

> [!WARNING]
> تتطلب الموافقة على الأدوات أن يكون سجل الدور المتوقف متاحًا عند استئناف التشغيل. يجب إما أن تستخدم agent من النوع `Conversational`، مثل agent يستخدم الـ trait `RemembersConversations`، أو أن تقدّم السجل من الـ frontend في تطبيقك باستخدام [الدالة `withMessages`](#conversation-context). وسترمي الـ agents التي لا تفعل أيًّا من الأمرين `ApprovalNotResumableException` عند توقف أداة.

قد تتطلب الأدوات التي تنفّذ إجراءات حساسة أو لا يمكن التراجع عنها موافقة بشرية قبل تنفيذها. ولجعل أداة قابلة للموافقة، نفّذ (implement) الـ contract `Approvable` واستخدم الـ trait `InteractsWithApprovals`. وتتطلب الأدوات القابلة للموافقة الموافقةَ افتراضيًا:

```php
<?php

namespace App\Ai\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Facades\Storage;
use Laravel\Ai\Concerns\InteractsWithApprovals;
use Laravel\Ai\Contracts\Approvable;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

class DeleteFile implements Approvable, Tool
{
    use InteractsWithApprovals;

    /**
     * Get the description of the tool's purpose.
     */
    public function description(): Stringable|string
    {
        return 'Delete a file from storage.';
    }

    /**
     * Execute the tool.
     */
    public function handle(Request $request): Stringable|string
    {
        Storage::delete($request['path']);

        return "Deleted [{$request['path']}].";
    }

    /**
     * Get the tool's schema definition.
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'path' => $schema->string()->required(),
        ];
    }
}
```

ولتحديد ما إذا كانت الموافقة لازمة بناءً على وسائط (argument) استدعاء الأداة، عرّف الدالة `needsApproval` في الأداة. يمكن لهذه الدالة (method) أن تُرجع قيمة منطقية (boolean) أو نسخة (instance) من `Approval` تتضمن سببًا لطلب (request) الموافقة:

```php
use Laravel\Ai\Approvals\Approval;

/**
 * Determine whether the tool needs approval for the given request.
 */
protected function needsApproval(Request $request): Approval|bool
{
    return str_starts_with($request['path'], 'temporary/')
        ? false
        : Approval::required('This will permanently delete a file.');
}
```

ويمكنك تجاوز (override) اشتراط الموافقة لأداة ما عند إرجاعها من الدالة `tools` في الـ agent:

```php
public function tools(): iterable
{
    return [
        (new SendNotification)->withoutApproval(),
        (new DeleteFile)->requireApproval('Deletion review required.'),
    ];
}
```

عند استدعاء أداة قابلة للموافقة، يتوقف الـ agent قبل تنفيذها. ويمكنك فحص الموافقات المعلّقة في الاستجابة (response)، وهي تحتوي على معرّف كل استدعاء أداة واسم الأداة ووسائطها وسبب طلب الموافقة:

```php
$response = (new FileAssistant)
    ->forUser($user)
    ->prompt('Delete the old invoice.');

if ($response->hasPendingApprovals()) {
    foreach ($response->pendingApprovals as $approval) {
        // $approval->id
        // $approval->tool
        // $approval->arguments
        // $approval->reason
    }
}
```

ولاستئناف الـ agent، واصل المحادثة ومرّر نسخة من `Decisions` تحتوي على قرار لكل استدعاء أداة معلّق. يمكن أن توافق القرارات على الاستدعاء أو ترفضه أو تعدّل وسائطه قبل التنفيذ:

```php
use Laravel\Ai\Approvals\Decision;
use Laravel\Ai\Approvals\Decisions;

$response = (new FileAssistant)
    ->continue($conversationId, as: $user)
    ->prompt(Decisions::from([
        'call_abc' => Decision::approve(),
        'call_ghi' => Decision::reject('The invoice must be retained.'),
    ]));
```

> [!WARNING]
> تُطابَق الأدوار المتوقفة بمحادثتها واستدعاءات الأدوات المعلّقة فيها، لا بالمشارك الذي أوقفها. لذلك ينبغي أن يتحقق تطبيقك من تفويض (authorization) الوصول إلى المحادثة قبل استئنافها، كما في [تدفق الموافقة الكامل](#complete-approval-flow)، أو أن يتحقق من الوصول باستخدام الدالة `conversationBelongsTo` في مخزن المحادثات.

يمكن استخدام القيمتين المنطقيتين `true` و`false` اختصارًا للموافقة والرفض. ويجب أن يتلقى كل استدعاء أداة معلّق قرارًا. وسيؤدي استخدام معرّفات استدعاءات أدوات غير معروفة أو مفقودة أو سبق حسمها إلى رمي `ApprovalMismatchException`. ويمكنك تحديد قرار افتراضي للاستدعاءات التي لا قرار صريحًا لها باستخدام الدالتين `approveRemaining` أو `rejectRemaining`:

```php
$decisions = Decisions::from([
    'call_abc' => true,
])->rejectRemaining('Not approved.');

$response = (new FileAssistant)
    ->continue($conversationId, as: $user)
    ->prompt($decisions);
```

يُعاد الرفض المصحوب بنتيجة، مثل `Decision::reject('Not approved.')`، إلى الـ model ليواصل الرد. أما الرفض دون نتيجة فيوقف حلقة التوليد بعد تسجيل الرفض.

الموافقة على الأدوات مدعومة في الدوال `prompt` و`stream` و`queue` و`broadcast` و`broadcastNow` و`broadcastOnQueue`.

أثناء الـ streaming والـ broadcasting، يُمثَّل التوقف بحدث `tool_approval_request`. وعند استخدام [بروتوكول الـ streaming في Vercel AI SDK](#stream-protocols)، تُصدَر طلبات الموافقة ونتائجها باستخدام أجزاء موافقة الأدوات الأصلية في البروتوكول، بينما يُبلِّغ بروتوكول Agent User Interaction عنها بوصفها مقاطعات (interrupts).

ويرسل العملاء (client) الذين يستخدمون أيًّا من البروتوكولين قراراتهم مع بقية المحادثة، لذا يمكن تمرير [طلب محادثة](#frontend-integration) مباشرةً إلى الـ agent:

```php
$chat = Vercel::chat($request);

return (new FileAssistant)
    ->continue($conversationId, as: $request->user())
    ->stream($chat)
    ->usingProtocol($chat->protocol());
```

عند استئناف دور متوقف، تُدمَج الخطوات المستأنفة في ذلك الدور، فيُخزَّن كل دور في رسالة مساعد واحدة. وتحتوي `assistantMessageId` في الاستجابة على معرّف الرسالة المتوقفة، ويشمل استخدام تلك الرسالة التوقف والاستئناف معًا.

وبالنسبة إلى الـ agents التي تعمل في الـ queue، تُمرَّر الاستجابة الناتجة إلى الـ callback `then`، كما يعمل Laravel dispatch للحدث `ToolApprovalRequested`.

يخزّن Laravel نتيجة الأداة الموافَق عليها قبل أن يطلب من الـ model المتابعة. فإذا فشل التوليد بعد ذلك، تكون الموافقة قد حُسمت بالفعل. واصل المحادثة بـ prompt نصي عادي بدلًا من إرسال قرارات الموافقة نفسها مرة أخرى.

<a name="complete-approval-flow"></a>
### تدفق الموافقة الكامل

يوضّح الـ route التالي تدفق موافقة كاملًا، يقبل إما prompt نصيًا جديدًا أو قرارات موافقة من شاشة المحادثة. يفترض هذا المثال أن الـ model `User` في التطبيق يستخدم الـ trait `HasConversations`:

```php
use App\Ai\Agents\FileAssistant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rule;
use Laravel\Ai\Approvals\Decision;
use Laravel\Ai\Approvals\Decisions;
use Laravel\Ai\Models\Conversation;

Route::post('/chat/{conversation}', function (Request $request, Conversation $conversation) {
    Gate::authorize('view', $conversation);

    $validated = $request->validate([
        'message' => ['nullable', 'string', 'required_without:decisions', 'prohibits:decisions'],
        'decisions' => ['nullable', 'array', 'required_without:message', 'prohibits:message'],
        'decisions.*.action' => ['required_with:decisions', Rule::in(['approve', 'reject'])],
        'decisions.*.result' => ['nullable', 'string'],
    ]);

    $prompt = isset($validated['decisions'])
        ? Decisions::from(collect($validated['decisions'])->map(
            fn (array $decision) => match ($decision['action']) {
                'approve' => Decision::approve(),
                'reject' => Decision::reject($decision['result'] ?? null),
            }
        )->all())
        : $validated['message'];

    $response = (new FileAssistant)
        ->continue($conversation->id, as: $request->user())
        ->prompt($prompt);

    return [
        'conversation_id' => $response->conversationId,
        'status' => $response->hasPendingApprovals() ? 'awaiting_approval' : 'complete',
        'message' => $response->text,
        'approvals' => $response->pendingApprovals,
    ];
})->middleware('auth');
```

عندما تكون حالة الاستجابة (response) `awaiting_approval`، ينبغي أن تعرض شاشة المحادثة الموافقات المعلّقة وترسل خيارات المستخدم إلى الـ endpoint نفسه مستخدمةً معرّف استدعاء الأداة مفتاحًا لكل قرار. وإلا يمكن للشاشة إرسال قيمة `message` عادية:

```json
{
    "decisions": {
        "call_abc": {
            "action": "approve"
        },
        "call_def": {
            "action": "reject",
            "result": "The invoice must be retained."
        }
    }
}
```

<a name="images"></a>
## الصور

يمكن استخدام الصنف `Laravel\Ai\Image` لتوليد الصور باستخدام الـ providers `openai` أو `gemini` أو `xai`:

```php
use Laravel\Ai\Image;

$image = Image::of('A donut sitting on the kitchen counter')->generate();

$rawContent = (string) $image;
```

يمكن استخدام الدوال `square` و`portrait` و`landscape` للتحكم في نسبة أبعاد الصورة، بينما يمكن استخدام الدالة `quality` لتوجيه الـ model بشأن جودة الصورة النهائية (`high` أو `medium` أو `low`). ويمكن استخدام الدالة `timeout` لتحديد الـ HTTP timeout بالثواني:

```php
use Laravel\Ai\Image;

$image = Image::of('A donut sitting on the kitchen counter')
    ->quality('high')
    ->landscape()
    ->timeout(120)
    ->generate();
```

ويمكنك إرفاق صور مرجعية باستخدام الدالة `attachments`:

```php
use Laravel\Ai\Files;
use Laravel\Ai\Image;

$image = Image::of('Update this photo of me to be in the style of an impressionist painting.')
    ->attachments([
        Files\Image::fromStorage('photo.jpg'),
        // Files\Image::fromPath('/home/laravel/photo.jpg'),
        // Files\Image::fromUrl('https://example.com/photo.jpg'),
        // $request->file('photo'),
    ])
    ->landscape()
    ->generate();
```

قد تولّد بعض الـ providers عدة صور في طلب (request) واحد. يقبل OpenAI وAzure وxAI [خيار الـ provider](#provider-options) المسمّى `n`، وستحتوي الاستجابة (response) على كل صورة أُرجعت:

```php
$response = Image::of('A donut sitting on the kitchen counter')
    ->withProviderOptions(['n' => 4])
    ->generate();

count($response);           // 4
$response->images;          // A collection of generated images...
$response->firstImage();    // The first generated image...
```

ويمكن تخزين الصور المولَّدة بسهولة على الـ disk الافتراضي المضبوط في ملف إعدادات تطبيقك `config/filesystems.php`:

```php
$image = Image::of('A donut sitting on the kitchen counter')->generate();

$path = $image->store();
$path = $image->storeAs('image.jpg');
$path = $image->storePublicly();
$path = $image->storePubliclyAs('image.jpg');
```

ويمكن أيضًا وضع توليد الصور في الـ queue:

```php
use Laravel\Ai\Image;
use Laravel\Ai\Responses\ImageResponse;

Image::of('A donut sitting on the kitchen counter')
    ->portrait()
    ->queue()
    ->then(function (ImageResponse $image) {
        $path = $image->store();

        // ...
    });
```

<a name="audio"></a>
## الصوت

يمكن استخدام الصنف `Laravel\Ai\Audio` لتوليد صوت من النص المعطى:

```php
use Laravel\Ai\Audio;

$audio = Audio::of('I love coding with Laravel.')->generate();

$rawContent = (string) $audio;
```

ويمكنك أيضًا توليد الصوت من سلسلة نصية (string) باستخدام الدالة `toAudio` المتاحة عبر الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$audio = Str::of('I love coding with Laravel.')->toAudio();
```

يمكن استخدام الدوال `male` و`female` و`voice` لتحديد صوت المقطع المولَّد:

```php
$audio = Audio::of('I love coding with Laravel.')
    ->female()
    ->generate();

$audio = Audio::of('I love coding with Laravel.')
    ->voice('voice-id-or-name')
    ->generate();
```

وبالمثل، يمكن استخدام الدالة `instructions` لتوجيه الـ model ديناميكيًا بشأن الكيفية التي ينبغي أن يبدو بها الصوت المولَّد:

```php
$audio = Audio::of('I love coding with Laravel.')
    ->female()
    ->instructions('Said like a pirate')
    ->generate();
```

ويمكن تخزين الصوت المولَّد بسهولة على الـ disk الافتراضي المضبوط في ملف إعدادات تطبيقك `config/filesystems.php`:

```php
$audio = Audio::of('I love coding with Laravel.')->generate();

$path = $audio->store();
$path = $audio->storeAs('audio.mp3');
$path = $audio->storePublicly();
$path = $audio->storePubliclyAs('audio.mp3');
```

ويمكن أيضًا وضع توليد الصوت في الـ queue:

```php
use Laravel\Ai\Audio;
use Laravel\Ai\Responses\AudioResponse;

Audio::of('I love coding with Laravel.')
    ->queue()
    ->then(function (AudioResponse $audio) {
        $path = $audio->store();

        // ...
    });
```

<a name="transcription"></a>
## التفريغ الصوتي

يمكن استخدام الصنف `Laravel\Ai\Transcription` لتوليد نص مفرَّغ من الصوت المعطى:

```php
use Laravel\Ai\Transcription;

$transcript = Transcription::fromPath('/home/laravel/audio.mp3')->generate();
$transcript = Transcription::fromStorage('audio.mp3')->generate();
$transcript = Transcription::fromUpload($request->file('audio'))->generate();

return (string) $transcript;
```

يمكن استخدام الدالة `diarize` للإشارة إلى أنك تريد أن تتضمن الاستجابة (response) النص المفرَّغ مع تمييز المتحدثين إضافةً إلى النص الخام، ما يتيح لك الوصول إلى النص المقسَّم بحسب المتحدث:

```php
$transcript = Transcription::fromStorage('audio.mp3')
    ->diarize()
    ->generate();
```

ويمكن أيضًا وضع التفريغ الصوتي في الـ queue:

```php
use Laravel\Ai\Transcription;
use Laravel\Ai\Responses\TranscriptionResponse;

Transcription::fromStorage('audio.mp3')
    ->queue()
    ->then(function (TranscriptionResponse $transcript) {
        // ...
    });
```

<a name="text-summarization"></a>
## تلخيص النصوص

يمكنك تلخيص نص باستخدام الدالة `summarize` المتاحة عبر الصنف `Stringable` في Laravel. افتراضيًا، لا يتجاوز الملخص ثلاث جمل، ويُولَّد باستخدام أرخص model نصي لدى الـ provider المضبوط:

```php
use Illuminate\Support\Str;

$summary = Str::of($article)->summarize();
```

ويمكنك تحديد الحد الأقصى لعدد الجمل والـ provider والـ model والـ timeout المستخدمة في توليد الملخص. ويوفّر الصنف `Str` أيضًا نسخة ثابتة (static) من الدالة (method) نفسها:

```php
use Laravel\Ai\Enums\Lab;

$summary = Str::of($article)->summarize(
    sentences: 4,
    provider: Lab::Anthropic,
    model: 'claude-sonnet-5',
    timeout: 30,
);

$summary = Str::summarize($article, sentences: 4);
```

<a name="embeddings"></a>
## الـ embeddings

يمكنك بسهولة توليد متجهات الـ embeddings لأي سلسلة نصية (string) باستخدام الدالة الجديدة `toEmbeddings` المتاحة عبر الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

وبدلًا من ذلك، يمكنك استخدام الصنف `Embeddings` لتوليد الـ embeddings لعدة مدخلات دفعة واحدة:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for([
    'Napa Valley has great wine.',
    'Laravel is a PHP framework.',
])->generate();

$response->embeddings; // [[0.123, 0.456, ...], [0.789, 0.012, ...]]
```

ويمكنك تحديد الأبعاد والـ provider للـ embeddings:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->dimensions(1536)
    ->generate(Lab::OpenAI, 'text-embedding-3-small');
```

<a name="multimodal-embeddings"></a>
### الـ embeddings متعددة الوسائط

إضافةً إلى السلاسل النصية (string)، تقبل الدالة `Embeddings::for` مدخلات من الصور والصوت والمستندات والفيديو، ما يتيح لك توليد الـ embeddings لمحتوى غير نصي. يدعم Gemini الـ embeddings للصور والصوت والمستندات والفيديو، بينما يدعم VoyageAI الـ embeddings للصور والفيديو:

```php
use Laravel\Ai\Embeddings;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Files\Image;
use Laravel\Ai\Files\Video;

$response = Embeddings::for([
    'A vineyard at sunset.',
    Image::fromStorage('vineyard.jpg'),
    Video::fromPath('/home/laravel/tour.mp4'),
])->generate(Lab::Gemini);
```

تستخدم المدخلات متعددة الوسائط [أصناف (class) الملفات نفسها المستخدمة للمرفقات](#attachments). ويمكن إنشاء هذه الملفات من مسار محلي أو filesystem disk أو رابط URL بعيد أو محتوى مشفَّر بصيغة Base64. ويمكن أيضًا إنشاء الصور والمستندات والفيديو من ملفات مرفوعة، بينما يمكن إنشاء المستندات من محتوى سلسلة نصية خام:

```php
use Laravel\Ai\Files\Audio;
use Laravel\Ai\Files\Document;
use Laravel\Ai\Files\Image;
use Laravel\Ai\Files\Video;

Image::fromPath('/home/laravel/photo.jpg');
Image::fromStorage('photo.jpg');
Image::fromUpload($request->file('photo'));

Audio::fromPath('/home/laravel/clip.mp3');
Audio::fromStorage('clip.mp3');

Video::fromPath('/home/laravel/video.mp4');
Video::fromStorage('video.mp4');
Video::fromUpload($request->file('video'));

Document::fromUrl('https://example.com/report.pdf');
Document::fromString('Laravel is a PHP framework.', 'text/plain');
Document::fromUpload($request->file('report'));
```

> [!NOTE]
> لا يسمح VoyageAI بخلط ملفات الوسائط (media) ذات روابط URL البعيدة وملفات الوسائط المشفَّرة بصيغة Base64 في طلب (request) واحد. تُرسَل الملفات المحلية والمخزّنة والمرفوعة في صورة محتوى مشفَّر بصيغة Base64، ويمكن الجمع بين المدخلات النصية وأي من مصدري ملفات الوسائط. راجع توثيق الـ provider لديك لمعرفة الـ models والمدخلات متعددة الوسائط المتاحة.

<a name="querying-embeddings"></a>
### عمل query على الـ embeddings

بعد توليد الـ embeddings، ستخزّنها عادةً في عمود من النوع `vector` في قاعدة بياناتك لعمل query عليها لاحقًا. يوفّر Laravel دعمًا أصيلًا لأعمدة المتجهات في PostgreSQL عبر الامتداد `pgvector` وفي MariaDB. للبدء، عرّف عمودًا من النوع `vector` في الـ migration، محدّدًا عدد الأبعاد:

```php
Schema::ensureVectorExtensionExists();

Schema::create('documents', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->text('content');
    $table->vector('embedding', dimensions: 1536);
    $table->timestamps();
});
```

ويمكنك أيضًا إضافة فهرس (index) متجهات لتسريع عمليات البحث بالتشابه. وعند استدعاء `index` على عمود متجهات، ينشئ Laravel تلقائيًا فهرس HNSW بمسافة جيب التمام (cosine distance):

```php
$table->vector('embedding', dimensions: 1536)->index();
```

وفي Eloquent model، ينبغي أن تحوّل نوع عمود المتجهات باستخدام الـ cast `AsVector`:

```php
use Illuminate\Database\Eloquent\Casts\AsVector;

protected function casts(): array
{
    return [
        'embedding' => AsVector::class,
    ];
}
```

ولعمل query لجلب السجلات المشابهة، استخدم الدالة `whereVectorSimilarTo`. تصفّي هذه الدالة (method) النتائج بحد أدنى لتشابه جيب التمام (بين `0.0` و`1.0`، حيث تعني `1.0` التطابق التام) وترتّب النتائج بحسب التشابه:

```php
use App\Models\Document;

$documents = Document::query()
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

يمكن أن يكون `$queryEmbedding` مصفوفة (array) من الأعداد العشرية أو سلسلة نصية (string) عادية. وعند تمرير سلسلة نصية، يولّد Laravel الـ embeddings لها تلقائيًا:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', 'best wineries in Napa Valley')
    ->limit(10)
    ->get();
```

وإذا احتجت إلى مزيد من التحكم، يمكنك استخدام الدوال الأدنى مستوى `whereVectorDistanceLessThan` و`selectVectorDistance` و`orderByVectorDistance` كلًّا على حدة:

```php
$documents = Document::query()
    ->select('*')
    ->selectVectorDistance('embedding', $queryEmbedding, as: 'distance')
    ->whereVectorDistanceLessThan('embedding', $queryEmbedding, maxDistance: 0.3)
    ->orderByVectorDistance('embedding', $queryEmbedding)
    ->limit(10)
    ->get();
```

وإذا أردت منح agent القدرة على إجراء عمليات البحث بالتشابه بوصفها أداة، فراجع توثيق أداة [البحث بالتشابه](#similarity-search).

> [!NOTE]
> الـ vector queries مدعومة حاليًا في اتصالات PostgreSQL التي تستخدم الامتداد `pgvector`، أو في MariaDB الإصدار 11.7 أو أحدث باستخدام دعمها الأصيل للمتجهات.

<a name="caching-embeddings"></a>
### حفظ الـ embeddings في الـ cache

يمكن حفظ توليد الـ embeddings في الـ cache لتجنب استدعاءات API المتكررة غير الضرورية للمدخلات المتطابقة. ولتفعيل الحفظ في الـ cache، اضبط خيار الإعدادات `ai.caching.embeddings.cache` على `true`:

```php
'caching' => [
    'embeddings' => [
        'cache' => true,
        'store' => env('CACHE_STORE', 'database'),
        'individually' => true,
        // ...
    ],
],
```

عند تفعيل الحفظ في الـ cache، تُحفَظ الـ embeddings في الـ cache لمدة 30 يومًا. ويعتمد مفتاح الـ cache على الـ provider والـ model والأبعاد ومحتوى المدخلات، ما يضمن أن تُرجع الطلبات (request) المتطابقة نتائج محفوظة في الـ cache، بينما تولّد الإعدادات المختلفة embeddings جديدة.

افتراضيًا، يُحفَظ الـ embedding الخاص بكل مدخل في الـ cache تحت مفتاح خاص به، لذا قد يجد طلب لاحق مدخلات رآها سابقًا في الـ cache حتى لو تغيّرت مجموعة المدخلات أو ترتيبها. ولحفظ مجموعة المدخلات كاملةً في الـ cache تحت مفتاح واحد بدلًا من ذلك، اضبط خيار الإعدادات `ai.caching.embeddings.individually` على `false`.

ويمكنك أيضًا تفعيل الحفظ في الـ cache لطلب محدّد باستخدام الدالة `cache`، حتى عندما يكون الحفظ العام في الـ cache معطّلًا:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->cache()
    ->generate();
```

ويمكنك تحديد مدة مخصّصة للحفظ في الـ cache بالثواني:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->cache(seconds: 3600) // Cache for 1 hour
    ->generate();
```

وتقبل الدالة `toEmbeddings` في `Stringable` أيضًا الوسيط `cache`:

```php
// Cache with default duration...
$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings(cache: true);

// Cache for a specific duration...
$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings(cache: 3600);
```

<a name="reranking"></a>
## إعادة الترتيب

تتيح لك إعادة الترتيب (reranking) إعادة ترتيب قائمة من المستندات بحسب صلتها بـ query معيّن. يفيد هذا في تحسين نتائج البحث بالاستفادة من الفهم الدلالي:

يمكن استخدام الصنف `Laravel\Ai\Reranking` لإعادة ترتيب المستندات:

```php
use Laravel\Ai\Reranking;

$response = Reranking::of([
    'Django is a Python web framework.',
    'Laravel is a PHP web application framework.',
    'React is a JavaScript library for building user interfaces.',
])->rerank('PHP frameworks');

// Access the top result...
$response->first()->document; // "Laravel is a PHP web application framework."
$response->first()->score;    // 0.95
$response->first()->index;    // 1 (original position)
```

يمكن استخدام الدالة `limit` لتقييد عدد النتائج المُرجَعة، بينما يمكن استخدام الدالة `timeout` لتحديد الـ HTTP timeout بالثواني، وقيمته الافتراضية 30:

```php
$response = Reranking::of($documents)
    ->limit(5)
    ->timeout(60)
    ->rerank('search query');
```

<a name="reranking-collections"></a>
### إعادة ترتيب الـ collections

للتيسير، يمكن إعادة ترتيب الـ collections في Laravel باستخدام الـ macro `rerank`. يحدّد الوسيط (argument) الأول الحقل أو الحقول المستخدمة في إعادة الترتيب، والوسيط الثاني هو الـ query:

```php
// Rerank by a single field...
$posts = Post::all()
    ->rerank('body', 'Laravel tutorials');

// Rerank by multiple fields (sent as JSON)...
$reranked = $posts->rerank(['title', 'body'], 'Laravel tutorials');

// Rerank using a closure to build the document...
$reranked = $posts->rerank(
    fn ($post) => $post->title.': '.$post->body,
    'Laravel tutorials'
);
```

ويمكنك أيضًا الحد من عدد النتائج وتحديد الـ provider:

```php
$reranked = $posts->rerank(
    by: 'content',
    query: 'Laravel tutorials',
    limit: 10,
    provider: Lab::Cohere,
    timeout: 60,
);
```

<a name="classification"></a>
## التصنيف

> [!WARNING]
> التصنيف تجريبي حاليًا، وقد يتغير الـ API الخاص به في الإصدارات الفرعية القادمة من AI SDK.

يتيح لك التصنيف (classification) طرح مجموعة ثابتة من الأسئلة عن سلسلة نصية (string) أو مصفوفة (array) بيانات معطاة، وتلقّي إجابة محدّدة النوع (type) لكل سؤال، مدعومة باحتمال، بدلًا من نص حر. يفيد هذا في التوجيه والإشراف على المحتوى والتقييم، حيث تحتاج إلى مقارنة إجابة بحد معيّن أو إلى كتابة assertions بشأنها في اختباراتك.

يمكن استخدام الصنف `Laravel\Ai\Classification` لتصنيف المحتوى. يُعطى كل سؤال مفتاحًا، ويمكن استرجاع الإجابة المقابلة من الاستجابة (response) باستخدام ذلك المفتاح:

```php
use Laravel\Ai\Classification;
use Laravel\Ai\Classification\Boolean;
use Laravel\Ai\Classification\Choice;
use Laravel\Ai\Classification\Score;

$result = Classification::of($supportRequest)
    ->questions([
        'urgent' => new Boolean('Does this request need an immediate response?', [
            'true' => 'Explicitly time-sensitive',
            'false' => 'No urgency expressed',
        ]),
        'department' => new Choice('Which team should handle this request?', [
            'billing' => 'Payments, invoices, and refunds',
            'technical' => 'Bugs, outages, and integrations',
            'sales' => 'Pricing, plans, and upgrades',
        ]),
        'frustration' => new Score('How frustrated is the customer?', [
            'Calm',
            'Frustrated',
            'Very angry',
        ]),
    ])
    ->classify();
```

تُرجع أسئلة `Boolean` احتمال أن تكون الإجابة «صحيحة». ويمكن استخدام الدالة `isTrue` لمعرفة ما إذا كان هذا الاحتمال يبلغ حدًّا معيّنًا، وقيمته الافتراضية `0.5`:

```php
$result['urgent']->probability;             // 0.94
$result['urgent']->isTrue(threshold: 0.8);  // true
```

تُرجع أسئلة `Choice` أحد الخيارات المعطاة مع احتمال كل خيار. وتشير الخاصية `confidence` إلى مدى يقين الـ provider عبر مجموعة الاحتمالات كاملةً، وتكون `null` عندما يعجز الـ provider عن قياسها:

```php
$result['department']->choice;                      // 'technical'
$result['department']->probabilityOf('technical');  // 0.87
$result['department']->probabilities;               // ['billing' => 0.08, 'technical' => 0.87, 'sales' => 0.05]
$result['department']->confidence;                  // 0.82
```

تُرجع أسئلة `Score` موضعًا على المستويات المرتّبة التي قُدّمت. والخاصية `score` موزونة بالاحتمالات وقد تقع بين مستويين، بينما تصف الدالتان `level` و`label` المستوى الأرجح:

```php
$result['frustration']->score;          // 1.24, the probability-weighted level
$result['frustration']->level();        // 1, the most probable level
$result['frustration']->label();        // 'Frustrated'
$result['frustration']->normalized();   // 0.62, the score as a fraction of the highest level
$result['frustration']->probabilities;  // [0.12, 0.52, 0.36]
```

يمكن أن تكون المعايير المعطاة لسؤال `Boolean` وأوصاف الخيارات المعطاة لسؤال `Choice` والمستويات المعطاة لسؤال `Score` مصفوفة في كل حالة، عندما لا تكفي جملة واحدة. وتتطلب أسئلة `Choice` خيارين على الأقل، وتتطلب أسئلة `Score` مستويين على الأقل.

يمكن المرور على الاستجابة وعدّها والوصول إليها كما لو كانت مصفوفة. وإضافةً إلى ذلك، يمكن استخدام الدالة `answer` لاسترجاع إجابة واحدة، بينما تُرجع الدالة `collect` جميع الإجابات في [collection](/docs/{{version}}/collections):

```php
$result->answer('urgent');
$result->collect();

$result->usage;
$result->meta->provider;
```

<a name="classifying-images"></a>
### تصنيف الصور

عند استخدام الـ providers OpenAI أو المتوافق مع OpenAI أو Gemini أو TypeSafe أو OpenRouter أو Laravel Cloud، يمكن تصنيف الصور مع المحتوى المعطى بتمريرها وسيطًا (argument) ثانيًا إلى الدالة `of`. ويمكن إنشاء الصور باستخدام [أصناف (class) الملفات نفسها المستخدمة للمرفقات](#attachments):

```php
use Laravel\Ai\Classification;
use Laravel\Ai\Classification\Boolean;
use Laravel\Ai\Files\Image;

$result = Classification::of('Inspect the product in this photo.', [
    Image::fromPath($photo),
])
    ->question('damaged', new Boolean('Does the product have visible damage?'))
    ->classify(provider: 'openai');
```

وللإشارة إلى صورة بعينها في سؤال، أرفق الصور بمفاتيح نصية. يرسل الـ SDK مفتاح كل صورة إلى الـ provider على أنه اسمها:

```php
$result = Classification::of('Inspect the products in these photos.', [
    'front' => Image::fromPath($front),
    'back' => Image::fromPath($back),
])
    ->question('damaged', new Boolean('Is the product in `front` or `back` damaged?'))
    ->classify();
```

<a name="yes-or-no-decisions"></a>
### قرارات نعم أو لا

للحصول على قرار واحد من نوع (type) نعم أو لا، يمكنك استخدام الدالة `decide` المتاحة عبر الصنف `Stringable` في Laravel، وهي تُرجع قيمة منطقية (boolean) بدلًا من استجابة (response) كاملة. ويمكنك وصف ما تعنيه «نعم» وما تعنيه «لا»، وتحديد الاحتمال الذي يجب أن تبلغه الإجابة، وقيمته الافتراضية `0.5`:

```php
use Illuminate\Support\Str;

if (Str::of($message)->decide('Is this spam?')) {
    // ...
}

$spam = Str::of($message)->decide('Is this spam?', criteria: [
    'true' => 'Unsolicited bulk mail.',
    'false' => 'A genuine message from a customer.',
], threshold: 0.9);
```

<a name="choosing-from-collections"></a>
### الاختيار من الـ collections

لاختيار عنصر واحد بسرعة من قائمة خيارات، يمكنك استخدام الدالة `decide` المتاحة في الصنف `Collection` في Laravel. تقبل هذه الدالة (method) سؤالًا والنص المراد تصنيفه، وتُرجع العنصر المختار من الـ collection.

يمكن استخدام الـ collections الخاصة بالسلاسل النصية (string) والـ enums مباشرةً، بينما ينبغي تسمية العناصر الأخرى باستخدام الوسيط `by`. ويمكنك أيضًا تمرير حقل أو مصفوفة (array) حقول أو closure عبر الوسيط `describe` لتزويد الـ model بتفاصيل أكثر عن كل خيار:

```php
$department = collect(['billing', 'technical', 'sales'])
    ->decide('Which team should handle this request?', $ticket->body);

$priority = collect(Priority::cases())
    ->decide('How urgent is this request?', $ticket->body);

$department = Department::all()->decide(
    'Which department should handle this request?',
    $ticket->body,
    by: 'name',
    describe: 'description',
);
```

يعمل الوصف المعرَّف عبر الوسيط `describe` معيارًا يستخدمه الـ model لتحديد ما إذا كان النص يطابق ذلك الخيار، ويفيد عندما يكون اسم الخيار وحده ملتبسًا. وعند تمرير closure إلى الوسيط `describe`، يتلقى كل عنصر وينبغي أن يُرجع سلسلة نصية أو مصفوفة تصفه:

```php
$priority = collect(Priority::cases())->decide(
    'How urgent is this request?',
    $ticket->body,
    describe: fn (Priority $priority) => $priority->description(),
);
```

وعندما تكون الـ collection الخاصة بالسلاسل النصية مفهرسة بمفاتيح نصية، تُستخدم مفاتيحها خيارات وقيمها أوصافًا لها، ويُرجَع المفتاح المختار. وإذا مُرّر `threshold` وكان احتمال الخيار المختار أقل منه، تُرجَع `null`:

```php
$department = collect([
    'billing' => 'Payments, invoices, and refunds',
    'technical' => 'Bugs, outages, and integrations',
])->decide('Which team should handle this request?', $ticket->body, threshold: 0.6) ?? 'triage';
```

<a name="files"></a>
## الملفات

يمكن استخدام الصنف `Laravel\Ai\Files` أو أصناف (class) الملفات الفردية لتخزين الملفات لدى الـ provider الخاص بالذكاء الاصطناعي لاستخدامها لاحقًا في المحادثات. يفيد هذا مع المستندات الكبيرة أو الملفات التي تريد الرجوع إليها مرات عدة دون إعادة رفعها:

```php
use Laravel\Ai\Files\Document;
use Laravel\Ai\Files\Image;

// Store a file from a local path...
$response = Document::fromPath('/home/laravel/document.pdf')->put();
$response = Image::fromPath('/home/laravel/photo.jpg')->put();

// Store a file that is stored on a filesystem disk...
$response = Document::fromStorage('document.pdf', disk: 'local')->put();
$response = Image::fromStorage('photo.jpg', disk: 'local')->put();

// Store a file that is stored on a remote URL...
$response = Document::fromUrl('https://example.com/document.pdf')->put();
$response = Image::fromUrl('https://example.com/photo.jpg')->put();

return $response->id;
```

ويمكنك أيضًا تخزين محتوى خام أو ملفات مرفوعة:

```php
use Laravel\Ai\Files;
use Laravel\Ai\Files\Document;

// Store raw content...
$stored = Document::fromString('Hello, World!', 'text/plain')->put();

// Store an uploaded file...
$stored = Document::fromUpload($request->file('document'))->put();
```

بعد تخزين الملف، يمكنك الرجوع إليه عند توليد النصوص عبر الـ agents بدلًا من إعادة رفعه:

```php
use App\Ai\Agents\SalesCoach;
use Laravel\Ai\Files;

$response = (new SalesCoach)->prompt(
    'Analyze the attached sales transcript...',
    attachments: [
        Files\Document::fromId('file-id') // Attach a stored document...
    ]
);
```

ولاسترجاع ملف مخزّن سابقًا، استخدم الدالة `get` على نسخة (instance) من الملف:

```php
use Laravel\Ai\Files\Document;

$file = Document::fromId('file-id')->get();

$file->id;
$file->mimeType();
```

ولحذف ملف من الـ provider، استخدم الدالة `delete`:

```php
Document::fromId('file-id')->delete();
```

افتراضيًا، يستخدم الصنف `Files` الـ provider الافتراضي الخاص بالذكاء الاصطناعي المضبوط في ملف إعدادات تطبيقك `config/ai.php`. وفي معظم العمليات، يمكنك تحديد provider مختلف باستخدام الوسيط `provider`:

```php
$response = Document::fromPath(
    '/home/laravel/document.pdf'
)->put(provider: Lab::Anthropic);
```

ويمكنك تمرير خيارات رفع خاصة بالـ provider باستخدام الدالة `withProviderOptions`. فمثلًا، يمكنك ضبط `purpose` الملف في OpenAI:

```php
use Laravel\Ai\Files\Document;

$response = Document::fromPath('/home/laravel/knowledge.txt')
    ->withProviderOptions(['purpose' => 'assistants'])
    ->put();
```

ولتحديد الخيارات لكل provider، مرّر closure يتلقى الـ provider الحالي:

```php
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Files\Document;

$response = Document::fromPath('/home/laravel/training.jsonl')
    ->withProviderOptions(fn (Lab|string $provider) => match ($provider) {
        Lab::OpenAI => ['purpose' => 'fine-tune'],
        default => [],
    })
    ->put();
```

<a name="using-stored-files-in-conversations"></a>
### استخدام الملفات المخزّنة في المحادثات

بعد تخزين ملف لدى provider، يمكنك الرجوع إليه في محادثات الـ agents باستخدام الدالة `fromId` في الصنفين `Document` أو `Image`:

```php
use App\Ai\Agents\DocumentAnalyzer;
use Laravel\Ai\Files;
use Laravel\Ai\Files\Document;

$stored = Document::fromPath('/path/to/report.pdf')->put();

$response = (new DocumentAnalyzer)->prompt(
    'Summarize this document.',
    attachments: [
        Document::fromId($stored->id),
    ],
);
```

وبالمثل، يمكن الرجوع إلى الصور المخزّنة باستخدام الصنف `Image`:

```php
use Laravel\Ai\Files;
use Laravel\Ai\Files\Image;

$stored = Image::fromPath('/path/to/photo.jpg')->put();

$response = (new ImageAnalyzer)->prompt(
    'What is in this image?',
    attachments: [
        Image::fromId($stored->id),
    ],
);
```

<a name="vector-stores"></a>
## مخازن المتجهات

تتيح لك مخازن المتجهات (vector stores) إنشاء مجموعات ملفات قابلة للبحث يمكن استخدامها في التوليد المعزَّز بالاسترجاع (RAG). يوفّر الصنف `Laravel\Ai\Stores` دوال الصنف (method) لإنشاء مخازن المتجهات واسترجاعها وحذفها:

```php
use Laravel\Ai\Stores;

// Create a new vector store...
$store = Stores::create('Knowledge Base');

// Create a store with additional options...
$store = Stores::create(
    name: 'Knowledge Base',
    description: 'Documentation and reference materials.',
    expiresWhenIdleFor: days(30),
);

return $store->id;
```

ولاسترجاع مخزن متجهات موجود بمعرّفه، استخدم الدالة `get`:

```php
use Laravel\Ai\Stores;

$store = Stores::get('store_id');

$store->id;
$store->name;
$store->fileCounts;
$store->ready;
```

ولحذف مخزن متجهات، استخدم الدالة `delete` على الصنف `Stores` أو على نسخة (instance) المخزن:

```php
use Laravel\Ai\Stores;

// Delete by ID...
Stores::delete('store_id');

// Or delete via a store instance...
$store = Stores::get('store_id');

$store->delete();
```

<a name="adding-files-to-stores"></a>
### إضافة الملفات إلى المخازن

بعد أن يصبح لديك مخزن متجهات، يمكنك إضافة [ملفات](#files) إليه باستخدام الدالة `add`. تُفهرَس الملفات المضافة إلى المخزن تلقائيًا للبحث الدلالي باستخدام [أداة الـ provider للبحث في الملفات](#file-search):

```php
use Laravel\Ai\Files\Document;
use Laravel\Ai\Stores;

$store = Stores::get('store_id');

// Add a file that has already been stored with the provider...
$document = $store->add('file_id');
$document = $store->add(Document::fromId('file_id'));

// Or, store and add a file in one step...
$document = $store->add(Document::fromPath('/path/to/document.pdf'));
$document = $store->add(Document::fromStorage('manual.pdf'));
$document = $store->add($request->file('document'));

$document->id;
$document->fileId;
```

> **ملاحظة:** عند إضافة ملفات مخزّنة سابقًا إلى مخازن المتجهات، يطابق معرّف المستند المُرجَع عادةً المعرّف الذي أُسند إلى الملف سابقًا؛ غير أن بعض الـ providers الخاصة بتخزين المتجهات قد تُرجع «معرّف مستند» جديدًا مختلفًا. لذلك يُنصح بأن تخزّن المعرّفين معًا في قاعدة بياناتك للرجوع إليهما مستقبلًا.

عند إضافة ملف إلى مخزن Gemini، ينتظر Laravel اكتمال الاستيراد ليكون المستند قابلًا للبحث عند عودة الاستدعاء. وسيُرمى الاستثناء `Laravel\Ai\Exceptions\AiException` إذا فشل الاستيراد أو تجاوز خمس دقائق، لذا قد ترغب في إضافة ملفات Gemini من [job في الـ queue](/docs/{{version}}/queues).

ويمكنك إرفاق metadata بالملفات عند إضافتها إلى مخزن. ويمكن استخدام هذا الـ metadata لاحقًا لتصفية نتائج البحث عند استخدام [أداة الـ provider للبحث في الملفات](#file-search):

```php
$store->add(Document::fromPath('/path/to/document.pdf'), metadata: [
    'author' => 'Taylor Otwell',
    'department' => 'Engineering',
    'year' => 2026,
]);
```

ولإزالة ملف من مخزن، استخدم الدالة `remove`:

```php
$store->remove('file_id');
```

لا تؤدي إزالة ملف من مخزن المتجهات إلى إزالته من [تخزين الملفات](#files) لدى الـ provider. ولإزالة الملف من مخزن المتجهات وحذفه نهائيًا من تخزين الملفات، استخدم الوسيط `deleteFile`:

```php
$store->remove('file_abc123', deleteFile: true);
```

<a name="listing-store-documents"></a>
### سرد مستندات المخزن

**الـ providers المدعومة:** OpenAI وAzure وGemini

لسرد المستندات في مخزن، استخدم الدالة `documents`. تُرجع هذه الدالة (method) [lazy collection](/docs/{{version}}/collections#lazy-collections)، فلا تُطلَب كل صفحة من المستندات من الـ provider إلا أثناء مرورك على الـ collection:

```php
use Laravel\Ai\Stores;

$store = Stores::get('store_id');

foreach ($store->documents() as $document) {
    $document->id;
    $document->fileId;
    $document->status;
    $document->metadata;
}
```

الخاصية `status` هي قيمة من الـ enum `Laravel\Ai\Enums\StoreDocumentStatus`، وهي `Completed` أو `Pending` أو `Failed`، أو `null` إذا كان الـ provider لا يبلّغ عن الحالة. ويمكنك استخدام الدالة `completed` لمعرفة ما إذا كان الـ provider قد أنهى معالجة مستند. ويُرجَع أي metadata أُرفق عند إضافة الملف على شكل مصفوفة (array).

لا يكون معرّف المستند دائمًا هو معرّف الملف الذي أُنشئ منه، لذا ينبغي أن تمرّر المستند نفسه أو `id` الخاص به إلى الدالة `remove`. ولا يُرجع Gemini معرّف الملف الأصلي، لذا تكون الخاصية `fileId` مساوية لـ`null` في مخازن Gemini.

ولأن إزالة المستندات تغيّر الصفحات التي يُرجعها الـ provider، ينبغي أن تجمع المستندات التي تريد إزالتها باستخدام الدالة `collect` قبل إزالتها:

```php
use Laravel\Ai\Enums\StoreDocumentStatus;
use Laravel\Ai\Responses\Data\StoreDocument;

$store->documents()
    ->filter(fn (StoreDocument $document) => $document->status === StoreDocumentStatus::Failed)
    ->collect()
    ->each(fn (StoreDocument $document) => $store->remove($document));
```

<a name="usage"></a>
## الاستخدام

تحتوي كل استجابة (response) على الخاصية `usage` التي تضم أعداد الـ tokens التي يبلّغ عنها الـ provider. أعداد الإدخال والإخراج هي إجماليات، لذا فإن الـ tokens المحتسبة على أنها محفوظة في الـ cache أو خاصة بالاستدلال تدخل أيضًا في الإجمالي الذي تنتمي إليه:

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...');

$response->usage->inputTokens;
$response->usage->outputTokens;
$response->usage->totalTokens();
```

يُرجع توليد النصوص نسخة (instance) من `Laravel\Ai\Responses\Data\TextUsage`، التي تفصّل هذه الإجماليات أكثر. وتكون كل قيمة من هذه القيم `null` بدلًا من `0` عندما لا يبلّغ عنها الـ provider:

```php
$response->usage->cacheReadInputTokens; // Subset of the input tokens read from a prompt cache...
$response->usage->cacheWriteInputTokens; // Subset of the input tokens written to a prompt cache...
$response->usage->reasoningTokens; // Subset of the output tokens spent on reasoning...

$response->usage->uncachedInputTokens(); // Input tokens that were neither read from nor written to the cache...
```

تُحتسب قراءات الـ cache وكتاباتها والإدخال غير المحفوظ في الـ cache بأسعار مختلفة، لذا ينبغي أن تسعّر هذه الأعداد الثلاثة كلًّا على حدة بدلًا من الاكتفاء بإجمالي الإدخال.

وتُرجع بقية الإمكانات كائن (object) استخدام يحتوي على الأعداد الخاصة بها:

<div class="overflow-auto">

| الإمكانية | كائن الاستخدام | ما يضيفه |
|---|---|---|
| النص، التصنيف | `TextUsage` | tokens قراءة الـ cache وكتابتها والاستدلال |
| الصور | `ImageUsage` | `imageInputTokens` و`imageOutputTokens` |
| التفريغ الصوتي | `TranscriptionUsage` | `audioSeconds`، وهي مدة الصوت المفرَّغ |
| إعادة الترتيب | `RerankingUsage` | `searchUnits`، وهي وحدات تحاسب بها بعض الـ providers بدلًا من الـ tokens |
| الصوت، الـ embeddings | `Usage` | |

</div>

لا يبلّغ كل provider عن كل عدد، وتكون الأعداد التي لا يبلّغ عنها الـ provider `null`:

```php
use Laravel\Ai\Image;
use Laravel\Ai\Transcription;

Image::of('A donut sitting on the kitchen counter')->generate()->usage->imageOutputTokens;

Transcription::fromPath('/home/laravel/meeting.mp3')->generate()->usage->audioSeconds;
```

<a name="failover"></a>
## التبديل عند الفشل

عند إرسال الـ prompts أو توليد ملفات وسائط أخرى (media)، يمكنك تمرير مصفوفة (array) من الـ providers / الـ models للتبديل تلقائيًا عند الفشل إلى provider / model احتياطي إذا حدث انقطاع في الخدمة أو بلغ الـ provider الأساسي الـ rate limit:

```php
use App\Ai\Agents\SalesCoach;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Image;

$response = (new SalesCoach)->prompt(
    'Analyze this sales transcript...',
    provider: [Lab::OpenAI, Lab::Anthropic],
);

$image = Image::of('A donut sitting on the kitchen counter')
    ->generate(provider: [Lab::Gemini, Lab::xAI]);
```

لا يحدث التبديل عند الفشل إلا عند رمي `FailoverableException`، مثل بلوغ الـ rate limit (`RateLimitedException`) أو كون الـ provider مثقلًا أو غير متاح (`ProviderOverloadedException`) أو نفاد الرصيد (`InsufficientCreditsException`). أما الأخطاء العادية، مثل أخطاء التحقق من الصحة (validation) أو الطلب (request) الخاطئ، فلا تؤدي إلى التبديل.

عند تمرير قائمة عادية من الـ providers، مثل `[Lab::OpenAI, Lab::Anthropic]`، يستخدم كل provider الـ model الافتراضي الخاص به. ولتحديد model بعينه لكل provider في الـ chain الخاصة بالتبديل عند الفشل، مرّر مصفوفة ترابطية (associative array) مفهرسة بالـ provider، مستخدمًا `value` الخاص بالـ enum `Lab` مفتاحًا (لا يمكن استخدام حالات الـ enum مباشرةً مفاتيحَ لمصفوفات PHP):

```php
use Laravel\Ai\Enums\Lab;

$response = (new SalesCoach)->prompt(
    'Analyze this sales transcript...',
    provider: [
        Lab::Gemini->value => 'gemini-3-flash-preview',
        Lab::DeepSeek->value => 'deepseek-v4-pro',
    ],
);
```

<a name="testing"></a>
## الاختبار

عند عمل fake لتوليد الصور أو الصوت أو التفريغ الصوتي أو الـ embeddings الذي يعمل في الـ queue، يُستدعى أي callback `then` مسجَّل على التوليد الذي يعمل في الـ queue مع الـ fake response، ما يتيح لك اختبار المنطق الموجود داخل الـ callback. وإذا كنت تفضّل ألا تُستدعى هذه الـ callbacks، فيمكنك عمل fake للـ queue أيضًا عبر `Queue::fake()`.

<a name="testing-agents"></a>
### الـ agents

لعمل fake لاستجابات (response) الـ agent أثناء الاختبارات، استدعِ الدالة `fake` على صنف (class) الـ agent. ويمكنك اختياريًا تمرير مصفوفة (array) من الاستجابات أو closure:

```php
use App\Ai\Agents\SalesCoach;

// Automatically generate a fixed response for every prompt...
SalesCoach::fake();

// Provide a list of prompt responses...
SalesCoach::fake([
    'First response',
    'Second response',
]);

// Dynamically handle prompt responses based on the incoming prompt...
SalesCoach::fake(function (string $prompt) {
    return 'Response for: '.$prompt;
});
```

وعند عمل fake لـ agent يُرجع مخرجات منظّمة، يمكنك تمرير مصفوفات لتكون هي الاستجابات. وسيُرجع الـ agent استجابة منظّمة تحتوي على البيانات المعطاة:

```php
SalesCoach::fake([
    ['score' => 87],
]);
```

ويمكنك أيضًا عمل fake لاستجابة تنتظر الموافقة على أداة:

```php
use Laravel\Ai\Approvals\PendingApproval;
use Laravel\Ai\Responses\AgentResponse;

FileAssistant::fake([
    AgentResponse::fakeWithPendingApprovals([
        new PendingApproval(
            id: 'call_abc',
            tool: 'DeleteFile',
            arguments: ['path' => 'invoice.pdf'],
            reason: 'This will permanently delete a file.',
        ),
    ]),
]);

$response = (new FileAssistant)->prompt('Delete the invoice.');

$response->hasPendingApprovals(); // true
```

وإضافةً إلى ذلك، يمكنك عمل fake لاستجابة تتضمن استدلالًا. يُصدر الـ fake أحداث (event) الاستدلال، فيُبلَّغ عنه أيضًا في التشغيلات التي تعمل بأسلوب streaming:

```php
use Laravel\Ai\Responses\AgentResponse;

SalesCoach::fake([
    AgentResponse::fakeWithReasoning('They asked about pricing.', 'Plans start at $10.'),
]);

$response = (new SalesCoach)->stream('What does it cost?');

foreach ($response as $event) {
    // ...
}

$response->reasoning; // 'They asked about pricing.'
```

> **ملاحظة:** عند استدعاء `Agent::fake()` على agent يُرجع مخرجات منظّمة دون تمرير مخرجات fake صراحةً، سيولّد Laravel تلقائيًا بيانات وهمية تطابق الـ schema الخاص بالمخرجات المعرَّف في الـ agent.

بعد إرسال الـ prompt إلى الـ agent، يمكنك كتابة assertions بشأن الـ prompts التي استُقبلت:

```php
use Laravel\Ai\Prompts\AgentPrompt;

SalesCoach::assertPrompted('Analyze this...');

SalesCoach::assertPrompted(function (AgentPrompt $prompt) {
    return $prompt->contains('Analyze');
});

SalesCoach::assertPromptedTimes(3);

SalesCoach::assertNotPrompted('Missing prompt');

SalesCoach::assertNeverPrompted();
```

وعند التأكد من استئناف بعد موافقة، يمكنك فحص قرارات الموافقة في الـ prompt:

```php
use Laravel\Ai\Approvals\Decisions;
use Laravel\Ai\Prompts\AgentPrompt;

FileAssistant::fake();

(new FileAssistant)->prompt(Decisions::from([
    'call_abc' => true,
]));

FileAssistant::assertPrompted(function (AgentPrompt $prompt) {
    return $prompt->hasApprovalDecisions()
        && $prompt->approvalDecisions->get('call_abc')->isApproved();
});
```

ولاستدعاءات الـ agent التي تعمل في الـ queue، استخدم الـ assertions الخاصة بالـ queue:

```php
use Laravel\Ai\QueuedAgentPrompt;

SalesCoach::assertQueued('Analyze this...');

SalesCoach::assertQueued(function (QueuedAgentPrompt $prompt) {
    return $prompt->contains('Analyze');
});

SalesCoach::assertNotQueued('Missing prompt');

SalesCoach::assertNeverQueued();
```

وللتأكد من أن لكل استدعاء agent استجابة fake مقابلة، يمكنك استخدام `preventStrayPrompts`. فإذا استُدعي agent دون استجابة fake معرَّفة، سيُرمى استثناء (exception):

```php
SalesCoach::fake()->preventStrayPrompts();
```

<a name="testing-images"></a>
### الصور

يمكن عمل fake لتوليد الصور باستدعاء الدالة `fake` على الصنف `Image`. وبعد ذلك، يمكن إجراء assertions متنوعة على الـ prompts الخاصة بتوليد الصور المسجّلة:

```php
use Laravel\Ai\Image;
use Laravel\Ai\Prompts\ImagePrompt;
use Laravel\Ai\Prompts\QueuedImagePrompt;

// Automatically generate a fixed response for every prompt...
Image::fake();

// Provide a list of prompt responses...
Image::fake([
    base64_encode($firstImage),
    base64_encode($secondImage),
]);

// Dynamically handle prompt responses based on the incoming prompt...
Image::fake(function (ImagePrompt $prompt) {
    return base64_encode('...');
});
```

بعد توليد الصور، يمكنك كتابة assertions بشأن الـ prompts التي استُقبلت:

```php
Image::assertGenerated(function (ImagePrompt $prompt) {
    return $prompt->contains('sunset') && $prompt->isLandscape();
});

Image::assertNotGenerated(
    fn (ImagePrompt $prompt) => $prompt->contains('Missing prompt')
);

Image::assertNothingGenerated();
```

ولتوليد الصور الذي يعمل في الـ queue، استخدم الـ assertions الخاصة بالـ queue:

```php
Image::assertQueued(
    fn (QueuedImagePrompt $prompt) => $prompt->contains('sunset')
);

Image::assertNotQueued(
    fn (QueuedImagePrompt $prompt) => $prompt->contains('Missing prompt')
);

Image::assertNothingQueued();
```

وللتأكد من أن لكل توليد صورة استجابة (response) fake مقابلة، يمكنك استخدام `preventStrayImages`. فإذا وُلّدت صورة دون استجابة fake معرَّفة، سيُرمى استثناء (exception):

```php
Image::fake()->preventStrayImages();
```

<a name="testing-audio"></a>
### الصوت

يمكن عمل fake لتوليد الصوت باستدعاء الدالة `fake` على الصنف `Audio`. وبعد ذلك، يمكن إجراء assertions متنوعة على الـ prompts الخاصة بتوليد الصوت المسجّلة:

```php
use Laravel\Ai\Audio;
use Laravel\Ai\Prompts\AudioPrompt;
use Laravel\Ai\Prompts\QueuedAudioPrompt;

// Automatically generate a fixed response for every prompt...
Audio::fake();

// Provide a list of prompt responses...
Audio::fake([
    base64_encode($firstAudio),
    base64_encode($secondAudio),
]);

// Dynamically handle prompt responses based on the incoming prompt...
Audio::fake(function (AudioPrompt $prompt) {
    return base64_encode('...');
});
```

بعد توليد الصوت، يمكنك كتابة assertions بشأن الـ prompts التي استُقبلت:

```php
Audio::assertGenerated(function (AudioPrompt $prompt) {
    return $prompt->contains('Hello') && $prompt->isFemale();
});

Audio::assertNotGenerated(
    fn (AudioPrompt $prompt) => $prompt->contains('Missing prompt')
);

Audio::assertNothingGenerated();
```

ولتوليد الصوت الذي يعمل في الـ queue، استخدم الـ assertions الخاصة بالـ queue:

```php
Audio::assertQueued(
    fn (QueuedAudioPrompt $prompt) => $prompt->contains('Hello')
);

Audio::assertNotQueued(
    fn (QueuedAudioPrompt $prompt) => $prompt->contains('Missing prompt')
);

Audio::assertNothingQueued();
```

وللتأكد من أن لكل توليد صوت استجابة (response) fake مقابلة، يمكنك استخدام `preventStrayAudio`. فإذا وُلّد صوت دون استجابة fake معرَّفة، سيُرمى استثناء (exception):

```php
Audio::fake()->preventStrayAudio();
```

<a name="testing-transcriptions"></a>
### التفريغ الصوتي

يمكن عمل fake للتفريغ الصوتي باستدعاء الدالة `fake` على الصنف `Transcription`. وبعد ذلك، يمكن إجراء assertions متنوعة على الـ prompts الخاصة بالتفريغ المسجّلة:

```php
use Laravel\Ai\Transcription;
use Laravel\Ai\Prompts\TranscriptionPrompt;
use Laravel\Ai\Prompts\QueuedTranscriptionPrompt;

// Automatically generate a fixed response for every prompt...
Transcription::fake();

// Provide a list of prompt responses...
Transcription::fake([
    'First transcription text.',
    'Second transcription text.',
]);

// Dynamically handle prompt responses based on the incoming prompt...
Transcription::fake(function (TranscriptionPrompt $prompt) {
    return 'Transcribed text...';
});
```

بعد توليد التفريغات الصوتية، يمكنك كتابة assertions بشأن الـ prompts التي استُقبلت:

```php
Transcription::assertGenerated(function (TranscriptionPrompt $prompt) {
    return $prompt->language === 'en' && $prompt->isDiarized();
});

Transcription::assertNotGenerated(
    fn (TranscriptionPrompt $prompt) => $prompt->language === 'fr'
);

Transcription::assertNothingGenerated();
```

وللتفريغ الصوتي الذي يعمل في الـ queue، استخدم الـ assertions الخاصة بالـ queue:

```php
Transcription::assertQueued(
    fn (QueuedTranscriptionPrompt $prompt) => $prompt->isDiarized()
);

Transcription::assertNotQueued(
    fn (QueuedTranscriptionPrompt $prompt) => $prompt->language === 'fr'
);

Transcription::assertNothingQueued();
```

وللتأكد من أن لكل عملية تفريغ صوتي استجابة (response) fake مقابلة، يمكنك استخدام `preventStrayTranscriptions`. فإذا جرى تفريغ دون استجابة fake معرَّفة، سيُرمى استثناء (exception):

```php
Transcription::fake()->preventStrayTranscriptions();
```

<a name="testing-embeddings"></a>
### الـ embeddings

يمكن عمل fake لتوليد الـ embeddings باستدعاء الدالة `fake` على الصنف `Embeddings`. وبعد ذلك، يمكن إجراء assertions متنوعة على الـ prompts الخاصة بتوليد الـ embeddings المسجّلة:

```php
use Laravel\Ai\Embeddings;
use Laravel\Ai\Prompts\EmbeddingsPrompt;
use Laravel\Ai\Prompts\QueuedEmbeddingsPrompt;

// Automatically generate fake embeddings of the proper dimensions for every prompt...
Embeddings::fake();

// Provide a list of prompt responses...
Embeddings::fake([
    [$firstEmbeddingVector],
    [$secondEmbeddingVector],
]);

// Dynamically handle prompt responses based on the incoming prompt...
Embeddings::fake(function (EmbeddingsPrompt $prompt) {
    return array_map(
        fn () => Embeddings::fakeEmbedding($prompt->dimensions),
        $prompt->inputs
    );
});
```

بعد توليد الـ embeddings، يمكنك كتابة assertions بشأن الـ prompts التي استُقبلت:

```php
Embeddings::assertGenerated(function (EmbeddingsPrompt $prompt) {
    return $prompt->contains('Laravel') && $prompt->dimensions === 1536;
});

Embeddings::assertNotGenerated(
    fn (EmbeddingsPrompt $prompt) => $prompt->contains('Other')
);

Embeddings::assertNothingGenerated();
```

ولتوليد الـ embeddings الذي يعمل في الـ queue، استخدم الـ assertions الخاصة بالـ queue:

```php
Embeddings::assertQueued(
    fn (QueuedEmbeddingsPrompt $prompt) => $prompt->contains('Laravel')
);

Embeddings::assertNotQueued(
    fn (QueuedEmbeddingsPrompt $prompt) => $prompt->contains('Other')
);

Embeddings::assertNothingQueued();
```

وللتأكد من أن لكل توليد embeddings استجابة (response) fake مقابلة، يمكنك استخدام `preventStrayEmbeddings`. فإذا وُلّدت embeddings دون استجابة fake معرَّفة، سيُرمى استثناء (exception):

```php
Embeddings::fake()->preventStrayEmbeddings();
```

<a name="testing-reranking"></a>
### إعادة الترتيب

يمكن عمل fake لعمليات إعادة الترتيب باستدعاء الدالة `fake` على الصنف `Reranking`:

```php
use Laravel\Ai\Reranking;
use Laravel\Ai\Prompts\RerankingPrompt;
use Laravel\Ai\Responses\Data\RankedDocument;

// Automatically generate a fake reranked responses...
Reranking::fake();

// Provide custom responses...
Reranking::fake([
    [
        new RankedDocument(index: 0, document: 'First', score: 0.95),
        new RankedDocument(index: 1, document: 'Second', score: 0.80),
    ],
]);
```

بعد إعادة الترتيب، يمكنك كتابة assertions بشأن العمليات التي نُفّذت:

```php
Reranking::assertReranked(function (RerankingPrompt $prompt) {
    return $prompt->contains('Laravel') && $prompt->limit === 5;
});

Reranking::assertNotReranked(
    fn (RerankingPrompt $prompt) => $prompt->contains('Django')
);

Reranking::assertNothingReranked();
```

<a name="testing-classification"></a>
### التصنيف

يمكن عمل fake للتصنيف باستدعاء الدالة `fake` على الصنف `Classification`. وإذا لم تُمرَّر استجابات (response) مخصّصة، فسيولّد Laravel تلقائيًا إجابات تطابق شكل كل سؤال:

```php
use Laravel\Ai\Classification;
use Laravel\Ai\Prompts\ClassificationPrompt;
use Laravel\Ai\Responses\Data\BooleanAnswer;
use Laravel\Ai\Responses\Data\ChoiceAnswer;

// Automatically generate fake answers...
Classification::fake();

// Provide answers for specific questions...
Classification::fake([
    [
        'urgent' => new BooleanAnswer(0.94),
        'department' => new ChoiceAnswer('technical', [
            'billing' => 0.08,
            'technical' => 0.87,
            'sales' => 0.05,
        ], confidence: 0.82),
    ],
]);

// Build answers from the prompt...
Classification::fake(fn (ClassificationPrompt $prompt) => [
    'urgent' => new BooleanAnswer($prompt->contains('ASAP') ? 1.0 : 0.0),
]);
```

الأسئلة المحذوفة من استجابة fake ستتلقى مع ذلك إجابة مولَّدة، لذا لا تحتاج اختباراتك إلا إلى تقديم الإجابات التي تكتب assertions بشأنها.

بعد التصنيف، يمكنك كتابة assertions بشأن العمليات التي نُفّذت:

```php
Classification::assertClassified(function (ClassificationPrompt $prompt) {
    return $prompt->contains('refund') && $prompt->asks('department');
});

Classification::assertNotClassified(
    fn (ClassificationPrompt $prompt) => $prompt->asks('sentiment')
);

Classification::assertNothingClassified();
```

<a name="testing-files"></a>
### الملفات

يمكن عمل fake لعمليات الملفات باستدعاء الدالة `fake` على الصنف `Files`:

```php
use Laravel\Ai\Files;

Files::fake();
```

بعد عمل fake لعمليات الملفات، يمكنك كتابة assertions بشأن عمليات الرفع والحذف التي حدثت:

```php
use Laravel\Ai\Contracts\Files\StorableFile;
use Laravel\Ai\Files\Document;

// Store files...
Document::fromString('Hello, Laravel!', mimeType: 'text/plain')
    ->as('hello.txt')
    ->put();

// Make assertions...
Files::assertStored(fn (StorableFile $file) =>
    (string) $file === 'Hello, Laravel!' &&
        $file->mimeType() === 'text/plain'
);

Files::assertNotStored(fn (StorableFile $file) =>
    (string) $file === 'Hello, World!'
);

Files::assertNothingStored();
```

وللتأكد من عمليات حذف الملفات، يمكنك تمرير معرّف الملف:

```php
Files::assertDeleted('file-id');
Files::assertNotDeleted('file-id');
Files::assertNothingDeleted();
```

<a name="testing-vector-stores"></a>
### مخازن المتجهات

يمكن عمل fake لعمليات مخازن المتجهات باستدعاء الدالة `fake` على الصنف `Stores`. ويؤدي ذلك أيضًا إلى عمل fake [لعمليات الملفات](#files) تلقائيًا:

```php
use Laravel\Ai\Stores;

Stores::fake();
```

بعد عمل fake لعمليات المخازن، يمكنك كتابة assertions بشأن المخازن التي أُنشئت أو حُذفت:

```php
use Laravel\Ai\Stores;

// Create store...
$store = Stores::create('Knowledge Base');

// Make assertions...
Stores::assertCreated('Knowledge Base');

Stores::assertCreated(fn (string $name, ?string $description) =>
    $name === 'Knowledge Base'
);

Stores::assertNotCreated('Other Store');

Stores::assertNothingCreated();
```

وللتأكد من عمليات حذف المخازن، يمكنك تمرير معرّف المخزن:

```php
Stores::assertDeleted('store_id');
Stores::assertNotDeleted('other_store_id');
Stores::assertNothingDeleted();
```

وللتأكد من إضافة ملفات إلى مخزن أو إزالتها منه، استخدم الـ assertions المتاحة على نسخة (instance) `Store` معيّنة:

```php
Stores::fake();

$store = Stores::get('store_id');

// Add / remove files...
$store->add('added_id');
$store->remove('removed_id');

// Make assertions...
$store->assertAdded('added_id');
$store->assertRemoved('removed_id');

$store->assertNotAdded('other_file_id');
$store->assertNotRemoved('other_file_id');
```

وإذا خُزّن ملف في [تخزين الملفات](#files) لدى الـ provider وأُضيف إلى مخزن متجهات في الطلب (request) نفسه، فقد لا تعرف معرّف الملف لدى الـ provider. في هذه الحالة، يمكنك تمرير closure إلى الدالة `assertAdded` للتأكد من محتوى الملف المضاف:

```php
use Laravel\Ai\Contracts\Files\StorableFile;
use Laravel\Ai\Files\Document;

$store->add(Document::fromString('Hello, World!', 'text/plain')->as('hello.txt'));

$store->assertAdded(fn (StorableFile $file) => $file->name() === 'hello.txt');
$store->assertAdded(fn (StorableFile $file) => $file->content() === 'Hello, World!');
```

وعند عمل fake لعمليات المخازن، تُرجع الدالة `documents` في المخزن الملفات المضافة إليه، ولا تُرجع الملفات المزالة. ويمكنك أيضًا تزويد مخزن fake بمستندات باستخدام الدالة `withDocuments`، التي تقبل معرّفات ملفات أو نسخًا من `StoreDocument`:

```php
use Laravel\Ai\Enums\StoreDocumentStatus;
use Laravel\Ai\Responses\Data\StoreDocument;
use Laravel\Ai\Stores;

Stores::fake()->withDocuments('store_id', [
    'file_id',
    new StoreDocument('document_id', status: StoreDocumentStatus::Pending),
]);

$documents = Stores::get('store_id')->documents();
```

<a name="events"></a>
## الأحداث

يعمل Laravel AI SDK dispatch لمجموعة متنوعة من [الأحداث (event)](/docs/{{version}}/events)، منها:

- `AddingFileToStore`
- `AddingFileToStoreFailed`
- `AgentFailed`
- `AgentFailedOver`
- `AgentPrompted`
- `AgentStreamed`
- `AudioFailed`
- `AudioGenerated`
- `ClassificationFailed`
- `Classified`
- `Classifying`
- `CreatingStore`
- `CreatingStoreFailed`
- `EmbeddingsFailed`
- `EmbeddingsGenerated`
- `FileAddedToStore`
- `FileDeleted`
- `FileRemovedFromStore`
- `FileStored`
- `GeneratingAudio`
- `GeneratingEmbeddings`
- `GeneratingImage`
- `GeneratingTranscription`
- `ImageFailed`
- `ImageGenerated`
- `InvokingTool`
- `PromptingAgent`
- `ProviderFailedOver`
- `RemovingFileFromStore`
- `RemovingFileFromStoreFailed`
- `Reranked`
- `Reranking`
- `RerankingFailed`
- `StartingStep`
- `StepCompleted`
- `StepFailed`
- `StoreCreated`
- `StoreDeleted`
- `StoringFile`
- `StoringFileFailed`
- `StreamingAgent`
- `ToolApprovalRequested`
- `ToolApprovalResolved`
- `ToolFailed`
- `ToolInvoked`
- `TranscriptionFailed`
- `TranscriptionGenerated`

يمكنك الاستماع إلى أي من هذه الأحداث لتسجيل معلومات استخدام AI SDK أو تخزينها.
