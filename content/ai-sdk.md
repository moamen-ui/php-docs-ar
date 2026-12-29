# Laravel AI SDK

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
    - [روابط URL أساسية مخصّصة](#custom-base-urls)
    - [المزوّدون المتوافقون مع OpenAI](#openai-compatible-providers)
    - [المزوّدون عند الطلب](#on-demand-providers)
    - [دعم المزوّدين](#provider-support)
- [الوكلاء](#agents)
    - [إرسال الموجّهات النصية إلى الوكيل](#prompting)
    - [سياق المحادثة](#conversation-context)
    - [المخرجات المنظّمة](#structured-output)
    - [المرفقات](#attachments)
    - [البثّ التدفّقي](#streaming)
    - [البثّ عبر القنوات](#broadcasting)
    - [استخدام قائمة الانتظار](#queueing)
    - [الأدوات](#tools)
    - [تأجيل تحميل الأدوات](#deferred-tool-loading)
    - [أدوات تخزين الملفات](#file-storage-tools)
    - [أدوات MCP](#mcp-tools)
    - [المهارات](#skills)
    - [أدوات المزوّد](#provider-tools)
    - [الوكلاء الفرعيون](#sub-agents)
    - [البرمجيات الوسيطة](#middleware)
    - [الوكلاء المجهولون](#anonymous-agents)
    - [إعدادات الوكيل](#agent-configuration)
    - [خيارات المزوّد](#provider-options)
    - [التخزين المؤقت للموجّهات النصية](#prompt-caching)
- [الموافقة البشرية على الأدوات](#human-tool-approval)
    - [تدفق الموافقة الكامل](#complete-approval-flow)
- [الصور](#images)
- [الصوت](#audio)
- [التفريغ الصوتي](#transcription)
- [تلخيص النصوص](#text-summarization)
- [التضمين](#embeddings)
    - [التضمين متعدد الوسائط](#multimodal-embeddings)
    - [الاستعلام عن التضمينات](#querying-embeddings)
    - [التخزين المؤقت للتضمينات](#caching-embeddings)
- [إعادة الترتيب](#reranking)
    - [إعادة ترتيب المجموعات](#reranking-collections)
- [التصنيف](#classification)
    - [تصنيف الصور](#classifying-images)
    - [قرارات نعم أو لا](#yes-or-no-decisions)
    - [الاختيار من المجموعات](#choosing-from-collections)
- [الملفات](#files)
    - [استخدام الملفات المخزّنة في المحادثات](#using-stored-files-in-conversations)
- [مخازن المتجهات](#vector-stores)
    - [إضافة الملفات إلى المخازن](#adding-files-to-stores)
    - [سرد مستندات المخزن](#listing-store-documents)
- [الاستخدام](#usage)
- [التبديل عند الفشل](#failover)
- [الاختبار](#testing)
    - [الوكلاء](#testing-agents)
    - [الصور](#testing-images)
    - [الصوت](#testing-audio)
    - [التفريغ الصوتي](#testing-transcriptions)
    - [التضمين](#testing-embeddings)
    - [إعادة الترتيب](#testing-reranking)
    - [التصنيف](#testing-classification)
    - [الملفات](#testing-files)
    - [مخازن المتجهات](#testing-vector-stores)
- [الأحداث](#events)

<a name="introduction"></a>
## مقدمة

توفّر [Laravel AI SDK](https://github.com/laravel/ai) واجهة برمجية موحّدة ومعبّرة للتعامل مع مزوّدي الذكاء الاصطناعي مثل OpenAI وAnthropic وGemini وغيرهم. باستخدام AI SDK يمكنك بناء وكلاء (agents) أذكياء مزوّدين بأدوات ومخرجات منظّمة، وتوليد الصور، وتحويل النص إلى كلام وتفريغ الصوت إلى نص، وإنشاء متجهات التضمين (embeddings)، وغير ذلك الكثير، وكل ذلك عبر واجهة متسقة تناسب أسلوب Laravel.

لربط وكلائك بـSlack أو Telegram أو GitHub أو محادثة الويب، استخدم [Laravel Converse](/docs/{{version}}/converse). ولبدء وكيل جديد تأتي جميع أجزائه مترابطة جاهزة، استخدم [Agent Kit](/docs/{{version}}/agent-kit).

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel AI SDK عبر Composer:

```shell
composer require laravel/ai
```

بعد ذلك، يجب أن تنشر ملفات الإعدادات والتهجير الخاصة بـAI SDK باستخدام أمر Artisan المسمّى `vendor:publish`:

```shell
php artisan vendor:publish --provider="Laravel\Ai\AiServiceProvider"
```

وأخيرًا، يجب أن تشغّل تهجيرات (migrations) قاعدة بيانات تطبيقك. سيؤدي ذلك إلى إنشاء الجدولين `agent_conversations` و`agent_conversation_messages` اللذين تستخدمهما AI SDK لتخزين المحادثات:

```shell
php artisan migrate
```

<a name="configuration"></a>
### الإعدادات

يمكنك تعريف بيانات اعتماد مزوّدي الذكاء الاصطناعي في ملف إعدادات تطبيقك `config/ai.php` أو بوصفها متغيرات بيئة في ملف `.env` الخاص بتطبيقك:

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

ويمكنك أيضًا ضبط النماذج الافتراضية المستخدمة للنصوص والصور والصوت والتفريغ الصوتي وعمليات التضمين في ملف الإعدادات `config/ai.php` نفسه.

<a name="custom-base-urls"></a>
### روابط URL أساسية مخصّصة

افتراضيًا، تتصل Laravel AI SDK مباشرة بنقطة نهاية API العامة لكل مزوّد. لكنك قد تحتاج إلى توجيه الطلبات عبر نقطة نهاية مختلفة، مثلًا عند استخدام خدمة وسيطة (proxy) لإدارة مفاتيح API من مكان واحد، أو لتطبيق تحديد المعدل (rate limiting)، أو لتمرير حركة البيانات عبر بوابة خاصة بالمؤسسة.

يمكنك ضبط روابط URL أساسية مخصّصة بإضافة معامل `url` إلى إعدادات المزوّد:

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

يفيد هذا عند توجيه الطلبات عبر خدمة وسيطة (مثل LiteLLM أو Azure OpenAI Gateway) أو عند استخدام نقاط نهاية بديلة.

العناوين الأساسية المخصّصة مدعومة لدى المزوّدين التاليين: OpenAI وAnthropic وGemini وGroq وCohere وDeepSeek وxAI وOpenRouter وTypeSafe.

<a name="openai-compatible-providers"></a>
### المزوّدون المتوافقون مع OpenAI

إذا كنت تستخدم واجهة API متوافقة مع OpenAI، مثل LM Studio أو vLLM أو Together أو Fireworks أو بوابة محلية، فيمكنك ضبط مزوّد من النوع `openai-compatible`. الخيار `url` مطلوب، أما الخيار `key` فاختياري، ويُرسَل على هيئة رمز حامل (bearer token) عند وجوده:

```php
'providers' => [
    'local' => [
        'driver' => 'openai-compatible',
        'url' => env('LOCAL_AI_URL'),
        'key' => env('LOCAL_AI_API_KEY'),
    ],
],
```

بعد الإعداد، يمكنك استخدام المزوّد المسمّى مثل أي مزوّد آخر:

```php
agent()->prompt('What is Laravel?', provider: 'local', model: 'local-model');
```

ويمكنك أيضًا ضبط نموذج نصي افتراضي للمزوّد حتى لا تحتاج إلى تمرير النموذج صراحةً:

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

ويمكنك إضافة ترويسات HTTP مخصّصة إلى كل طلب صادر لهذا المزوّد بتعريف مصفوفة `headers` في إعداداته. يفيد هذا عندما تتطلب نقطة النهاية ترويسة تعريف أو مصادقة إضافية إلى جانب الرمز الحامل:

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

يدعم المزوّدون المتوافقون مع OpenAI توليد النصوص، والبثّ التدفّقي (streaming)، والأدوات، والمخرجات المنظّمة، ومرفقات الصور، وعمليات التضمين، والتفريغ الصوتي، والتصنيف. وإذا كانت نقطة النهاية لديك تتطلب حقولًا إضافية في متن الطلب، فمرّرها باستخدام [خيارات المزوّد](#provider-options).

<a name="openai-compatible-embeddings"></a>
#### التضمين مع المزوّدين المتوافقين مع OpenAI

بما أن نقطة النهاية قد تكون أي خدمة ولا تُعرف نماذجها مسبقًا، يجب أن تضبط نموذج تضمين افتراضيًا لتستخدم `embeddings()` مع مزوّد متوافق مع OpenAI. ويمكنك أيضًا ضبط قيمة ثابتة للأبعاد (dimensions)؛ وإن حذفتها يُرسَل الطلب دون المعامل `dimensions` وتُستخدم الأبعاد الأصلية للنموذج.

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
#### التفريغ الصوتي مع المزوّدين المتوافقين مع OpenAI

وبالمثل، يجب أن تضبط نموذج تفريغ صوتي افتراضيًا لتستخدم `Transcription` مع مزوّد متوافق مع OpenAI. سيُرفع الصوت إلى المسار `/audio/transcriptions` في نقطة النهاية ضمن طلب multipart عادي:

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
> لا يدعم المزوّدون المتوافقون مع OpenAI ولا المزوّد Groq تمييز المتحدثين (diarization). سيؤدي استدعاء التابع `diarize` عند استخدام هؤلاء المزوّدين إلى رمي استثناء.

<a name="openai-compatible-classification"></a>
#### التصنيف مع المزوّدين المتوافقين مع OpenAI

إذا كانت نقطة النهاية لديك تنفّذ (implement) نقطة القرارات (decisions endpoint) الخاصة بـOpenAI، فيمكنك استخدام [التصنيف](#classification) مع مزوّد متوافق مع OpenAI. ترسل الحزمة الأسئلة إلى المسار `/decisions` في نقطة النهاية، وتدعم [مرفقات الصور](#classifying-images). ولأن الحزمة لا تعرف النماذج التي تدعمها نقطة النهاية لديك، اضبط نموذج تصنيف افتراضيًا أو مرّر نموذجًا إلى التابع `classify`:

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
### المزوّدون عند الطلب

قد تحتاج أحيانًا إلى استخدام بيانات اعتماد مزوّد غير معرّفة في ملف إعدادات تطبيقك، مثل مفاتيح API المخزّنة في قاعدة بياناتك لكل مستأجر (tenant) في تطبيق متعدد المستأجرين. يمكنك استخدام التابع `Ai::build` لإنشاء مزوّد من مصفوفة إعدادات. ينبغي أن تكون بنية المصفوفة مطابقة لبنية مدخل المزوّد في ملف إعدادات تطبيقك `config/ai.php`:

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

يمكن استخدام المزوّدين عند الطلب في أي موضع يقبل مزوّدًا، بما في ذلك قوائم [التبديل عند الفشل](#failover) وعند توليد الصور والصوت والتفريغ الصوتي وعمليات التضمين. ولتحديد نموذج لمزوّد عند الطلب، أضف مصفوفة `models` إلى إعداداته:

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

وعندما ينبغي أن يستخدم وكيل ما مزوّدًا عند الطلب دائمًا، يمكنك إرجاع المزوّد من التابع `provider` في الوكيل. ولأن المزوّد يُعاد بناؤه عند استخدام الوكيل، فإن هذا الأسلوب يناسب أيضًا الوكلاء [الموضوعين في قائمة الانتظار](#queueing):

```php
use Laravel\Ai\Ai;
use Laravel\Ai\Providers\Provider;

public function provider(): Provider
{
    return Ai::build($this->user->aiConfiguration());
}
```

> [!NOTE]
> يجب أن تمرّر المزوّدين عند الطلب داخل مصفوفة، كما في الأمثلة أعلاه. وإذا أعطيت مزوّدًا عند الطلب اسمًا `name` في مصفوفة إعداداته، فلا يجوز أن يطابق الاسم مزوّدًا مدمجًا أو مزوّدًا معرّفًا في ملف الإعدادات `config/ai.php`.

<a name="provider-support"></a>
### دعم المزوّدين

تدعم AI SDK مجموعة متنوعة من المزوّدين عبر ميزاتها. يلخّص الجدول التالي المزوّدين المتاحين لكل ميزة:

<div class="overflow-auto">

| الميزة | المزوّدون |
|---|---|
| النص | OpenAI, OpenAI Compatible, Anthropic, Gemini, Azure, Bedrock, Groq, xAI, DeepSeek, Mistral, Ollama, OpenRouter, Cohere, Laravel Cloud |
| الصور | OpenAI, Gemini, xAI, Azure, Bedrock, OpenRouter |
| تحويل النص إلى كلام (TTS) | OpenAI, ElevenLabs, Gemini, Mistral, OpenRouter |
| تحويل الكلام إلى نص (STT) | OpenAI, OpenAI Compatible, ElevenLabs, Groq, Mistral, Gemini, OpenRouter |
| التضمين | OpenAI, OpenAI Compatible, Gemini, Azure, Bedrock, Cohere, Mistral, Jina, VoyageAI, Ollama, OpenRouter, Laravel Cloud |
| إعادة الترتيب | Cohere, Jina, VoyageAI, Bedrock, OpenRouter |
| التصنيف | OpenAI, OpenAI Compatible, Gemini, TypeSafe, OpenRouter, Laravel Cloud |
| الملفات | OpenAI, Anthropic, Gemini, Azure, OpenRouter |

</div>

يمكن استخدام التعداد (enum) `Laravel\Ai\Enums\Lab` للإشارة إلى المزوّدين في شيفرتك بدلًا من السلاسل النصية العادية:

```php
use Laravel\Ai\Enums\Lab;

Lab::Anthropic;
Lab::OpenAI;
Lab::OpenAICompatible;
Lab::Gemini;
// ...
```

<a name="agents"></a>
## الوكلاء

الوكلاء (agents) هم اللبنة الأساسية للتعامل مع مزوّدي الذكاء الاصطناعي في Laravel AI SDK. كل وكيل هو صنف PHP مخصّص يجمع التعليمات وسياق المحادثة والأدوات ومخطط المخرجات اللازمة للتعامل مع نموذج لغوي كبير. فكّر في الوكيل على أنه مساعد متخصص، مثل مدرّب مبيعات أو محلّل مستندات أو روبوت دعم، تضبطه مرة واحدة ثم ترسل إليه الموجّهات النصية (prompts) متى احتجت في أنحاء تطبيقك.

يمكنك إنشاء وكيل بأمر Artisan المسمّى `make:agent`:

```shell
php artisan make:agent SalesCoach

php artisan make:agent SalesCoach --structured
```

داخل صنف الوكيل المولَّد، يمكنك تعريف موجّه النظام (system prompt) / التعليمات، وسياق الرسائل، والأدوات المتاحة، ومخطط المخرجات (إن لزم):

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
### إرسال الموجّهات النصية إلى الوكيل

لإرسال موجّه نصي إلى وكيل، أنشئ أولًا نسخة منه باستخدام التابع `make` أو بالإنشاء المعتاد، ثم استدعِ `prompt`:

```php
$response = (new SalesCoach)
    ->prompt('Analyze this sales transcript...');

return (string) $response;
```

يستخرج التابع `make` وكيلك من الحاوية (resolve)، ما يتيح الحقن التلقائي للتبعيات. ويمكنك أيضًا تمرير وسائط إلى الدالة البانية (constructor) للوكيل:

```php
$agent = SalesCoach::make(user: $user);
```

وبتمرير وسائط إضافية إلى التابع `prompt` يمكنك تجاوز (override) المزوّد أو النموذج أو مهلة HTTP الافتراضية عند إرسال الموجّه:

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

تتيح كل استجابة يُرجعها وكيل يولّد النصوص الوصول إلى استجابة HTTP الخام القادمة من استدعاء API الخاص بالمزوّد، عبر الخاصية `raw`. يمنحك هذا الوصول إلى معلومات خاصة بالمزوّد ليست جزءًا من الاستجابة العامة في AI SDK، مثل ترويسات حدّ المعدل (rate-limit) ومعرّفات الطلبات أو حقول الحمولة (payload) الدقيقة الأخرى:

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

وتتيح استجابات الصور والتفريغ الصوتي والتضمين وإعادة الترتيب والتصنيف والملفات الخاصية `raw` نفسها. فمثلًا، يمكنك قراءة التكلفة التي يُبلغ عنها OpenRouter لطلب ما:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for(['Hello world'])->generate(provider: 'openrouter');

$response->raw?->json('usage.cost');
```

> **ملاحظة:** تكون الخاصية `raw` مساوية لـ`null` عند بثّ الاستجابة تدفّقيًا، وعند استخدام مزوّد Bedrock (الذي ينفّذ استدعاءات API عبر AWS SDK بدلًا من عميل HTTP)، وفي عمليات التضمين التي قُدّمت بالكامل من [ذاكرة التخزين المؤقت](#caching-embeddings)، وفي الاستجابات المسلسَلة (serialized)، وفي الاستجابات الوهمية (faked) ما لم تُمرَّر استجابة خام صراحةً عبر `withRawResponse`.

<a name="conversation-context"></a>
### سياق المحادثة

إذا كان وكيلك ينفّذ الواجهة `Conversational`، فيمكنك استخدام التابع `messages` لإرجاع سياق المحادثة السابقة، إن وُجد:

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

وإذا كان وكيلك لا ينفّذ الواجهة `Conversational`، فيمكنك استخدام التابع `withMessages` لتزويده بسجل المحادثة لتشغيل واحد، مثل سجل ترسله واجهة تطبيقك الأمامية:

```php
use Laravel\Ai\Messages\Message;

$response = (new SalesCoach)
    ->withMessages([
        new Message('user', 'Analyze this sales transcript...'),
        new Message('assistant', 'The rep never asked for the close.'),
    ])
    ->prompt('What should they say next time?');
```

الوكلاء الذين ينفّذون الواجهة `Conversational` يحمّلون سجلهم بأنفسهم، لذا فإن الجمع بين الأسلوبين سيؤدي إلى رمي استثناء `LogicException`.

<a name="remembering-conversations"></a>
#### تذكّر المحادثات

> **تحذير:** قبل استخدام السمة (trait) `RemembersConversations`، يجب أن تنشر تهجيرات AI SDK وتشغّلها باستخدام أمر Artisan المسمّى `vendor:publish`. ستنشئ هذه التهجيرات جداول قاعدة البيانات اللازمة لتخزين المحادثات.

إذا أردت أن يخزّن Laravel سجل المحادثة لوكيلك ويسترجعه تلقائيًا، فيمكنك استخدام السمة (trait) `RemembersConversations`. توفّر هذه السمة (trait) طريقة بسيطة لحفظ رسائل المحادثة في قاعدة البيانات دون تنفيذ الواجهة `Conversational` يدويًا:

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

عند استخدام السمة (trait) `RemembersConversations`، لا تعرّف التابع `messages` يدويًا في صنف الوكيل. فإذا وُجد التابع `messages` فستكون له الأولوية على تنفيذ السمة (trait)، ولن يُحمَّل سجل المحادثة من قاعدة البيانات.

لبدء محادثة جديدة لمستخدم، استدعِ التابع `forUser` قبل إرسال الموجّه:

```php
$response = (new SalesCoach)->forUser($user)->prompt('Hello!');

$conversationId = $response->conversationId;
```

يُرجَع معرّف المحادثة مع الاستجابة ويمكن تخزينه للرجوع إليه لاحقًا. وإذا أردت استرجاع جميع محادثات المستخدم باستخدام Eloquent، فيمكنك إضافة السمة (trait) `HasConversations` إلى نموذج المستخدم:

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

بعد إضافة السمة (trait) إلى نموذجك، يمكنك استرجاع محادثات المستخدم والاستعلام عنها عبر العلاقة `conversations`:

```php
$conversations = $user->conversations()
    ->latest('updated_at')
    ->paginate(20);
```

ولمتابعة محادثة قائمة، استخدم التابع `continue`:

```php
$response = (new SalesCoach)
    ->continue($conversationId, as: $user)
    ->prompt('Tell me more about that.');
```

ويمكن استخدام التابع `continueOrStart` لمتابعة المحادثة المحدّدة، أو بدء محادثة جديدة إذا كان المعرّف المعطى `null`:

```php
$response = (new SalesCoach)
    ->continueOrStart($conversationId, as: $user)
    ->prompt('Hello!');
```

عند استخدام السمة (trait) `RemembersConversations`، تُحمَّل الرسائل السابقة تلقائيًا وتُضمَّن في سياق المحادثة عند إرسال الموجّه. وتُخزَّن الرسائل الجديدة (من المستخدم ومن المساعد) تلقائيًا بعد كل تفاعل. كما تحتوي كل استجابة على معرّفات المحادثة والرسائل التي خُزّنت:

```php
$response->conversationId;
$response->userMessageId;
$response->assistantMessageId;
```

افتراضيًا، تولّد AI SDK عنوانًا لكل محادثة جديدة عبر طلب ذكاء اصطناعي إضافي. وإذا أردت تعطيل العناوين التي يولّدها الذكاء الاصطناعي، فيمكنك ضبط خيار الإعدادات `ai.conversations.generate_title` على `false` في ملف إعدادات تطبيقك `config/ai.php`:

```php
'conversations' => [
    'generate_title' => false,
],
```

وعند تعطيل العناوين المولّدة بالذكاء الاصطناعي، تُستخدم بدلًا منها نسخة مقتطعة من الموجّه الأول عنوانًا للمحادثة.

<a name="conversation-participants"></a>
#### المشاركون في المحادثة

مع أن المستخدمين هم أكثر المشاركين في المحادثات شيوعًا، يمكن أن تنتمي المحادثات إلى أي نموذج Eloquent. استخدم التابع `forParticipant` لبدء محادثة لنوع آخر من النماذج:

```php
$response = (new SalesCoach)
    ->forParticipant($team)
    ->prompt('Review our latest sales results.');
```

يُخزَّن صنف الربط متعدد الأشكال (morph class) للمشارك ومفتاحه الأساسي مع المحادثة. لذلك فإن النماذج المختلفة الأنواع التي لها المفتاح الأساسي نفسه، مثل `User` بالمعرّف `1` و`Team` بالمعرّف `1`، لها سجلات محادثة منفصلة. والتابع `forUser` اسم مستعار لـ`forParticipant`.

ويمكنك متابعة آخر محادثة للمشارك مع الوكيل باستخدام التابع `continueLastConversation`. تنحصر المحادثات في نطاق الوكيل، فلا تُتابَع إلا المحادثات التي شارك فيها هذا الوكيل:

```php
$response = (new SalesCoach)
    ->continueLastConversation($team)
    ->prompt('Tell me more about that.');
```

وعند متابعة محادثة محدّدة، مرّر المشارك إلى التابع `continue`:

```php
$response = (new SalesCoach)
    ->continue($conversationId, as: $team)
    ->prompt('Tell me more about that.');
```

يمكن إضافة السمة (trait) `HasConversations` إلى أي نموذج Eloquent يشارك في المحادثات. والعلاقة `conversations` الناتجة هي علاقة متعددة الأشكال (polymorphic) محصورة بنوع ذلك النموذج ومفتاحه الأساسي. ويمكنك أيضًا الوصول إلى المشارك الذي يملك المحادثة عبر العلاقة العكسية:

```php
$conversations = $team->conversations;

$participant = $conversation->participant;
```

إذا كان تطبيقك يستخدم عدة أنواع من نماذج المشاركين، ففكّر في تعريف [خريطة الأنواع متعددة الأشكال (morph map) في Eloquent](/docs/{{version}}/eloquent-relationships#custom-polymorphic-types) حتى لا ترتبط أنواع المشاركين المخزّنة بأسماء أصناف نماذجك.

> [!WARNING]
> لا يتحقق التابعان `continue` و`continueOrStart` من أن المشارك المعطى يملك المحادثة. ينبغي أن يتحقق تطبيقك من تفويض الوصول (authorize) إلى المحادثة قبل متابعتها.

<a name="inspecting-stored-conversations"></a>
#### فحص المحادثات المخزّنة

عند عرض محادثة لمستخدميك، كثيرًا ما تحتاج إلى تفاصيل مثل معرّفات الرسائل والطوابع الزمنية واستدعاءات الأدوات. يمكنك استخراج مخزن المحادثات من حاوية الخدمات (service container) لقراءة الرسائل المخزّنة دون الاستعلام مباشرة عن جداول AI SDK:

```php
use Laravel\Ai\Contracts\ConversationStore;

$store = app(ConversationStore::class);
```

تُقسَّم الرسائل إلى صفحات بدءًا من الأحدث باستخدام مؤشر (cursor)، وتُرجَع على شكل نسخ من `StoredMessage`، تحتوي على معرّف كل رسالة وطوابعها الزمنية وبيانات استخدامها وبياناتها الوصفية ومرفقاتها:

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

يُخزَّن كل دور (turn)، وهو يتألف من موجّه المستخدم ورد المساعد، على شكل قائمة خطوات. والخطوة هي طلب واحد إلى المزوّد، لذا فإن الدور الذي يستدعي فيه النموذج أدوات سيحتوي على عدة خطوات. وتُسجَّل نتيجة كل أداة على استدعاء الأداة الذي أنتجها. وتُسطّح التوابع `toolCalls` و`providerToolCalls` و`toolResults` هذه الخطوات بالترتيب، فلا تحتاج إلى المرور عليها بنفسك:

```php
$message->steps;

$message->toolCalls();
$message->providerToolCalls();
$message->toolResults();
```

يحتوي استدعاء الأداة على `result` بعد تنفيذه. أما استدعاءات الأدوات التي تحتوي على `approval_reason` ولا تحتوي على `result` فما زالت تنتظر [موافقة على الأداة](#human-tool-approval).

تحتوي الخاصية `status` على نسخة من `Laravel\Ai\Enums\MessageStatus`. يُخزَّن الدور الذي فشل في منتصفه بالحالة `Failed` مع الخطوات التي أنجزها قبل الفشل، فتبقى استدعاءات الأدوات التي نُفّذت قبل الفشل في السجل. وعند متابعة المحادثة، يُرسَل إلى النموذج أي استدعاء أداة بلا نتيجة مسجّلة موسومًا بأنه مقاطَع، لأن Laravel لا يستطيع تحديد ما إذا كان قد نُفّذ.

وقبل متابعة محادثة عبر معرّف تقدّمه واجهة تطبيقك الأمامية، يجب أن تتحقق من أن المحادثة خُزّنت للمشارك المعطى:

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

تُعرَّف هذه التوابع في العقود (contracts) `PaginatesConversations` و`VerifiesConversationOwnership` و`ResolvesPendingApprovals`. ينفّذ مخزن قاعدة البيانات المضمّن العقود الثلاثة جميعها، بينما يمكن لمخزن مخصّص أن ينفّذ العقود التي يحتاج إليها فقط.

<a name="structured-output"></a>
### المخرجات المنظّمة

إذا أردت أن يُرجع وكيلك مخرجات منظّمة، فنفّذ الواجهة `HasStructuredOutput`، التي تتطلب أن يعرّف وكيلك التابع `schema`:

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

عند إرسال موجّه إلى وكيل يُرجع مخرجات منظّمة، يمكنك الوصول إلى `StructuredAgentResponse` المُرجَعة كما لو كانت مصفوفة:

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...');

return $response['score'];
```

<a name="structured-output-nested-objects"></a>
#### الكائنات المتداخلة

لتعريف مخرجات منظّمة متداخلة، استخدم التابع `object` مع دالة مغلقة (closure):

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

إذا كان ينبغي أن يُرجع وكيلك قائمة من العناصر المنظّمة، فاجمع بين التابعين `array` و`object`:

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

وإذا كان من الممكن أن تطابق القيمة واحدًا من عدة مخططات، فاستخدم التابع `anyOf`:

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

عند إرسال الموجّه، يمكنك أيضًا تمرير مرفقات معه ليتمكن النموذج من فحص الصور والمستندات:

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

وبالمثل، يمكن استخدام الصنف `Laravel\Ai\Files\Image` لإرفاق الصور بالموجّه:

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
### البثّ التدفّقي

يمكنك بثّ استجابة الوكيل تدفّقيًا باستدعاء التابع `stream`. ويمكن إرجاع `StreamableAgentResponse` المُرجَعة من مسار لإرسال استجابة بثّ (SSE) إلى العميل تلقائيًا:

```php
use App\Ai\Agents\SalesCoach;

Route::get('/coach', function () {
    return (new SalesCoach)->stream('Analyze this sales transcript...');
});
```

ويمكن استخدام التابع `then` لتمرير دالة مغلقة تُستدعى عند اكتمال بثّ الاستجابة كاملة إلى العميل:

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

وبدلًا من ذلك، يمكنك المرور على الأحداث المبثوثة يدويًا:

```php
$stream = (new SalesCoach)->stream('Analyze this sales transcript...');

foreach ($stream as $event) {
    // ...
}
```

تحتوي الاستجابة أيضًا على استدلال النموذج (reasoning) وعلى أي مصادر استشهد بها. ويُخزَّن الاثنان مع رسالة المساعد عند استخدام السمة (trait) `RemembersConversations`:

```php
use Laravel\Ai\Responses\StreamedAgentResponse;

(new SalesCoach)
    ->stream('Analyze this sales transcript...')
    ->then(function (StreamedAgentResponse $response) {
        $response->reasoning; // '' unless the model returned reasoning text...
        $response->meta->citations;
    });
```

والاستدلال متاح أيضًا في الاستجابات التي يُرجعها التابع `prompt`.

<a name="streaming-using-the-vercel-ai-sdk-protocol"></a>
<a name="stream-protocols"></a>
#### بروتوكولات البثّ

افتراضيًا، تستخدم الاستجابات المبثوثة صيغة الأحداث الخاصة بـAI SDK. لكن يمكنك استخدام بروتوكول بثّ خاص بالواجهة الأمامية بدلًا منها، ما يتيح لك ربط وكيلك بواجهة محادثة موجودة بدلًا من بناء واجهة خاصة بك.

يمكنك بثّ الأحداث باستخدام [بروتوكول البثّ في Vercel AI SDK](https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol) باستدعاء التابع `usingVercelDataProtocol` على الاستجابة القابلة للبثّ:

```php
use App\Ai\Agents\SalesCoach;

Route::get('/coach', function () {
    return (new SalesCoach)
        ->stream('Analyze this sales transcript...')
        ->usingVercelDataProtocol();
});
```

ويمكنك تمرير معرّف رسالة إذا كانت واجهة تطبيقك الأمامية تعيّن معرّفاتها الخاصة:

```php
->usingVercelDataProtocol($request->string('messageId'));
```

وبدلًا من ذلك، يمكن استخدام التابع `usingAgentUserInteractionProtocol` للبثّ وفق [بروتوكول Agent User Interaction (AG-UI)](https://docs.ag-ui.com):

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

ولاستخدام بروتوكول لا تنفّذه AI SDK، يمكنك تمرير تنفيذك الخاص للواجهة `Laravel\Ai\Streaming\Protocols\StreamProtocol` إلى التابع `usingProtocol`:

```php
use App\Ai\Protocols\CustomProtocol;

return (new SalesCoach)
    ->stream('Analyze this sales transcript...')
    ->usingProtocol(new CustomProtocol);
```

<a name="chat-requests"></a>
<a name="frontend-integration"></a>
#### التكامل مع الواجهة الأمامية

لإضافة واجهة محادثة إلى صفحات تطبيقك، استخدم [محادثة الويب في Laravel Converse](/docs/{{version}}/converse#web-chat).

وإذا كنت تبني واجهتك الخاصة بمكتبة مثل `useChat` من Vercel أو CopilotKit، فكل ما يحتاج إليه تطبيقك هو معالجة الطلبات التي ترسلها. يحتوي كل طلب على سجل المحادثة وأحدث رسالة من المستخدم وأي ردود على طلبات الموافقة على الأدوات.

يحوّل التابعان `Vercel::chat` و`AgentUserInteraction::chat` هذا الطلب إلى كائن يمكن تمريره مباشرةً إلى التابع `stream` في الوكيل:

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

إذا كان الطلب يحتوي على [قرارات الموافقة](#human-tool-approval)، فسيستأنف الوكيل عمله بناءً على تلك القرارات. وإلا تُرسَل إلى الوكيل أحدث رسالة من المستخدم في الطلب مع مرفقاتها. ويُرجع التابع `protocol` البروتوكول الذي يستخدمه العميل.

> [!NOTE]
> الوكلاء الذين ينفّذون الواجهة `Conversational` يحمّلون سجلهم بأنفسهم، لذا يمكن حذف التابع `withMessages`.

ويوفّر التابع `AgentUserInteraction::chat` واجهة API نفسها لعملاء AG-UI، إضافةً إلى معرّفي سلسلة المحادثة (thread) والتشغيل (run) في الطلب:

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

ويجري التابع `AgentUserInteraction::toClientState` التحويل نفسه لعملاء AG-UI، ويُرجع إضافةً إلى ذلك أي مقاطعات موافقة معلّقة:

```php
return AgentUserInteraction::toClientState($messages);
```

<a name="broadcasting"></a>
### البثّ عبر القنوات

يمكنك بثّ أحداث البثّ التدفّقي عبر القنوات (broadcasting) بعدة طرق. أولًا، يمكنك ببساطة استدعاء التابع `broadcast` أو `broadcastNow` على حدث مبثوث تدفّقيًا:

```php
use App\Ai\Agents\SalesCoach;
use Illuminate\Broadcasting\Channel;

$stream = (new SalesCoach)->stream('Analyze this sales transcript...');

foreach ($stream as $event) {
    $event->broadcast(new Channel('channel-name'));
}
```

أو يمكنك استدعاء التابع `broadcastOnQueue` في الوكيل لوضع عملية الوكيل في قائمة الانتظار وبثّ الأحداث المبثوثة فور توفرها:

```php
(new SalesCoach)->broadcastOnQueue(
    'Analyze this sales transcript...',
    new Channel('channel-name'),
);
```

يُبَثّ كل حدث باسم نوعه، مثل `stream_start` و`text_delta` و`tool_call` و`tool_result` و`stream_end`. أما الأخطاء التي يُرجعها المزوّد فتُبَثّ دائمًا باسم `error`، ويتوفر رمز الخطأ الخاص بالمزوّد في المفتاح `type` ضمن الحمولة. وعند فشل بثّ موضوع في قائمة الانتظار، يُبَثّ الحدث `stream_failed` لتتوقف واجهتك الأمامية عن انتظار الاستجابة. ولأن هذه [أسماء بثّ مخصّصة](/docs/{{version}}/broadcasting#broadcast-name)، يجب أن تسبقها بنقطة `.` عند [الاستماع إليها باستخدام Laravel Echo](/docs/{{version}}/broadcasting#listening-for-events):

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

تحدّ بعض منصات البثّ حجم رسائل WebSocket بنحو 10KB. وقد تتجاوز أحداث البثّ الثقيلة بالبيانات، مثل نتائج الأدوات الكبيرة، هذا الحد فيفشل البثّ. يمكنك استبعاد أنواع أحداث محدّدة من البثّ باستخدام سمة PHP (attribute) `WithoutBroadcasting`:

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

لا تُبَثّ الأحداث المستبعدة أبدًا، لكنها تُحفَظ مع ذلك في الجدول `agent_conversation_messages`، فتستطيع واجهتك الأمامية تحميل بيانات الأداة كاملة بعد اكتمال البثّ. ويعمل هذا مع البثّ الموضوع في قائمة الانتظار (`broadcastOnQueue`) والبثّ المتزامن (`broadcast` / `broadcastNow`) على حد سواء.

<a name="queueing"></a>
### استخدام قائمة الانتظار

باستخدام التابع `queue` في الوكيل، يمكنك إرسال موجّه إلى الوكيل مع السماح له بمعالجة الاستجابة في الخلفية، فيبقى تطبيقك سريعًا ومتجاوبًا. ويمكن استخدام التابعين `then` و`catch` لتسجيل دالتين مغلقتين تُستدعيان عند توفر الاستجابة أو عند حدوث استثناء:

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

يمكن استخدام الأدوات (tools) لمنح الوكلاء وظائف إضافية يستعينون بها أثناء الرد على الموجّهات. ويمكن إنشاء الأدوات بأمر Artisan المسمّى `make:tool`:

```shell
php artisan make:tool RandomNumberGenerator
```

ستوضع الأداة المولَّدة في المجلد `app/Ai/Tools` في تطبيقك. تحتوي كل أداة على التابع `handle` الذي يستدعيه الوكيل عندما يحتاج إلى استخدام الأداة:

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

بعد تعريف أداتك، يمكنك إرجاعها من التابع `tools` في أي وكيل من وكلائك:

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

يمكن استخدام التابع `withTools` لاستبدال الأدوات التي تعلنها نسخة وكيل معيّنة. يفيد هذا في مجموعات الأدوات الخاصة بكل مستأجر أو المرتبطة بأعلام الميزات (feature flags):

```php
$response = (new SupportAgent)
    ->withTools([new LookupOrder])
    ->prompt('Where is order 12345?');
```

ويمكنك أيضًا تمرير دالة مغلقة تتلقى الأدوات التي أعلنها الوكيل، ما يتيح لك الإضافة إليها أو تصفيتها:

```php
$response = (new SupportAgent)
    ->withTools(fn (array $tools) => [...$tools, new LookupOrder])
    ->prompt('Where is order 12345?');
```

<a name="validating-tool-arguments"></a>
#### التحقق من صحة وسائط الأدوات

مع أن مخطط الأداة يقيّد الوسائط التي يمكن للنموذج تقديمها، يمكنك التحقق من صحة الوسائط الواردة باستخدام التابع `validate` في الطلب:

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

عند فشل التحقق من الصحة، تُرجَع رسائله إلى النموذج بوصفها نتيجة الأداة، ما يتيح له تصحيح الوسائط واستدعاء الأداة من جديد.

<a name="repairing-tool-calls"></a>
#### إصلاح استدعاءات الأدوات

استخدم سمة PHP `RepairToolCalls` ليتمكن الوكيل من التعافي عندما يستدعي النموذج أداة محلية غير معروفة. يعيد Laravel الاستدعاء الفاشل إلى النموذج مع أسماء الأدوات المحلية المتاحة، ليصحّح الاستدعاء:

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

عندما ترمي أداة استثناءً، يستمر تشغيل الوكيل. يُبلَّغ معالج الاستثناءات في تطبيقك بالاستثناء، ويُطلَق [الحدث](#events) `ToolFailed`، ويتلقى النموذج الإخفاق بوصفه نتيجة الأداة، فيستطيع أن يشرح ما حدث أو يجرّب نهجًا آخر. فمثلًا، إذا رمت أداة استثناءً برسالة «Order 1234 can no longer be refunded.»، فإن النموذج يتلقى:

```text
The tool call failed: Order 1234 can no longer be refunded.
```

تتوفر النتيجة الفاشلة عبر `toolResults` في الاستجابة، وتُصدرها الاستجابات المبثوثة تدفّقيًا في صورة حدث `tool_result` فاشل. ويُعامَل [الوكلاء الفرعيون](#sub-agents) المستخدمون كأدوات بالطريقة نفسها عندما يرمون استثناءً.

<a name="similarity-search"></a>
#### البحث بالتشابه

تتيح الأداة `SimilaritySearch` للوكلاء البحث عن مستندات مشابهة لاستعلام معيّن باستخدام متجهات التضمين المخزّنة في قاعدة بياناتك. يفيد هذا في التوليد المعزَّز بالاسترجاع (RAG) عندما تريد منح الوكلاء إمكانية البحث في بيانات تطبيقك.

أبسط طريقة لإنشاء أداة بحث بالتشابه هي استخدام التابع `usingModel` مع نموذج Eloquent يحتوي على متجهات تضمين:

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

الوسيط الأول هو صنف نموذج Eloquent، والوسيط الثاني هو العمود الذي يحتوي على متجهات التضمين.

ويمكنك أيضًا تحديد حد أدنى للتشابه بين `0.0` و`1.0`، ودالة مغلقة لتخصيص الاستعلام:

```php
SimilaritySearch::usingModel(
    model: Document::class,
    column: 'embedding',
    minSimilarity: 0.7,
    limit: 10,
    query: fn ($query) => $query->where('published', true),
),
```

ولمزيد من التحكم، يمكنك إنشاء أداة بحث بالتشابه بدالة مغلقة مخصّصة تُرجع نتائج البحث:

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

ويمكنك تخصيص وصف الأداة باستخدام التابع `withDescription`:

```php
SimilaritySearch::usingModel(Document::class, 'embedding')
    ->withDescription('Search the knowledge base for relevant articles.'),
```

<a name="deferred-tool-loading"></a>
### تأجيل تحميل الأدوات

افتراضيًا، تُرسَل كل أداة يعرضها الوكيل إلى المزوّد مع كل طلب. وعندما يوفّر الوكيل عددًا كبيرًا من الأدوات، يستهلك ذلك رموزًا (tokens) وقد يقلّل دقة اختيار النموذج للأدوات. وباستخدام أداة المزوّد `ToolSearch` مع OpenAI أو Azure أو Anthropic، يمكنك تأجيل تعريفات الأدوات بحيث لا يحمّلها المزوّد إلا عند الحاجة إليها:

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

لا تتطلب الأدوات المغلَّفة أي تعديل. سيبحث عنها المزوّد ويحمّلها عندما تكون ذات صلة بالموجّه، وبعدها يستطيع الوكيل استدعاءها كأي أداة أخرى.

عند استخدام Anthropic، يمكن استخدام الوسيط `strategy` لتحديد كيفية بحث المزوّد عن الأدوات المؤجَّلة. الاستراتيجيتان المدعومتان هما `regex` (الافتراضية) و`bm25`:

```php
new ToolSearch(tools: [new SearchInvoices], strategy: 'bm25'),
```

وعند استخدام Anthropic، يمكن تمرير خيارات إضافية خاصة بالمزوّد إلى أداة البحث باستخدام التابع `withProviderOptions`:

```php
(new ToolSearch(tools: [new SearchInvoices]))
    ->withProviderOptions(['cache_control' => ['type' => 'ephemeral']]),
```

> [!WARNING]
> سيرمي المزوّدون الذين لا يدعمون البحث عن الأدوات استثناءً بدلًا من تجاهل الأدوات المؤجَّلة بصمت. وإضافةً إلى ذلك، يشترط Anthropic تمرير أداة واحدة على الأقل خارج غلاف `ToolSearch`.

<a name="file-storage-tools"></a>
### أدوات تخزين الملفات

يتيح لك مصنع الأدوات `FileStorage` منح الوكلاء إمكانية الوصول إلى [قرص نظام ملفات (filesystem disk)](/docs/{{version}}/filesystem) في Laravel. يُرجع التابع `all` أدوات تتيح للوكيل سرد الملفات في القرص المعطى وقراءتها وفحصها وتوليد روابط URL لها وكتابتها وحذفها ونسخها ونقلها:

```php
use Laravel\Ai\Tools\FileStorage;

public function tools(): iterable
{
    return FileStorage::all('local');
}
```

وإذا كان ينبغي أن يقتصر الوكيل على فحص الملفات، فاستخدم التابع `readOnly`:

```php
return FileStorage::readOnly('local');
```

تُرجع هذه التوابع `Illuminate\Support\Collection`، ما يتيح لك مواصلة تصفية الأدوات المقدَّمة إلى الوكيل:

```php
use Laravel\Ai\Tools\Filesystem\DeleteFile;

return FileStorage::all('s3')
    ->reject(fn ($tool) => $tool instanceof DeleteFile);
```

<a name="mcp-tools"></a>
### أدوات MCP

إذا كان تطبيقك يستخدم [Laravel MCP](/docs/{{version}}/mcp)، فيمكنك منح وكلائك أدوات تعرضها خوادم [Model Context Protocol](https://modelcontextprotocol.io). وباستخدام [عميل Laravel MCP](/docs/{{version}}/mcp#client) يمكنك الاتصال بخادم MCP بعيد أو محلي وتمرير أدواته مباشرةً إلى وكيلك.

> [!NOTE]
> تتطلب أدوات MCP تثبيت حزمة [Laravel MCP](/docs/{{version}}/mcp) في تطبيقك.

ولأن التابع `tools` في عميل MCP يُرجع مجموعة (collection)، فوزّع عناصرها داخل مصفوفة `tools` في وكيلك باستخدام معامل العملية (operator) `...`:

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

تغلّف AI SDK كل أداة MCP تلقائيًا ليتمكن الوكيل من استدعائها كأي أداة أخرى. ويمكنك أيضًا استخدام [عميل MCP مسمّى](/docs/{{version}}/mcp#named-clients):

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

لمزيد من المعلومات عن إنشاء عملاء MCP ومصادقتهم، بما في ذلك الرموز الحاملة وOAuth، راجع [توثيق عميل MCP](/docs/{{version}}/mcp#client).

<a name="skills"></a>
### المهارات

[Agent Skills](https://agentskills.io) (مهارات الوكلاء) هي مجلدات تحتوي على تعليمات وملفات داعمة تعلّم الوكيل كيفية تنفيذ مهمة محدّدة. ولأن المهارات تتبع معيارًا مفتوحًا، يمكن مشاركة المهارة نفسها بين وكلاء تطبيقك ووكلاء البرمجة الذين تستخدمهم لبناء تطبيقك.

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

ولمنح وكيل إمكانية الوصول إلى مهاراتك، نفّذ الواجهة `HasSkills` وأرجع مصادر مهاراتك من التابع `skills`:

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

يمكن أن تكون المصادر مجلدات، أو نسخًا من `Skill`، أو دوالَّ مغلقة تُرجع مهارات، ولا تُستدعى هذه الدوال إلا عندما يحتاج الوكيل إليها. وعندما تحمل مهارتان الاسم نفسه، تكون الأسبقية للمصدر المذكور أولًا.

يتلقى الوكيل أداة `LoadSkill` تسرد اسم كل مهارة ووصفها، ولا تحمّل التعليمات الكاملة للمهارة وملفاتها النصية المضمّنة إلا عندما يتطلب الموجّه ذلك. ولا تُرجَع الملفات الثنائية ولا الملفات التي يزيد حجمها على 256 KB.

<a name="provider-tools"></a>
### أدوات المزوّد

أدوات المزوّد (provider tools) هي أدوات خاصة ينفّذها مزوّدو الذكاء الاصطناعي بصورة أصلية، وتوفّر إمكانات مثل البحث في الويب وجلب روابط URL والبحث في الملفات. وعلى خلاف الأدوات العادية، ينفّذ المزوّد نفسه أدوات المزوّد بدلًا من تطبيقك.

ويمكن إرجاع أدوات المزوّد من التابع `tools` في وكيلك.

<a name="web-search"></a>
#### البحث في الويب

تتيح أداة المزوّد `WebSearch` للوكلاء البحث في الويب عن معلومات آنية. يفيد هذا في الإجابة عن أسئلة تتعلق بالأحداث الجارية أو البيانات الحديثة أو موضوعات ربما تغيّرت منذ تاريخ انتهاء بيانات تدريب النموذج.

**المزوّدون المدعومون:** Anthropic وOpenAI وAzure وGemini وxAI وGroq وOpenRouter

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

ولتحسين نتائج البحث بحسب موقع المستخدم، استخدم التابع `location`:

```php
(new WebSearch)->location(
    city: 'New York',
    region: 'NY',
    country: 'US'
);
```

> [!NOTE]
> لا يدعم Groq البحث في الويب إلا في نماذج GPT-OSS لديه، ويتجاهل التوابع `max` و`allow` و`location`.

<a name="web-fetch"></a>
#### جلب صفحات الويب

تتيح أداة المزوّد `WebFetch` للوكلاء جلب محتوى صفحات الويب وقراءتها. يفيد هذا عندما تحتاج إلى أن يحلّل الوكيل روابط URL محدّدة أو يستخرج معلومات تفصيلية من صفحات ويب معروفة.

**المزوّدون المدعومون:** Anthropic وGemini وOpenRouter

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

تتيح أداة المزوّد `FileSearch` للوكلاء البحث في [الملفات](#files) المخزّنة في [مخازن المتجهات](#vector-stores). يتيح هذا التوليد المعزَّز بالاسترجاع (RAG) إذ يستطيع الوكيل البحث في مستنداتك المرفوعة عن المعلومات ذات الصلة.

**المزوّدون المدعومون:** OpenAI وAzure وGemini وxAI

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

وإذا كانت لملفاتك [بيانات وصفية](#adding-files-to-stores)، فيمكنك تصفية نتائج البحث بتمرير الوسيط `where`. وللتصفية البسيطة بالمساواة، مرّر مصفوفة:

```php
new FileSearch(stores: ['store_id'], where: [
    'author' => 'Taylor Otwell',
    'year' => 2026,
]);
```

أما للتصفية الأكثر تعقيدًا، فيمكنك تمرير دالة مغلقة تتلقى نسخة من `FileSearchQuery`:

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

تتيح أداة المزوّد `CodeExecution` للوكلاء تشغيل الشيفرة في بيئة معزولة (sandbox) يستضيفها مزوّد الذكاء الاصطناعي. يفيد هذا في إجراء العمليات الحسابية وتحليل البيانات.

**المزوّدون المدعومون:** Anthropic وOpenAI وAzure وGemini وxAI وGroq

```php
use Laravel\Ai\Providers\Tools\CodeExecution;

public function tools(): iterable
{
    return [new CodeExecution];
}
```

عند استخدام OpenAI أو Azure، يمكنك إتاحة [الملفات المخزّنة](#files) للبيئة المعزولة عبر خيارات المزوّد:

```php
(new CodeExecution)->withProviderOptions([
    'container' => ['type' => 'auto', 'file_ids' => ['file_123']],
]);
```

> [!NOTE]
> لا يدعم Groq تنفيذ الشيفرة إلا في نماذج GPT-OSS لديه.

<a name="sub-agents"></a>
### الوكلاء الفرعيون

يمكن أيضًا إرجاع الوكلاء من التابع `tools` في وكيل آخر. وعندما يُرجَع وكيل بوصفه أداة، يستطيع الوكيل الأصلي أن يفوّض مهمة محدّدة إلى الوكيل الفرعي ويستفيد من استجابته أثناء ردّه على الموجّه الأصلي. يفيد هذا عندما يحتاج وكيل عام الغرض إلى الوصول إلى وكلاء متخصصين لهم تعليماتهم وأدواتهم وإعدادات نماذجهم أو تفضيلات مزوّديهم.

فمثلًا، يمكن لوكيل دعم العملاء أن يفوّض أسئلة أهلية ردّ المبالغ إلى وكيل مخصّص لعمليات ردّ المبالغ:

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

ولتخصيص طريقة عرض الوكيل الفرعي للوكيل الأصلي، نفّذ الواجهة `CanActAsTool` في الوكيل الفرعي وعرّف الاسم والوصف اللذين يظهر بهما بوصفه أداة:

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

وإذا كان الوكيل الفرعي لا ينفّذ `CanActAsTool`، فسيستخدم Laravel الاسم الأساسي لصنف الوكيل (class basename) اسمًا للأداة، ووصفًا عامًا يطلب من الوكيل الأصلي تمرير وصف واضح ومكتفٍ بذاته للمهمة. يعمل كل استدعاء لوكيل فرعي بمعزل عن غيره ولا يتلقى سجل محادثة الوكيل الأصلي.

> [!WARNING]
> لا يدعم الوكلاء الفرعيون حاليًا الأدوات التي تتطلب [موافقة بشرية](#human-tool-approval). فإذا كانت إحدى أدوات الوكيل الفرعي تتطلب موافقة، يتوقف الوكيل الفرعي. لكن الوكيل الأصلي يتلقى نتيجة أداة عادية ويواصل تشغيله دون إبلاغ تطبيقك بالموافقة المعلّقة. سجّل الأدوات التي تتطلب موافقة في الوكيل الأعلى مستوى.

عندما يكون الوكيل الأصلي [يبثّ تدفّقيًا](#streaming)، يبثّ وكلاؤه الفرعيون تدفّقيًا أيضًا ما لم ينتجوا [مخرجات منظّمة](#structured-output). وفي حالة الوكلاء الفرعيين الذين يبثّون تدفّقيًا، يُصدر الوكيل الأصلي أحداث `ToolResult` أولية تحتوي على النص الذي أنتجه الوكيل الفرعي حتى تلك اللحظة. وتأتي النتيجة النهائية لاستدعاء الأداة بعد هذه الأحداث، لذا يمكنك تخطي الأحداث الأولية عند المرور على الأحداث يدويًا:

```php
use Laravel\Ai\Streaming\Events\ToolResult;

foreach ($stream as $event) {
    if ($event instanceof ToolResult && $event->preliminary) {
        continue;
    }

    // ...
}
```

تتجاهل قيم الاستجابة مثل `text` و`usage` و`toolResults` الأحداث الأولية. ويصيّر [بروتوكول Vercel](#stream-protocols) هذه الأحداث بوصفها مخرجات أداة مبثوثة أصيلة، فيعرض `useChat` التقدم دون أي شيفرة مخصّصة، بينما يُبلِّغ بروتوكول AG-UI عنها في صورة لقطات نشاط (activity snapshots). ويصبح النص النهائي للوكيل الفرعي نتيجةَ استدعاء الأداة، وهي متاحة عبر `toolResults` في الاستجابة المكتملة. أما `text` و`reasoning` و`citations` و`usage` في الاستجابة المكتملة فلا تتضمن إلا مخرجات الوكيل الأصلي نفسه. ولتتبّع استخدام وكيل فرعي، يمكنك الاستماع إلى [الحدث](#events) `AgentStreamed` ومقارنة `prompt->parentInvocationId` في الحدث بـ`invocationId` في استجابة الوكيل الأصلي.

<a name="middleware"></a>
### البرمجيات الوسيطة

يدعم الوكلاء البرمجيات الوسيطة (middleware)، ما يتيح لك اعتراض كل خطوة توليد وتعديلها قبل إرسالها إلى المزوّد. تُستدعى البرمجية الوسيطة مرة واحدة في كل خطوة، لذا فإن تشغيلًا يستغرق ثلاث خطوات سيستدعيها ثلاث مرات. ويمكن إنشاء البرمجيات الوسيطة بأمر Artisan المسمّى `make:agent-middleware`:

```shell
php artisan make:agent-middleware LogPrompts
```

ستوضع البرمجية الوسيطة المولَّدة في المجلد `app/Ai/Middleware` في تطبيقك. ولإضافة برمجية وسيطة إلى وكيل، نفّذ الواجهة `HasMiddleware` وعرّف التابع `middleware` الذي يُرجع مصفوفة من أصناف البرمجيات الوسيطة:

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

ينبغي أن يعرّف كل صنف برمجية وسيطة التابع `handle` الذي يتلقى `PendingStep` ودالة `Closure` تمرّر الخطوة إلى البرمجية الوسيطة التالية:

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

يُرجع كل من التوابع `withModel` و`withInstructions` و`withMessages` و`withTools` و`onlyTools` و`withoutTools` و`withToolChoice` و`withMaxTokens` و`withProviderOptions` نسخة من الخطوة. فمثلًا، يمكنك إزالة أداة مكلفة بعد أن يستخدمها الوكيل:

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

الرسائل الممرَّرة إلى التابع `withMessages` تغيّر فقط ما يُرسَل في الخطوة الحالية. أما الخطوات اللاحقة والمحادثة المخزّنة فتواصل استخدام السجل الكامل غير الملخَّص.

ويمكنك استخدام التابع `then` لتنفيذ شيفرة بعد أن يجيب النموذج عن الخطوة وقبل تنفيذ استدعاءات أدواته. ويعمل هذا مع الاستجابات المتزامنة (synchronous) والمبثوثة تدفّقيًا على حد سواء:

```php
use Laravel\Ai\Gateway\StepResponse;

public function handle(PendingStep $step, Closure $next)
{
    return $next($step)->then(function (StepResponse $response) {
        Log::info('Agent responded', ['text' => $response->text]);
    });
}
```

يجب أن تُرجع البرمجية الوسيطة نتيجة `$next` أو `StepResponse` أو `StepResult::stop()`. أرجع `StepResponse` للرد على الخطوة دون استدعاء النموذج، كما في حالة تقديم استجابة مخزّنة مؤقتًا. وأرجع `StepResult::stop()` لإنهاء التشغيل. أما أي قيمة إرجاع أخرى فتتسبب في `LogicException`.

<a name="stopping-runs"></a>
#### إيقاف التشغيل

لإنهاء تشغيل الوكيل قبل استدعاء النموذج التالي، استخدم البرمجية الوسيطة `Stop`. فمثلًا، يمكنك إيقاف التشغيل عندما يضغط المستخدم زر «إيقاف» أو عندما يبلغ التشغيل حدّ ميزانية رموز الإدخال. وتحتفظ الاستجابة بالخطوات المكتملة واستخدامها المجمَّع:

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

قبل كل خطوة، يوقف `when` التشغيل إذا كان الشرط صحيحًا، ويوقفه `unless` إذا كان الشرط خاطئًا. ويكون سبب انتهاء التشغيل المبثوث تدفّقيًا الذي أُوقف هو `cancelled`.

ويمكن للبرمجيات الوسيطة المخصّصة أيضًا إنهاء التشغيل بإرجاع `StepResult::stop()` بدلًا من نتيجة `$next`:

```php
use Laravel\Ai\Gateway\StepResult;

public function handle(PendingStep $step, Closure $next)
{
    return $this->cancelled($step) ? StepResult::stop() : $next($step);
}
```

<a name="anonymous-agents"></a>
### الوكلاء المجهولون

قد ترغب أحيانًا في التفاعل سريعًا مع نموذج دون إنشاء صنف وكيل مخصّص. يمكنك إنشاء وكيل مجهول مؤقت باستخدام الدالة `agent`:

```php
use function Laravel\Ai\{agent};

$response = agent(
    instructions: 'You are an expert at software development.',
    messages: [],
    tools: [],
)->prompt('Tell me about Laravel');
```

ويمكن للوكلاء المجهولين أيضًا إنتاج مخرجات منظّمة:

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
### إعدادات الوكيل

يمكنك ضبط خيارات توليد النصوص لوكيل باستخدام سمات PHP. السمات التالية متاحة:

- `MaxSteps`: الحد الأقصى لعدد الخطوات التي يمكن للوكيل تنفيذها عند استخدام الأدوات.
- `MaxTokens`: الحد الأقصى لعدد الرموز التي يمكن للنموذج توليدها.
- `Model`: النموذج الذي ينبغي أن يستخدمه الوكيل.
- `Provider`: مزوّد الذكاء الاصطناعي (أو المزوّدون للتبديل عند الفشل) الذي يُستخدم مع الوكيل.
- `Temperature`: درجة حرارة أخذ العينات المستخدمة في التوليد (من 0.0 إلى 1.0).
- `Timeout`: مهلة HTTP بالثواني لطلبات الوكيل (الافتراضي: 60).
- `TopP`: احتمال أخذ العينات النووية (nucleus sampling) المستخدم في التوليد (من 0.0 إلى 1.0).
- `UseCheapestModel`: استخدام أرخص نموذج نصي لدى المزوّد لخفض التكلفة.
- `UseSmartestModel`: استخدام أقدر نموذج نصي لدى المزوّد للمهام المعقدة.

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

تتيح لك السمتان `UseCheapestModel` و`UseSmartestModel` اختيار النموذج الأقل تكلفة أو الأكثر قدرة تلقائيًا لدى مزوّد معيّن دون تحديد اسم نموذج. يفيد هذا عندما تريد التحسين من حيث التكلفة أو القدرة عبر مزوّدين مختلفين:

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
> قد يتغير النموذج الفعلي الذي تختاره `UseCheapestModel` و`UseSmartestModel` بين إصدارات Laravel AI SDK كلما أطلق المزوّدون نماذج جديدة. وقد يؤدي تبديل النماذج إلى تغيّرات في السلوك ومعاملات مهملة وفروق كبيرة في التكلفة. وإذا كنت تحتاج إلى نموذج وتسعير ثابتين ويمكن التنبؤ بهما، فحدّد النموذج صراحةً باستخدام السمة `Model`.

<a name="provider-options"></a>
### خيارات المزوّد

إذا كان وكيلك يحتاج إلى تمرير خيارات خاصة بالمزوّد (مثل جهد الاستدلال في OpenAI أو إعدادات العقوبات)، فنفّذ العقد `HasProviderOptions` وعرّف التابع `providerOptions`:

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

يتلقى التابع `providerOptions` المزوّد المستخدم حاليًا (تعداد `Lab` أو سلسلة نصية)، ما يتيح لك إرجاع خيارات مختلفة لكل مزوّد. يفيد هذا خصوصًا عند استخدام [التبديل عند الفشل](#failover)، إذ يمكن أن يتلقى كل مزوّد احتياطي إعداداته الخاصة.

ويفعّل مثال Anthropic أعلاه أيضًا [التخزين المؤقت للموجّهات](#prompt-caching) عبر `cache_control`.

وتقبل منشئات [الصور](#images) و[الصوت](#audio) و[التفريغ الصوتي](#transcription) و[التضمين](#embeddings) و[إعادة الترتيب](#reranking) خيارات المزوّد أيضًا:

```php
use Laravel\Ai\Audio;

$audio = Audio::of('I love coding with Laravel.')
    ->withProviderOptions(['speed' => 1.25])
    ->generate();
```

ويمكنك أيضًا تمرير دالة مغلقة بدلًا من المصفوفة، وستتلقى المزوّد المستخدم حاليًا.

<a name="custom-http-headers"></a>
#### ترويسات HTTP مخصّصة

تُرسَل الترويسات المضبوطة لمزوّد في ملف إعدادات تطبيقك `config/ai.php` مع كل طلب يرسله ذلك المزوّد. ولإرسال ترويسات لكل طلب على حدة، مثل البيانات الوصفية التي تستخدمها بوابة ذكاء اصطناعي، يمكنك استخدام التابع `withHeaders`، وهو متاح في منشئات الصور والصوت والتفريغ الصوتي والتضمين وإعادة الترتيب، وكذلك في [رفع الملفات](#files):

```php
use Laravel\Ai\Embeddings;

$embeddings = Embeddings::for($chunks)
    ->withHeaders(['cf-aig-metadata' => json_encode(['team' => $team->id])])
    ->withProviderOptions(['dimensions' => 1024])
    ->generate();
```

ويمكن أيضًا تمرير الترويسات في دالة مغلقة تتلقى المزوّد المستخدم حاليًا. ولا تُضمَّن الترويسات في متن الطلب ولا تؤثر في [مفاتيح التخزين المؤقت للتضمين](#caching-embeddings).

<a name="prompt-caching"></a>
### التخزين المؤقت للموجّهات النصية

يخزّن معظم المزوّدين تلقائيًا بدايات الموجّهات المتكررة تخزينًا مؤقتًا، ويحاسبون على الجزء المخزّن بسعر مخفّض. لا يتطلب OpenAI وGemini وGroq وDeepSeek وxAI أي إعداد، ويمكنك معرفة مقدار التوفير عبر بيانات الاستخدام في الاستجابة:

```php
$response->usage->cacheReadInputTokens;
$response->usage->cacheWriteInputTokens;
```

كلا هذين العددين جزء من إجمالي رموز الإدخال، وهو موضوع يُشرح أكثر في [توثيق الاستخدام](#usage).

أما المزوّدان `anthropic` و`bedrock` فلا يخزّنان مؤقتًا إلا عند الطلب. تضع السمتان `CacheInstructions` و`CacheToolDefinitions` نقطة توقف للتخزين المؤقت (cache breakpoint) في نهاية تعليمات وكيلك وتعريفات أدواته، فتقرأ كل محادثة هذه البداية من ذاكرة التخزين المؤقت بدلًا من كتابتها مجددًا:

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

وإذا كانت تعليماتك تتغير مع كل طلب، كأن تتضمن التاريخ الحالي، فاستخدم `CacheToolDefinitions` وحدها. فتخزين بداية تتغير مع كل طلب يُنشئ مدخلًا جديدًا في ذاكرة التخزين المؤقت في كل مرة، فتدفع تكلفة كتابتها دون أن تُعاد الاستفادة منها أبدًا.

ويتجاهل هذه السمات المزوّدون الذين لا يدعمونها، لذا يمكن للوكيل أن يعلنها بأمان أثناء استخدام [التبديل عند الفشل](#failover).

تُحفَظ البدايات المخزّنة مؤقتًا خمس دقائق افتراضيًا. ويمكن لـAnthropic الاحتفاظ بها ساعة إذا مرّرت مدة بقاء (TTL) إلى السمة:

```php
#[CacheInstructions('1h')]
#[CacheToolDefinitions('1h')]
```

وبدلًا من ذلك، يمكن تفعيل التخزين المؤقت التلقائي في Anthropic عبر [خيار المزوّد](#provider-options) `cache_control` على المستوى الأعلى. يضع هذا نقطة توقف واحدة بعد آخر كتلة في الطلب، فتتقدم نقطة التوقف مع نمو المحادثة ويقرأ كل دور الأدوار السابقة من ذاكرة التخزين المؤقت. ويمكن الجمع بين الآليتين.

والسمة `CacheMessages` هي البديل المكافئ للتخزين المؤقت التلقائي في صورة سمة. فهي تضع نقطة توقف بعد آخر رسالة، فتتقدم نقطة التوقف مع نمو المحادثة، وتقبل مدة بقاء اختيارية هي `'1h'`. وهي مدعومة لدى المزوّدين `anthropic` و`bedrock` و`openrouter`:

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

وإذا مرّرت أيضًا خيار المزوّد `cache_control` على المستوى الأعلى، فتكون له الأولوية على السمة `CacheMessages`.

> [!WARNING]
> يبني المزوّدون الموجّهات بالترتيب: الأدوات ثم التعليمات ثم الرسائل، لذا لا يجوز أن تلي نقطة توقف مدتها ساعة نقطةَ توقف أقصر عمرًا. فمثلًا، يُسمح بـ`#[CacheToolDefinitions('1h')]` مع `#[CacheInstructions('5m')]`، لكن `#[CacheInstructions('1h')]` مع `#[CacheToolDefinitions('5m')]` ترمي `InvalidArgumentException`. وبالمثل، ترمي السمة `CacheMessages` بمدة ساعة أو خيار `cache_control` على المستوى الأعلى استثناءً إذا كانت تعليماتك أو تعريفات أدواتك مخزّنة مؤقتًا لأقل من ساعة.

<a name="human-tool-approval"></a>
## الموافقة البشرية على الأدوات

> [!WARNING]
> تتطلب الموافقة على الأدوات أن يكون سجل الدور المتوقف متاحًا عند استئناف التشغيل. يجب إما أن تستخدم وكيلًا من النوع `Conversational`، مثل وكيل يستخدم السمة (trait) `RemembersConversations`، أو أن تقدّم السجل من واجهة تطبيقك الأمامية باستخدام [التابع `withMessages`](#conversation-context). وسيرمي الوكلاء الذين لا يفعلون أيًّا من الأمرين `ApprovalNotResumableException` عند توقف أداة.

قد تتطلب الأدوات التي تنفّذ إجراءات حساسة أو لا يمكن التراجع عنها موافقة بشرية قبل تنفيذها. ولجعل أداة قابلة للموافقة، نفّذ العقد `Approvable` واستخدم السمة (trait) `InteractsWithApprovals`. وتتطلب الأدوات القابلة للموافقة الموافقةَ افتراضيًا:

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

ولتحديد ما إذا كانت الموافقة لازمة بناءً على وسائط استدعاء الأداة، عرّف التابع `needsApproval` في الأداة. يمكن لهذا التابع أن يُرجع قيمة منطقية أو نسخة من `Approval` تتضمن سببًا لطلب الموافقة:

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

ويمكنك تجاوز اشتراط الموافقة لأداة ما عند إرجاعها من التابع `tools` في الوكيل:

```php
public function tools(): iterable
{
    return [
        (new SendNotification)->withoutApproval(),
        (new DeleteFile)->requireApproval('Deletion review required.'),
    ];
}
```

عند استدعاء أداة قابلة للموافقة، يتوقف الوكيل قبل تنفيذها. ويمكنك فحص الموافقات المعلّقة في الاستجابة، وهي تحتوي على معرّف كل استدعاء أداة واسم الأداة ووسائطها وسبب طلب الموافقة:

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

ولاستئناف الوكيل، تابع المحادثة ومرّر نسخة من `Decisions` تحتوي على قرار لكل استدعاء أداة معلّق. يمكن أن توافق القرارات على الاستدعاء أو ترفضه أو تعدّل وسائطه قبل التنفيذ:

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
> تُطابَق الأدوار المتوقفة بمحادثتها واستدعاءات الأدوات المعلّقة فيها، لا بالمشارك الذي أوقفها. لذلك ينبغي أن يتحقق تطبيقك من تفويض الوصول إلى المحادثة قبل استئنافها، كما في [تدفق الموافقة الكامل](#complete-approval-flow)، أو أن يتحقق من الوصول باستخدام التابع `conversationBelongsTo` في مخزن المحادثات.

يمكن استخدام القيمتين المنطقيتين `true` و`false` اختصارًا للموافقة والرفض. ويجب أن يتلقى كل استدعاء أداة معلّق قرارًا. وسيؤدي استخدام معرّفات استدعاءات أدوات غير معروفة أو مفقودة أو سبق حسمها إلى رمي `ApprovalMismatchException`. ويمكنك تحديد قرار افتراضي للاستدعاءات التي لا قرار صريحًا لها باستخدام التابعين `approveRemaining` أو `rejectRemaining`:

```php
$decisions = Decisions::from([
    'call_abc' => true,
])->rejectRemaining('Not approved.');

$response = (new FileAssistant)
    ->continue($conversationId, as: $user)
    ->prompt($decisions);
```

يُعاد الرفض المصحوب بنتيجة، مثل `Decision::reject('Not approved.')`، إلى النموذج ليواصل الرد. أما الرفض دون نتيجة فيوقف حلقة التوليد بعد تسجيل الرفض.

الموافقة على الأدوات مدعومة في التوابع `prompt` و`stream` و`queue` و`broadcast` و`broadcastNow` و`broadcastOnQueue`.

أثناء البثّ التدفّقي والبثّ عبر القنوات، يُمثَّل التوقف بحدث `tool_approval_request`. وعند استخدام [بروتوكول البثّ في Vercel AI SDK](#stream-protocols)، تُصدَر طلبات الموافقة ونتائجها باستخدام أجزاء موافقة الأدوات الأصلية في البروتوكول، بينما يُبلِّغ بروتوكول Agent User Interaction عنها بوصفها مقاطعات (interrupts).

ويرسل العملاء الذين يستخدمون أيًّا من البروتوكولين قراراتهم مع بقية المحادثة، لذا يمكن تمرير [طلب محادثة](#frontend-integration) مباشرةً إلى الوكيل:

```php
$chat = Vercel::chat($request);

return (new FileAssistant)
    ->continue($conversationId, as: $request->user())
    ->stream($chat)
    ->usingProtocol($chat->protocol());
```

عند استئناف دور متوقف، تُدمَج الخطوات المستأنفة في ذلك الدور، فيُخزَّن كل دور في رسالة مساعد واحدة. وتحتوي `assistantMessageId` في الاستجابة على معرّف الرسالة المتوقفة، ويشمل استخدام تلك الرسالة التوقف والاستئناف معًا.

وبالنسبة إلى الوكلاء الموضوعين في قائمة الانتظار، تُمرَّر الاستجابة الناتجة إلى دالة رد النداء (callback) `then`، كما يُطلق Laravel الحدث `ToolApprovalRequested`.

يخزّن Laravel نتيجة الأداة الموافَق عليها قبل أن يطلب من النموذج المتابعة. فإذا فشل التوليد بعد ذلك، تكون الموافقة قد حُسمت بالفعل. تابع المحادثة بموجّه نصي عادي بدلًا من إرسال قرارات الموافقة نفسها مرة أخرى.

<a name="complete-approval-flow"></a>
### تدفق الموافقة الكامل

يوضّح المسار التالي تدفق موافقة كاملًا، يقبل إما موجّهًا نصيًا جديدًا أو قرارات موافقة من شاشة المحادثة. يفترض هذا المثال أن نموذج `User` في التطبيق يستخدم السمة (trait) `HasConversations`:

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

عندما تكون حالة الاستجابة `awaiting_approval`، ينبغي أن تعرض شاشة المحادثة الموافقات المعلّقة وترسل خيارات المستخدم إلى نقطة النهاية نفسها مستخدمةً معرّف استدعاء الأداة مفتاحًا لكل قرار. وإلا يمكن للشاشة إرسال قيمة `message` عادية:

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

يمكن استخدام الصنف `Laravel\Ai\Image` لتوليد الصور باستخدام المزوّدين `openai` أو `gemini` أو `xai`:

```php
use Laravel\Ai\Image;

$image = Image::of('A donut sitting on the kitchen counter')->generate();

$rawContent = (string) $image;
```

يمكن استخدام التوابع `square` و`portrait` و`landscape` للتحكم في نسبة أبعاد الصورة، بينما يمكن استخدام التابع `quality` لتوجيه النموذج بشأن جودة الصورة النهائية (`high` أو `medium` أو `low`). ويمكن استخدام التابع `timeout` لتحديد مهلة HTTP بالثواني:

```php
use Laravel\Ai\Image;

$image = Image::of('A donut sitting on the kitchen counter')
    ->quality('high')
    ->landscape()
    ->timeout(120)
    ->generate();
```

ويمكنك إرفاق صور مرجعية باستخدام التابع `attachments`:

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

قد يولّد بعض المزوّدين عدة صور في طلب واحد. يقبل OpenAI وAzure وxAI [خيار المزوّد](#provider-options) المسمّى `n`، وستحتوي الاستجابة على كل صورة أُرجعت:

```php
$response = Image::of('A donut sitting on the kitchen counter')
    ->withProviderOptions(['n' => 4])
    ->generate();

count($response);           // 4
$response->images;          // A collection of generated images...
$response->firstImage();    // The first generated image...
```

ويمكن تخزين الصور المولَّدة بسهولة على القرص الافتراضي المضبوط في ملف إعدادات تطبيقك `config/filesystems.php`:

```php
$image = Image::of('A donut sitting on the kitchen counter')->generate();

$path = $image->store();
$path = $image->storeAs('image.jpg');
$path = $image->storePublicly();
$path = $image->storePubliclyAs('image.jpg');
```

ويمكن أيضًا وضع توليد الصور في قائمة الانتظار:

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

ويمكنك أيضًا توليد الصوت من سلسلة نصية باستخدام التابع `toAudio` المتاح عبر الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$audio = Str::of('I love coding with Laravel.')->toAudio();
```

يمكن استخدام التوابع `male` و`female` و`voice` لتحديد صوت المقطع المولَّد:

```php
$audio = Audio::of('I love coding with Laravel.')
    ->female()
    ->generate();

$audio = Audio::of('I love coding with Laravel.')
    ->voice('voice-id-or-name')
    ->generate();
```

وبالمثل، يمكن استخدام التابع `instructions` لتوجيه النموذج ديناميكيًا بشأن الكيفية التي ينبغي أن يبدو بها الصوت المولَّد:

```php
$audio = Audio::of('I love coding with Laravel.')
    ->female()
    ->instructions('Said like a pirate')
    ->generate();
```

ويمكن تخزين الصوت المولَّد بسهولة على القرص الافتراضي المضبوط في ملف إعدادات تطبيقك `config/filesystems.php`:

```php
$audio = Audio::of('I love coding with Laravel.')->generate();

$path = $audio->store();
$path = $audio->storeAs('audio.mp3');
$path = $audio->storePublicly();
$path = $audio->storePubliclyAs('audio.mp3');
```

ويمكن أيضًا وضع توليد الصوت في قائمة الانتظار:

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

يمكن استخدام التابع `diarize` للإشارة إلى أنك تريد أن تتضمن الاستجابة النص المفرَّغ مع تمييز المتحدثين إضافةً إلى النص الخام، ما يتيح لك الوصول إلى النص المقسَّم بحسب المتحدث:

```php
$transcript = Transcription::fromStorage('audio.mp3')
    ->diarize()
    ->generate();
```

ويمكن أيضًا وضع التفريغ الصوتي في قائمة الانتظار:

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

يمكنك تلخيص نص باستخدام التابع `summarize` المتاح عبر الصنف `Stringable` في Laravel. افتراضيًا، لا يتجاوز الملخص ثلاث جمل، ويُولَّد باستخدام أرخص نموذج نصي لدى المزوّد المضبوط:

```php
use Illuminate\Support\Str;

$summary = Str::of($article)->summarize();
```

ويمكنك تحديد الحد الأقصى لعدد الجمل والمزوّد والنموذج والمهلة المستخدمة في توليد الملخص. ويوفّر الصنف `Str` أيضًا نسخة ساكنة (static) من التابع:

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
## التضمين

يمكنك بسهولة توليد متجهات التضمين لأي سلسلة نصية باستخدام التابع الجديد `toEmbeddings` المتاح عبر الصنف `Stringable` في Laravel:

```php
use Illuminate\Support\Str;

$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings();
```

وبدلًا من ذلك، يمكنك استخدام الصنف `Embeddings` لتوليد التضمينات لعدة مدخلات دفعة واحدة:

```php
use Laravel\Ai\Embeddings;

$response = Embeddings::for([
    'Napa Valley has great wine.',
    'Laravel is a PHP framework.',
])->generate();

$response->embeddings; // [[0.123, 0.456, ...], [0.789, 0.012, ...]]
```

ويمكنك تحديد الأبعاد والمزوّد للتضمينات:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->dimensions(1536)
    ->generate(Lab::OpenAI, 'text-embedding-3-small');
```

<a name="multimodal-embeddings"></a>
### التضمين متعدد الوسائط

إضافةً إلى السلاسل النصية، يقبل التابع `Embeddings::for` مدخلات من الصور والصوت والمستندات والفيديو، ما يتيح لك توليد التضمينات لمحتوى غير نصي. يدعم Gemini تضمين الصور والصوت والمستندات والفيديو، بينما يدعم VoyageAI تضمين الصور والفيديو:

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

تستخدم المدخلات متعددة الوسائط [أصناف الملفات نفسها المستخدمة للمرفقات](#attachments). ويمكن إنشاء هذه الملفات من مسار محلي أو قرص نظام ملفات أو رابط URL بعيد أو محتوى مشفَّر بصيغة Base64. ويمكن أيضًا إنشاء الصور والمستندات والفيديو من ملفات مرفوعة، بينما يمكن إنشاء المستندات من محتوى سلسلة نصية خام:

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
> لا يسمح VoyageAI بخلط ملفات الوسائط (media) ذات روابط URL البعيدة وملفات الوسائط المشفَّرة بصيغة Base64 في طلب واحد. تُرسَل الملفات المحلية والمخزّنة والمرفوعة في صورة محتوى مشفَّر بصيغة Base64، ويمكن الجمع بين المدخلات النصية وأي من مصدري ملفات الوسائط. راجع توثيق مزوّدك لمعرفة النماذج والمدخلات متعددة الوسائط المتاحة.

<a name="querying-embeddings"></a>
### الاستعلام عن التضمينات

بعد توليد التضمينات، ستخزّنها عادةً في عمود من النوع `vector` في قاعدة بياناتك للاستعلام عنها لاحقًا. يوفّر Laravel دعمًا أصيلًا لأعمدة المتجهات في PostgreSQL عبر الامتداد `pgvector` وفي MariaDB. للبدء، عرّف عمودًا من النوع `vector` في تهجيرك، محدّدًا عدد الأبعاد:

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

ويمكنك أيضًا إضافة فهرس متجهات لتسريع عمليات البحث بالتشابه. وعند استدعاء `index` على عمود متجهات، ينشئ Laravel تلقائيًا فهرس HNSW بمسافة جيب التمام (cosine distance):

```php
$table->vector('embedding', dimensions: 1536)->index();
```

وفي نموذج Eloquent، ينبغي أن تحوّل نوع عمود المتجهات باستخدام تحويل النوع (cast) `AsVector`:

```php
use Illuminate\Database\Eloquent\Casts\AsVector;

protected function casts(): array
{
    return [
        'embedding' => AsVector::class,
    ];
}
```

وللاستعلام عن السجلات المشابهة، استخدم التابع `whereVectorSimilarTo`. يصفّي هذا التابع النتائج بحد أدنى لتشابه جيب التمام (بين `0.0` و`1.0`، حيث تعني `1.0` التطابق التام) ويرتّب النتائج بحسب التشابه:

```php
use App\Models\Document;

$documents = Document::query()
    ->whereVectorSimilarTo('embedding', $queryEmbedding, minSimilarity: 0.4)
    ->limit(10)
    ->get();
```

يمكن أن يكون `$queryEmbedding` مصفوفة من الأعداد العشرية أو سلسلة نصية عادية. وعند تمرير سلسلة نصية، يولّد Laravel التضمينات لها تلقائيًا:

```php
$documents = Document::query()
    ->whereVectorSimilarTo('embedding', 'best wineries in Napa Valley')
    ->limit(10)
    ->get();
```

وإذا احتجت إلى مزيد من التحكم، يمكنك استخدام التوابع الأدنى مستوى `whereVectorDistanceLessThan` و`selectVectorDistance` و`orderByVectorDistance` كلًّا على حدة:

```php
$documents = Document::query()
    ->select('*')
    ->selectVectorDistance('embedding', $queryEmbedding, as: 'distance')
    ->whereVectorDistanceLessThan('embedding', $queryEmbedding, maxDistance: 0.3)
    ->orderByVectorDistance('embedding', $queryEmbedding)
    ->limit(10)
    ->get();
```

وإذا أردت منح وكيل القدرة على إجراء عمليات البحث بالتشابه بوصفها أداة، فراجع توثيق أداة [البحث بالتشابه](#similarity-search).

> [!NOTE]
> استعلامات المتجهات مدعومة حاليًا في اتصالات PostgreSQL التي تستخدم الامتداد `pgvector`، أو في MariaDB الإصدار 11.7 أو أحدث باستخدام دعمها الأصيل للمتجهات.

<a name="caching-embeddings"></a>
### التخزين المؤقت للتضمينات

يمكن تخزين توليد التضمينات مؤقتًا لتجنب استدعاءات API المتكررة غير الضرورية للمدخلات المتطابقة. لتفعيل التخزين المؤقت، اضبط خيار الإعدادات `ai.caching.embeddings.cache` على `true`:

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

عند تفعيل التخزين المؤقت، تُخزَّن التضمينات مؤقتًا لمدة 30 يومًا. ويعتمد مفتاح التخزين المؤقت على المزوّد والنموذج والأبعاد ومحتوى المدخلات، ما يضمن أن تُرجع الطلبات المتطابقة نتائج مخزّنة، بينما تولّد الإعدادات المختلفة تضمينات جديدة.

افتراضيًا، يُخزَّن تضمين كل مدخل تحت مفتاح خاص به، لذا قد يجد طلب لاحق مدخلات رآها سابقًا في ذاكرة التخزين المؤقت حتى لو تغيّرت مجموعة المدخلات أو ترتيبها. ولتخزين مجموعة المدخلات كاملةً تحت مفتاح واحد بدلًا من ذلك، اضبط خيار الإعدادات `ai.caching.embeddings.individually` على `false`.

ويمكنك أيضًا تفعيل التخزين المؤقت لطلب محدّد باستخدام التابع `cache`، حتى عندما يكون التخزين المؤقت العام معطّلًا:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->cache()
    ->generate();
```

ويمكنك تحديد مدة تخزين مؤقت مخصّصة بالثواني:

```php
$response = Embeddings::for(['Napa Valley has great wine.'])
    ->cache(seconds: 3600) // Cache for 1 hour
    ->generate();
```

ويقبل التابع `toEmbeddings` في `Stringable` أيضًا الوسيط `cache`:

```php
// Cache with default duration...
$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings(cache: true);

// Cache for a specific duration...
$embeddings = Str::of('Napa Valley has great wine.')->toEmbeddings(cache: 3600);
```

<a name="reranking"></a>
## إعادة الترتيب

تتيح لك إعادة الترتيب (reranking) إعادة ترتيب قائمة من المستندات بحسب صلتها باستعلام معيّن. يفيد هذا في تحسين نتائج البحث بالاستفادة من الفهم الدلالي:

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

يمكن استخدام التابع `limit` لتقييد عدد النتائج المُرجَعة، بينما يمكن استخدام التابع `timeout` لتحديد مهلة HTTP بالثواني، وقيمتها الافتراضية 30:

```php
$response = Reranking::of($documents)
    ->limit(5)
    ->timeout(60)
    ->rerank('search query');
```

<a name="reranking-collections"></a>
### إعادة ترتيب المجموعات

للتيسير، يمكن إعادة ترتيب مجموعات Laravel باستخدام الماكرو (macro) `rerank`. يحدّد الوسيط الأول الحقل أو الحقول المستخدمة في إعادة الترتيب، والوسيط الثاني هو الاستعلام:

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

ويمكنك أيضًا الحد من عدد النتائج وتحديد المزوّد:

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
> التصنيف تجريبي حاليًا، وقد تتغير واجهته البرمجية في الإصدارات الفرعية القادمة من AI SDK.

يتيح لك التصنيف (classification) طرح مجموعة ثابتة من الأسئلة عن سلسلة نصية أو مصفوفة بيانات معطاة، وتلقّي إجابة محدّدة النوع لكل سؤال، مدعومة باحتمال، بدلًا من نص حر. يفيد هذا في التوجيه والإشراف على المحتوى والتقييم، حيث تحتاج إلى مقارنة إجابة بحد معيّن أو إلى كتابة تأكيدات (assertions) بشأنها في اختباراتك.

يمكن استخدام الصنف `Laravel\Ai\Classification` لتصنيف المحتوى. يُعطى كل سؤال مفتاحًا، ويمكن استرجاع الإجابة المقابلة من الاستجابة باستخدام ذلك المفتاح:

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

تُرجع أسئلة `Boolean` احتمال أن تكون الإجابة «صحيحة». ويمكن استخدام التابع `isTrue` لمعرفة ما إذا كان هذا الاحتمال يبلغ حدًّا معيّنًا، وقيمته الافتراضية `0.5`:

```php
$result['urgent']->probability;             // 0.94
$result['urgent']->isTrue(threshold: 0.8);  // true
```

تُرجع أسئلة `Choice` أحد الخيارات المعطاة مع احتمال كل خيار. وتشير الخاصية `confidence` إلى مدى يقين المزوّد عبر مجموعة الاحتمالات كاملةً، وتكون `null` عندما يعجز المزوّد عن قياسها:

```php
$result['department']->choice;                      // 'technical'
$result['department']->probabilityOf('technical');  // 0.87
$result['department']->probabilities;               // ['billing' => 0.08, 'technical' => 0.87, 'sales' => 0.05]
$result['department']->confidence;                  // 0.82
```

تُرجع أسئلة `Score` موضعًا على المستويات المرتّبة التي قُدّمت. والخاصية `score` موزونة بالاحتمالات وقد تقع بين مستويين، بينما يصف التابعان `level` و`label` المستوى الأرجح:

```php
$result['frustration']->score;          // 1.24, the probability-weighted level
$result['frustration']->level();        // 1, the most probable level
$result['frustration']->label();        // 'Frustrated'
$result['frustration']->normalized();   // 0.62, the score as a fraction of the highest level
$result['frustration']->probabilities;  // [0.12, 0.52, 0.36]
```

يمكن أن تكون المعايير المعطاة لسؤال `Boolean` وأوصاف الخيارات المعطاة لسؤال `Choice` والمستويات المعطاة لسؤال `Score` مصفوفة في كل حالة، عندما لا تكفي جملة واحدة. وتتطلب أسئلة `Choice` خيارين على الأقل، وتتطلب أسئلة `Score` مستويين على الأقل.

يمكن المرور على الاستجابة وعدّها والوصول إليها كما لو كانت مصفوفة. وإضافةً إلى ذلك، يمكن استخدام التابع `answer` لاسترجاع إجابة واحدة، بينما يُرجع التابع `collect` جميع الإجابات في [مجموعة](/docs/{{version}}/collections):

```php
$result->answer('urgent');
$result->collect();

$result->usage;
$result->meta->provider;
```

<a name="classifying-images"></a>
### تصنيف الصور

عند استخدام المزوّدين OpenAI أو المتوافق مع OpenAI أو Gemini أو TypeSafe أو OpenRouter أو Laravel Cloud، يمكن تصنيف الصور مع المحتوى المعطى بتمريرها وسيطًا ثانيًا إلى التابع `of`. ويمكن إنشاء الصور باستخدام [أصناف الملفات نفسها المستخدمة للمرفقات](#attachments):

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

وللإشارة إلى صورة بعينها في سؤال، أرفق الصور بمفاتيح نصية. ترسل الحزمة مفتاح كل صورة إلى المزوّد على أنه اسمها:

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

للحصول على قرار واحد من نوع نعم أو لا، يمكنك استخدام التابع `decide` المتاح عبر الصنف `Stringable` في Laravel، وهو يُرجع قيمة منطقية بدلًا من استجابة كاملة. ويمكنك وصف ما تعنيه «نعم» وما تعنيه «لا»، وتحديد الاحتمال الذي يجب أن تبلغه الإجابة، وقيمته الافتراضية `0.5`:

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
### الاختيار من المجموعات

لاختيار عنصر واحد بسرعة من قائمة خيارات، يمكنك استخدام التابع `decide` المتاح في الصنف `Collection` في Laravel. يقبل التابع سؤالًا والنص المراد تصنيفه، ويُرجع العنصر المختار من المجموعة.

يمكن استخدام مجموعات السلاسل النصية والتعدادات مباشرةً، بينما ينبغي تسمية العناصر الأخرى باستخدام الوسيط `by`. ويمكنك أيضًا تمرير حقل أو مصفوفة حقول أو دالة مغلقة عبر الوسيط `describe` لتزويد النموذج بتفاصيل أكثر عن كل خيار:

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

يعمل الوصف المعرَّف عبر الوسيط `describe` معيارًا يستخدمه النموذج لتحديد ما إذا كان النص يطابق ذلك الخيار، ويفيد عندما يكون اسم الخيار وحده ملتبسًا. وعند تمرير دالة مغلقة إلى الوسيط `describe`، تتلقى كل عنصر وينبغي أن تُرجع سلسلة نصية أو مصفوفة تصفه:

```php
$priority = collect(Priority::cases())->decide(
    'How urgent is this request?',
    $ticket->body,
    describe: fn (Priority $priority) => $priority->description(),
);
```

وعندما تكون مجموعة السلاسل النصية مفهرسة بمفاتيح نصية، تُستخدم مفاتيحها خيارات وقيمها أوصافًا لها، ويُرجَع المفتاح المختار. وإذا مُرّر `threshold` وكان احتمال الخيار المختار أقل منه، تُرجَع `null`:

```php
$department = collect([
    'billing' => 'Payments, invoices, and refunds',
    'technical' => 'Bugs, outages, and integrations',
])->decide('Which team should handle this request?', $ticket->body, threshold: 0.6) ?? 'triage';
```

<a name="files"></a>
## الملفات

يمكن استخدام الصنف `Laravel\Ai\Files` أو أصناف الملفات الفردية لتخزين الملفات لدى مزوّد الذكاء الاصطناعي لاستخدامها لاحقًا في المحادثات. يفيد هذا مع المستندات الكبيرة أو الملفات التي تريد الرجوع إليها مرات عدة دون إعادة رفعها:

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

بعد تخزين الملف، يمكنك الرجوع إليه عند توليد النصوص عبر الوكلاء بدلًا من إعادة رفعه:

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

ولاسترجاع ملف مخزّن سابقًا، استخدم التابع `get` على نسخة من الملف:

```php
use Laravel\Ai\Files\Document;

$file = Document::fromId('file-id')->get();

$file->id;
$file->mimeType();
```

ولحذف ملف من المزوّد، استخدم التابع `delete`:

```php
Document::fromId('file-id')->delete();
```

افتراضيًا، يستخدم الصنف `Files` مزوّد الذكاء الاصطناعي الافتراضي المضبوط في ملف إعدادات تطبيقك `config/ai.php`. وفي معظم العمليات، يمكنك تحديد مزوّد مختلف باستخدام الوسيط `provider`:

```php
$response = Document::fromPath(
    '/home/laravel/document.pdf'
)->put(provider: Lab::Anthropic);
```

ويمكنك تمرير خيارات رفع خاصة بالمزوّد باستخدام التابع `withProviderOptions`. فمثلًا، يمكنك ضبط `purpose` الملف في OpenAI:

```php
use Laravel\Ai\Files\Document;

$response = Document::fromPath('/home/laravel/knowledge.txt')
    ->withProviderOptions(['purpose' => 'assistants'])
    ->put();
```

ولتحديد الخيارات لكل مزوّد، مرّر دالة مغلقة تتلقى المزوّد الحالي:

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

بعد تخزين ملف لدى مزوّد، يمكنك الرجوع إليه في محادثات الوكلاء باستخدام التابع `fromId` في الصنفين `Document` أو `Image`:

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

تتيح لك مخازن المتجهات (vector stores) إنشاء مجموعات ملفات قابلة للبحث يمكن استخدامها في التوليد المعزَّز بالاسترجاع (RAG). يوفّر الصنف `Laravel\Ai\Stores` توابع لإنشاء مخازن المتجهات واسترجاعها وحذفها:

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

ولاسترجاع مخزن متجهات موجود بمعرّفه، استخدم التابع `get`:

```php
use Laravel\Ai\Stores;

$store = Stores::get('store_id');

$store->id;
$store->name;
$store->fileCounts;
$store->ready;
```

ولحذف مخزن متجهات، استخدم التابع `delete` على الصنف `Stores` أو على نسخة المخزن:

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

بعد أن يصبح لديك مخزن متجهات، يمكنك إضافة [ملفات](#files) إليه باستخدام التابع `add`. تُفهرَس الملفات المضافة إلى المخزن تلقائيًا للبحث الدلالي باستخدام [أداة المزوّد للبحث في الملفات](#file-search):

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

> **ملاحظة:** عند إضافة ملفات مخزّنة سابقًا إلى مخازن المتجهات، يطابق معرّف المستند المُرجَع عادةً المعرّف الذي أُسند إلى الملف سابقًا؛ غير أن بعض مزوّدي تخزين المتجهات قد يُرجعون «معرّف مستند» جديدًا مختلفًا. لذلك يُنصح بأن تخزّن المعرّفين معًا في قاعدة بياناتك للرجوع إليهما مستقبلًا.

عند إضافة ملف إلى مخزن Gemini، ينتظر Laravel اكتمال الاستيراد ليكون المستند قابلًا للبحث عند عودة الاستدعاء. وسيُرمى الاستثناء `Laravel\Ai\Exceptions\AiException` إذا فشل الاستيراد أو تجاوز خمس دقائق، لذا قد ترغب في إضافة ملفات Gemini من [مهمة موضوعة في قائمة الانتظار](/docs/{{version}}/queues).

ويمكنك إرفاق بيانات وصفية بالملفات عند إضافتها إلى مخزن. ويمكن استخدام هذه البيانات الوصفية لاحقًا لتصفية نتائج البحث عند استخدام [أداة المزوّد للبحث في الملفات](#file-search):

```php
$store->add(Document::fromPath('/path/to/document.pdf'), metadata: [
    'author' => 'Taylor Otwell',
    'department' => 'Engineering',
    'year' => 2026,
]);
```

ولإزالة ملف من مخزن، استخدم التابع `remove`:

```php
$store->remove('file_id');
```

لا تؤدي إزالة ملف من مخزن المتجهات إلى إزالته من [تخزين الملفات](#files) لدى المزوّد. ولإزالة الملف من مخزن المتجهات وحذفه نهائيًا من تخزين الملفات، استخدم الوسيط `deleteFile`:

```php
$store->remove('file_abc123', deleteFile: true);
```

<a name="listing-store-documents"></a>
### سرد مستندات المخزن

**المزوّدون المدعومون:** OpenAI وAzure وGemini

لسرد المستندات في مخزن، استخدم التابع `documents`. يُرجع هذا التابع [مجموعة كسولة (lazy collection)](/docs/{{version}}/collections#lazy-collections)، فلا تُطلَب كل صفحة من المستندات من المزوّد إلا أثناء مرورك على المجموعة:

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

الخاصية `status` هي قيمة من التعداد `Laravel\Ai\Enums\StoreDocumentStatus`، وهي `Completed` أو `Pending` أو `Failed`، أو `null` إذا كان المزوّد لا يبلّغ عن الحالة. ويمكنك استخدام التابع `completed` لمعرفة ما إذا كان المزوّد قد أنهى معالجة مستند. وتُرجَع أي بيانات وصفية أُرفقت عند إضافة الملف على شكل مصفوفة.

لا يكون معرّف المستند دائمًا هو معرّف الملف الذي أُنشئ منه، لذا ينبغي أن تمرّر المستند نفسه أو `id` الخاص به إلى التابع `remove`. ولا يُرجع Gemini معرّف الملف الأصلي، لذا تكون الخاصية `fileId` مساوية لـ`null` في مخازن Gemini.

ولأن إزالة المستندات تغيّر الصفحات التي يُرجعها المزوّد، ينبغي أن تجمع المستندات التي تريد إزالتها باستخدام التابع `collect` قبل إزالتها:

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

تحتوي كل استجابة على الخاصية `usage` التي تضم أعداد الرموز التي يبلّغ عنها المزوّد. أعداد الإدخال والإخراج هي إجماليات، لذا فإن الرموز المحتسبة على أنها رموز مخزّنة مؤقتًا أو رموز استدلال تدخل أيضًا في الإجمالي الذي تنتمي إليه:

```php
$response = (new SalesCoach)->prompt('Analyze this sales transcript...');

$response->usage->inputTokens;
$response->usage->outputTokens;
$response->usage->totalTokens();
```

يُرجع توليد النصوص نسخة من `Laravel\Ai\Responses\Data\TextUsage`، التي تفصّل هذه الإجماليات أكثر. وتكون كل قيمة من هذه القيم `null` بدلًا من `0` عندما لا يبلّغ عنها المزوّد:

```php
$response->usage->cacheReadInputTokens; // Subset of the input tokens read from a prompt cache...
$response->usage->cacheWriteInputTokens; // Subset of the input tokens written to a prompt cache...
$response->usage->reasoningTokens; // Subset of the output tokens spent on reasoning...

$response->usage->uncachedInputTokens(); // Input tokens that were neither read from nor written to the cache...
```

تُحتسب قراءات ذاكرة التخزين المؤقت وكتاباتها والإدخال غير المخزّن مؤقتًا بأسعار مختلفة، لذا ينبغي أن تسعّر هذه الأعداد الثلاثة كلًّا على حدة بدلًا من الاكتفاء بإجمالي الإدخال.

وتُرجع بقية الإمكانات كائن استخدام يحتوي على الأعداد الخاصة بها:

<div class="overflow-auto">

| الإمكانية | كائن الاستخدام | ما يضيفه |
|---|---|---|
| النص، التصنيف | `TextUsage` | رموز قراءة ذاكرة التخزين المؤقت وكتابتها والاستدلال |
| الصور | `ImageUsage` | `imageInputTokens` و`imageOutputTokens` |
| التفريغ الصوتي | `TranscriptionUsage` | `audioSeconds`، وهي مدة الصوت المفرَّغ |
| إعادة الترتيب | `RerankingUsage` | `searchUnits`، وهي وحدات يحاسب بها بعض المزوّدين بدلًا من الرموز |
| الصوت، التضمين | `Usage` | |

</div>

لا يبلّغ كل مزوّد عن كل عدد، وتكون الأعداد التي لا يبلّغ عنها المزوّد `null`:

```php
use Laravel\Ai\Image;
use Laravel\Ai\Transcription;

Image::of('A donut sitting on the kitchen counter')->generate()->usage->imageOutputTokens;

Transcription::fromPath('/home/laravel/meeting.mp3')->generate()->usage->audioSeconds;
```

<a name="failover"></a>
## التبديل عند الفشل

عند إرسال الموجّهات أو توليد ملفات وسائط أخرى (media)، يمكنك تمرير مصفوفة من المزوّدين / النماذج للتبديل تلقائيًا عند الفشل إلى مزوّد / نموذج احتياطي إذا حدث انقطاع في الخدمة أو بلغ المزوّد الأساسي حدّ المعدل:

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

لا يحدث التبديل عند الفشل إلا عند رمي `FailoverableException`، مثل بلوغ حدّ المعدل (`RateLimitedException`) أو كون المزوّد مثقلًا أو غير متاح (`ProviderOverloadedException`) أو نفاد الرصيد (`InsufficientCreditsException`). أما الأخطاء العادية، مثل أخطاء التحقق من الصحة أو الطلب الخاطئ، فلا تؤدي إلى التبديل.

عند تمرير قائمة عادية من المزوّدين، مثل `[Lab::OpenAI, Lab::Anthropic]`، يستخدم كل مزوّد نموذجه الافتراضي. ولتحديد نموذج بعينه لكل مزوّد في سلسلة التبديل عند الفشل، مرّر مصفوفة ترابطية (associative array) مفهرسة بالمزوّد، مستخدمًا `value` التعداد `Lab` مفتاحًا (لا يمكن استخدام حالات التعداد مباشرةً مفاتيحَ لمصفوفات PHP):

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

عند استخدام بديل وهمي (fake) لتوليد الصور أو الصوت أو التفريغ الصوتي أو التضمين الموضوع في قائمة الانتظار، تُستدعى أي دالة رد نداء `then` مسجَّلة على التوليد الموضوع في قائمة الانتظار بالاستجابة الوهمية، ما يتيح لك اختبار المنطق الموجود داخل الدالة. وإذا كنت تفضّل ألا تُستدعى دوال رد النداء هذه، فيمكنك استخدام بديل وهمي لقائمة الانتظار أيضًا عبر `Queue::fake()`.

<a name="testing-agents"></a>
### الوكلاء

لاستخدام استجابات وهمية لوكيل أثناء الاختبارات، استدعِ التابع `fake` على صنف الوكيل. ويمكنك اختياريًا تمرير مصفوفة من الاستجابات أو دالة مغلقة:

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

وعند استخدام بديل وهمي لوكيل يُرجع مخرجات منظّمة، يمكنك تمرير مصفوفات لتكون هي الاستجابات. وسيُرجع الوكيل استجابة منظّمة تحتوي على البيانات المعطاة:

```php
SalesCoach::fake([
    ['score' => 87],
]);
```

ويمكنك أيضًا إنشاء استجابة وهمية تنتظر الموافقة على أداة:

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

وإضافةً إلى ذلك، يمكنك إنشاء استجابة وهمية تتضمن استدلالًا. يُصدر البديل الوهمي أحداث الاستدلال، فيُبلَّغ عنه أيضًا في التشغيلات المبثوثة تدفّقيًا:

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

> **ملاحظة:** عند استدعاء `Agent::fake()` على وكيل يُرجع مخرجات منظّمة دون تمرير مخرجات وهمية صراحةً، سيولّد Laravel تلقائيًا بيانات وهمية تطابق مخطط المخرجات المعرَّف في وكيلك.

بعد إرسال الموجّه إلى الوكيل، يمكنك كتابة تأكيدات بشأن الموجّهات التي استُقبلت:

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

وعند التأكد من استئناف بعد موافقة، يمكنك فحص قرارات الموافقة في الموجّه:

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

ولاستدعاءات الوكيل الموضوعة في قائمة الانتظار، استخدم توابع التأكيد الخاصة بقائمة الانتظار:

```php
use Laravel\Ai\QueuedAgentPrompt;

SalesCoach::assertQueued('Analyze this...');

SalesCoach::assertQueued(function (QueuedAgentPrompt $prompt) {
    return $prompt->contains('Analyze');
});

SalesCoach::assertNotQueued('Missing prompt');

SalesCoach::assertNeverQueued();
```

وللتأكد من أن لكل استدعاء وكيل استجابة وهمية مقابلة، يمكنك استخدام `preventStrayPrompts`. فإذا استُدعي وكيل دون استجابة وهمية معرَّفة، سيُرمى استثناء:

```php
SalesCoach::fake()->preventStrayPrompts();
```

<a name="testing-images"></a>
### الصور

يمكن استخدام بديل وهمي لتوليد الصور باستدعاء التابع `fake` على الصنف `Image`. وبعد ذلك، يمكن إجراء تأكيدات متنوعة على موجّهات توليد الصور المسجّلة:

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

بعد توليد الصور، يمكنك كتابة تأكيدات بشأن الموجّهات التي استُقبلت:

```php
Image::assertGenerated(function (ImagePrompt $prompt) {
    return $prompt->contains('sunset') && $prompt->isLandscape();
});

Image::assertNotGenerated(
    fn (ImagePrompt $prompt) => $prompt->contains('Missing prompt')
);

Image::assertNothingGenerated();
```

ولتوليد الصور الموضوع في قائمة الانتظار، استخدم توابع التأكيد الخاصة بقائمة الانتظار:

```php
Image::assertQueued(
    fn (QueuedImagePrompt $prompt) => $prompt->contains('sunset')
);

Image::assertNotQueued(
    fn (QueuedImagePrompt $prompt) => $prompt->contains('Missing prompt')
);

Image::assertNothingQueued();
```

وللتأكد من أن لكل توليد صورة استجابة وهمية مقابلة، يمكنك استخدام `preventStrayImages`. فإذا وُلّدت صورة دون استجابة وهمية معرَّفة، سيُرمى استثناء:

```php
Image::fake()->preventStrayImages();
```

<a name="testing-audio"></a>
### الصوت

يمكن استخدام بديل وهمي لتوليد الصوت باستدعاء التابع `fake` على الصنف `Audio`. وبعد ذلك، يمكن إجراء تأكيدات متنوعة على موجّهات توليد الصوت المسجّلة:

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

بعد توليد الصوت، يمكنك كتابة تأكيدات بشأن الموجّهات التي استُقبلت:

```php
Audio::assertGenerated(function (AudioPrompt $prompt) {
    return $prompt->contains('Hello') && $prompt->isFemale();
});

Audio::assertNotGenerated(
    fn (AudioPrompt $prompt) => $prompt->contains('Missing prompt')
);

Audio::assertNothingGenerated();
```

ولتوليد الصوت الموضوع في قائمة الانتظار، استخدم توابع التأكيد الخاصة بقائمة الانتظار:

```php
Audio::assertQueued(
    fn (QueuedAudioPrompt $prompt) => $prompt->contains('Hello')
);

Audio::assertNotQueued(
    fn (QueuedAudioPrompt $prompt) => $prompt->contains('Missing prompt')
);

Audio::assertNothingQueued();
```

وللتأكد من أن لكل توليد صوت استجابة وهمية مقابلة، يمكنك استخدام `preventStrayAudio`. فإذا وُلّد صوت دون استجابة وهمية معرَّفة، سيُرمى استثناء:

```php
Audio::fake()->preventStrayAudio();
```

<a name="testing-transcriptions"></a>
### التفريغ الصوتي

يمكن استخدام بديل وهمي للتفريغ الصوتي باستدعاء التابع `fake` على الصنف `Transcription`. وبعد ذلك، يمكن إجراء تأكيدات متنوعة على موجّهات التفريغ المسجّلة:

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

بعد توليد التفريغات الصوتية، يمكنك كتابة تأكيدات بشأن الموجّهات التي استُقبلت:

```php
Transcription::assertGenerated(function (TranscriptionPrompt $prompt) {
    return $prompt->language === 'en' && $prompt->isDiarized();
});

Transcription::assertNotGenerated(
    fn (TranscriptionPrompt $prompt) => $prompt->language === 'fr'
);

Transcription::assertNothingGenerated();
```

وللتفريغ الصوتي الموضوع في قائمة الانتظار، استخدم توابع التأكيد الخاصة بقائمة الانتظار:

```php
Transcription::assertQueued(
    fn (QueuedTranscriptionPrompt $prompt) => $prompt->isDiarized()
);

Transcription::assertNotQueued(
    fn (QueuedTranscriptionPrompt $prompt) => $prompt->language === 'fr'
);

Transcription::assertNothingQueued();
```

وللتأكد من أن لكل عملية تفريغ صوتي استجابة وهمية مقابلة، يمكنك استخدام `preventStrayTranscriptions`. فإذا جرى تفريغ دون استجابة وهمية معرَّفة، سيُرمى استثناء:

```php
Transcription::fake()->preventStrayTranscriptions();
```

<a name="testing-embeddings"></a>
### التضمين

يمكن استخدام بديل وهمي لتوليد التضمينات باستدعاء التابع `fake` على الصنف `Embeddings`. وبعد ذلك، يمكن إجراء تأكيدات متنوعة على موجّهات توليد التضمينات المسجّلة:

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

بعد توليد التضمينات، يمكنك كتابة تأكيدات بشأن الموجّهات التي استُقبلت:

```php
Embeddings::assertGenerated(function (EmbeddingsPrompt $prompt) {
    return $prompt->contains('Laravel') && $prompt->dimensions === 1536;
});

Embeddings::assertNotGenerated(
    fn (EmbeddingsPrompt $prompt) => $prompt->contains('Other')
);

Embeddings::assertNothingGenerated();
```

ولتوليد التضمينات الموضوع في قائمة الانتظار، استخدم توابع التأكيد الخاصة بقائمة الانتظار:

```php
Embeddings::assertQueued(
    fn (QueuedEmbeddingsPrompt $prompt) => $prompt->contains('Laravel')
);

Embeddings::assertNotQueued(
    fn (QueuedEmbeddingsPrompt $prompt) => $prompt->contains('Other')
);

Embeddings::assertNothingQueued();
```

وللتأكد من أن لكل توليد تضمينات استجابة وهمية مقابلة، يمكنك استخدام `preventStrayEmbeddings`. فإذا وُلّدت تضمينات دون استجابة وهمية معرَّفة، سيُرمى استثناء:

```php
Embeddings::fake()->preventStrayEmbeddings();
```

<a name="testing-reranking"></a>
### إعادة الترتيب

يمكن استخدام بديل وهمي لعمليات إعادة الترتيب باستدعاء التابع `fake` على الصنف `Reranking`:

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

بعد إعادة الترتيب، يمكنك كتابة تأكيدات بشأن العمليات التي نُفّذت:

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

يمكن استخدام بديل وهمي للتصنيف باستدعاء التابع `fake` على الصنف `Classification`. وإذا لم تُمرَّر استجابات مخصّصة، فسيولّد Laravel تلقائيًا إجابات تطابق شكل كل سؤال:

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

الأسئلة المحذوفة من الاستجابة الوهمية ستتلقى مع ذلك إجابة مولَّدة، لذا لا تحتاج اختباراتك إلا إلى تقديم الإجابات التي تكتب تأكيدات بشأنها.

بعد التصنيف، يمكنك كتابة تأكيدات بشأن العمليات التي نُفّذت:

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

يمكن استخدام بديل وهمي لعمليات الملفات باستدعاء التابع `fake` على الصنف `Files`:

```php
use Laravel\Ai\Files;

Files::fake();
```

بعد استبدال عمليات الملفات ببديل وهمي، يمكنك كتابة تأكيدات بشأن عمليات الرفع والحذف التي حدثت:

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

يمكن استخدام بديل وهمي لعمليات مخازن المتجهات باستدعاء التابع `fake` على الصنف `Stores`. ويؤدي ذلك أيضًا إلى استخدام بديل وهمي [لعمليات الملفات](#files) تلقائيًا:

```php
use Laravel\Ai\Stores;

Stores::fake();
```

بعد استبدال عمليات المخازن ببديل وهمي، يمكنك كتابة تأكيدات بشأن المخازن التي أُنشئت أو حُذفت:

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

وللتأكد من إضافة ملفات إلى مخزن أو إزالتها منه، استخدم توابع التأكيد على نسخة `Store` معيّنة:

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

وإذا خُزّن ملف في [تخزين الملفات](#files) لدى المزوّد وأُضيف إلى مخزن متجهات في الطلب نفسه، فقد لا تعرف معرّف الملف لدى المزوّد. في هذه الحالة، يمكنك تمرير دالة مغلقة إلى التابع `assertAdded` للتأكد من محتوى الملف المضاف:

```php
use Laravel\Ai\Contracts\Files\StorableFile;
use Laravel\Ai\Files\Document;

$store->add(Document::fromString('Hello, World!', 'text/plain')->as('hello.txt'));

$store->assertAdded(fn (StorableFile $file) => $file->name() === 'hello.txt');
$store->assertAdded(fn (StorableFile $file) => $file->content() === 'Hello, World!');
```

وعند استخدام بديل وهمي لعمليات المخازن، يُرجع التابع `documents` في المخزن الملفات المضافة إليه، ولا يُرجع الملفات المزالة. ويمكنك أيضًا تزويد مخزن وهمي بمستندات باستخدام التابع `withDocuments`، الذي يقبل معرّفات ملفات أو نسخًا من `StoreDocument`:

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

تُطلق Laravel AI SDK مجموعة متنوعة من [الأحداث](/docs/{{version}}/events)، منها:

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
