# Laravel MCP

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [نشر الـ routes](#publishing-routes)
- [إنشاء الخوادم](#creating-servers)
    - [تسجيل الخادم](#server-registration)
    - [خوادم الويب](#web-servers)
    - [الخوادم المحلية](#local-servers)
    - [تلميحات الـ cache](#cache-hints)
- [الأدوات](#tools)
    - [إنشاء الأدوات](#creating-tools)
    - [فهارس الأدوات القابلة للبحث](#searchable-tool-catalogs)
    - [الـ input schemas للأداة](#tool-input-schemas)
    - [الـ output schemas للأداة](#tool-output-schemas)
    - [التحقق من صحة وسائط الأدوات](#validating-tool-arguments)
    - [حقن الـ dependencies في الأداة](#tool-dependency-injection)
    - [توصيفات الأداة](#tool-annotations)
    - [التسجيل الشرطي للأدوات](#conditional-tool-registration)
    - [استجابات الأداة](#tool-responses)
- [الـ prompts](#prompts)
    - [إنشاء الـ prompts](#creating-prompts)
    - [وسائط الـ prompt](#prompt-arguments)
    - [التحقق من صحة وسائط الـ prompt](#validating-prompt-arguments)
    - [حقن الـ dependencies في الـ prompt](#prompt-dependency-injection)
    - [التسجيل الشرطي للـ prompts](#conditional-prompt-registration)
    - [استجابات الـ prompt](#prompt-responses)
- [الموارد](#resources)
    - [إنشاء الموارد](#creating-resources)
    - [الـ templates للموارد](#resource-templates)
    - [URI المورد ونوع MIME](#resource-uri-and-mime-type)
    - [طلب المورد](#resource-request)
    - [حقن الـ dependencies في المورد](#resource-dependency-injection)
    - [توصيفات المورد](#resource-annotations)
    - [التسجيل الشرطي للموارد](#conditional-resource-registration)
    - [استجابات الموارد](#resource-responses)
- [التطبيقات](#apps)
    - [إنشاء موارد التطبيقات](#creating-app-resources)
    - [عمل render للتطبيقات من الأدوات](#rendering-apps-from-tools)
    - [ظهور أدوات التطبيق](#app-tool-visibility)
    - [إعداد التطبيق](#app-configuration)
    - [بناء التطبيقات باستخدام Boost](#building-apps-with-boost)
- [المهارات](#skills)
- [الـ metadata](#metadata)
- [الأيقونات](#icons)
- [قدرات العميل](#client-capabilities)
- [المصادقة](#authentication)
    - [OAuth 2.1](#oauth)
    - [Sanctum](#sanctum)
- [التفويض](#authorization)
- [عميل MCP](#client)
    - [الاتصال بالخوادم](#client-connecting)
    - [العملاء المسمّون](#named-clients)
    - [مصادقة العميل](#client-authentication)
    - [الأدوات](#client-tools)
    - [الـ prompts](#client-prompts)
    - [الموارد](#client-resources)
- [اختبار الخوادم](#testing-servers)
    - [MCP Inspector](#mcp-inspector)
    - [اختبارات الوحدة](#unit-tests)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel MCP](https://github.com/laravel/mcp) طريقة بسيطة وأنيقة تتيح لعملاء (client) الذكاء الاصطناعي التفاعل مع تطبيق Laravel الخاص بك عبر [بروتوكول سياق النموذج (Model Context Protocol)](https://modelcontextprotocol.io/docs/getting-started/intro). ويقدّم واجهة (interface) معبّرة وسلسة (fluent) لتعريف الخوادم (server) والأدوات (tool) والموارد (resource) والـ prompts التي تتيح تفاعلات مدعومة بالذكاء الاصطناعي مع تطبيقك.

<a name="installation"></a>
## التثبيت

للبدء، ثبّت Laravel MCP في مشروعك باستخدام مدير الـ packages Composer:

```shell
composer require laravel/mcp
```

<a name="publishing-routes"></a>
### نشر الـ routes

بعد تثبيت Laravel MCP، نفّذ أمر Artisan `vendor:publish` لنشر ملف `routes/ai.php`، وهو الملف الذي ستعرّف فيه خوادم (server) MCP الخاصة بك:

```shell
php artisan vendor:publish --tag=ai-routes
```

ينشئ هذا الأمر الملف `routes/ai.php` في مجلد `routes` داخل تطبيقك، وستستخدمه لتسجيل خوادم MCP.

<a name="creating-servers"></a>
## إنشاء الخوادم

يمكنك إنشاء خادم (server) MCP باستخدام أمر Artisan `make:mcp-server`. تعمل الخوادم بوصفها نقطة الاتصال المركزية التي تعرض إمكانيات MCP، مثل الأدوات (tool) والموارد (resource) والـ prompts، لعملاء (client) الذكاء الاصطناعي:

```shell
php artisan make:mcp-server WeatherServer
```

سينشئ هذا الأمر صنف (class) خادم جديدًا في المجلد `app/Mcp/Servers`. يوسّع صنف الخادم المولَّد الصنف الأساسي `Laravel\Mcp\Server` في Laravel MCP، ويوفّر سمات (attribute) PHP وخصائص (property) لإعداد الخادم وتسجيل الأدوات والموارد والـ prompts:

```php
<?php

namespace App\Mcp\Servers;

use Laravel\Mcp\Server\Attributes\Instructions;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Version;
use Laravel\Mcp\Server;

#[Name('Weather Server')]
#[Version('1.0.0')]
#[Instructions('This server provides weather information and forecasts.')]
class WeatherServer extends Server
{
    /**
     * The tools registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Tool>>
     */
    protected array $tools = [
        // GetCurrentWeatherTool::class,
    ];

    /**
     * The resources registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Resource>>
     */
    protected array $resources = [
        // WeatherGuidelinesResource::class,
    ];

    /**
     * The prompts registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Prompt>>
     */
    protected array $prompts = [
        // DescribeWeatherPrompt::class,
    ];
}
```

<a name="server-registration"></a>
### تسجيل الخادم

بعد إنشاء الخادم (server)، يجب تسجيله في ملف `routes/ai.php` لكي يصبح متاحًا. يوفّر Laravel MCP طريقتين لتسجيل الخوادم: `web` للخوادم التي يمكن الوصول إليها عبر HTTP، و`local` للخوادم التي تعمل من سطر الأوامر.

<a name="web-servers"></a>
### خوادم الويب

خوادم (server) الويب هي النوع الأكثر شيوعًا، ويمكن الوصول إليها عبر طلبات (request) HTTP من نوع POST، مما يجعلها مثالية لعملاء (client) الذكاء الاصطناعي البعيدين أو للتكاملات القائمة على الويب. سجّل خادم ويب باستخدام الدالة `web`:

```php
use App\Mcp\Servers\WeatherServer;
use Laravel\Mcp\Facades\Mcp;

Mcp::web('/mcp/weather', WeatherServer::class);
```

وكما هو الحال مع الـ routes العادية، يمكنك تطبيق middleware لحماية خوادم الويب:

```php
Mcp::web('/mcp/weather', WeatherServer::class)
    ->middleware(['throttle:mcp']);
```

<a name="local-servers"></a>
### الخوادم المحلية

تعمل الخوادم (server) المحلية بوصفها أوامر Artisan، وهي مناسبة لبناء تكاملات مساعدي الذكاء الاصطناعي المحليين مثل [Laravel Boost](/docs/{{version}}/installation#installing-laravel-boost). سجّل خادمًا محليًا باستخدام الدالة `local`:

```php
use App\Mcp\Servers\WeatherServer;
use Laravel\Mcp\Facades\Mcp;

Mcp::local('weather', WeatherServer::class);
```

بعد التسجيل، لا تحتاج عادةً إلى تشغيل أمر Artisan `mcp:start` بنفسك يدويًا. بل اضبط عميل (client) MCP، وهو الـ AI agent، ليشغّل الخادم، أو استخدم [MCP Inspector](#mcp-inspector).

<a name="cache-hints"></a>
### تلميحات الـ cache

يضيف Laravel MCP تلميحات الـ cache إلى الاستجابات (response) التي يمكن حفظها في الـ cache، مثل اكتشاف الخادم (server) وقوائم العناصر الأساسية (primitive) وقراءات الموارد (resource). وافتراضيًا تُعلَّم هذه الاستجابات بأنها خاصة (private) وبقيمة الـ time to live تساوي صفر مللي ثانية.

يمكنك تخصيص تلميح الـ cache الافتراضي لخادم ما باستخدام السمة `Cacheable`:

```php
use Laravel\Mcp\Enums\CacheScope;
use Laravel\Mcp\Server\Attributes\Cacheable;

#[Cacheable(ttlMs: 60_000, scope: CacheScope::Public)]
class WeatherServer extends Server
{
    /**
     * Get the cache hints for individual MCP methods.
     *
     * @return array<string, \Laravel\Mcp\Server\Attributes\Cacheable>
     */
    protected function cacheHints(): array
    {
        return [
            'tools/list' => new Cacheable(ttlMs: 30_000, scope: CacheScope::Public),
        ];
    }
}
```

يقصر النطاق `CacheScope::Private` الاستجابات المحفوظة في الـ cache على سياق التفويض (authorization) نفسه، بينما يسمح `CacheScope::Public` بمشاركة الاستجابات بين المستخدمين. وتلميحات الـ cache استشارية فقط؛ إذ يقرر عميل (client) MCP أو المضيف ما إذا كانت الاستجابة ستُحفظ في الـ cache فعلًا. وتكون الأسبقية للتلميحات الخاصة بدالة معيّنة، التي يُرجعها `cacheHints`، على السمة `Cacheable` الخاصة بالخادم.

يمكنك تجاوز (override) تلميح الـ cache للخادم في مورد بعينه بتطبيق السمة `Cacheable` على صنف (class) المورد:

```php
#[Cacheable(ttlMs: 300_000, scope: CacheScope::Public)]
class WeatherGuidelinesResource extends Resource
{
    // ...
}
```

تكون الأسبقية للسمة `Cacheable` الخاصة بالمورد على كل من التلميح الخاص بالدالة وتلميح الخادم الافتراضي.

<a name="tools"></a>
## الأدوات

تتيح الأدوات (tool) لخادمك (server) عرض وظائف يمكن لعملاء (client) الذكاء الاصطناعي استدعاؤها. وهي تمكّن الـ models اللغوية من تنفيذ إجراءات أو تشغيل شيفرة أو التفاعل مع أنظمة خارجية:

```php
<?php

namespace App\Mcp\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Tool;

#[Description('Fetches the current weather forecast for a specified location.')]
class CurrentWeatherTool extends Tool
{
    /**
     * Handle the tool request.
     */
    public function handle(Request $request): Response
    {
        $location = $request->get('location');

        // Get weather...

        return Response::text('The weather is...');
    }

    /**
     * Get the tool's input schema.
     *
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'location' => $schema->string()
                ->description('The location to get the weather for.')
                ->required(),
        ];
    }
}
```

<a name="creating-tools"></a>
### إنشاء الأدوات

لإنشاء أداة (tool)، نفّذ أمر Artisan `make:mcp-tool`:

```shell
php artisan make:mcp-tool CurrentWeatherTool
```

بعد إنشاء الأداة، سجّلها في الخاصية `$tools` الخاصة بخادمك (server):

```php
<?php

namespace App\Mcp\Servers;

use App\Mcp\Tools\CurrentWeatherTool;
use Laravel\Mcp\Server;

class WeatherServer extends Server
{
    /**
     * The tools registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Tool>>
     */
    protected array $tools = [
        CurrentWeatherTool::class,
    ];
}
```

<a name="searchable-tool-catalogs"></a>
### فهارس الأدوات القابلة للبحث

يمكن للخوادم (server) التي تضم أدوات (tool) كثيرة أن تضع بعض الأدوات في فهرس قابل للبحث بدلًا من الإعلان عن كل أداة لعميل (client) الذكاء الاصطناعي. يعرض الفهرس القابل للبحث أداتين: `search_tools`، وهي تبحث في الفهرس بحسب اسم الأداة ووصفها والـ input schema؛ و`execute_tools`، وهي تستدعي أداة واحدة أو أكثر من الأدوات التي أرجعها البحث.

لإنشاء فهرس قابل للبحث، استخدم الصنف `ToolSearch` مفتاحًا في المصفوفة (array) داخل الخاصية `$tools` الخاصة بخادمك:

```php
<?php

namespace App\Mcp\Servers;

use App\Mcp\Tools\CurrentWeatherTool;
use App\Mcp\Tools\HistoricalWeatherTool;
use App\Mcp\Tools\WeatherAlertsTool;
use Laravel\Mcp\Server;
use Laravel\Mcp\Server\Tools\ToolSearch;

class WeatherServer extends Server
{
    /**
     * The tools registered with this MCP server.
     *
     * @var array<int|string, \Laravel\Mcp\Server\Tool|class-string<\Laravel\Mcp\Server\Tool>|array<int, \Laravel\Mcp\Server\Tool|class-string<\Laravel\Mcp\Server\Tool>>>
     */
    protected array $tools = [
        CurrentWeatherTool::class,

        ToolSearch::class => [
            HistoricalWeatherTool::class,
            WeatherAlertsTool::class,
        ],
    ];
}
```

في هذا المثال يُعلَن عن `CurrentWeatherTool` مباشرةً، بينما تتوفر أداتا الطقس التاريخي وتنبيهات الطقس عبر الفهرس القابل للبحث. ويظل تسجيل الأدوات الشرطي مُراعًى عند البحث في أدوات الفهرس أو تنفيذها.

تُضبط القيمتان `mcp.tool_search.max_tool_calls` و`mcp.tool_search.max_output_bytes` في الإعدادات، وتحدد الأولى أقصى عدد من الأدوات يمكن تنفيذه في استدعاء `execute_tools` واحد، وتحدد الثانية أقصى حجم للاستجابة (response).

<a name="tool-name-title-description"></a>
#### اسم الأداة وعنوانها ووصفها

افتراضيًا، يُشتق اسم الأداة وعنوانها من اسم الصنف (class). فمثلًا سيكون اسم `CurrentWeatherTool` هو `current-weather-tool` وعنوانها `Current Weather Tool`. يمكنك تخصيص هذه القيم باستخدام السمتين `Name` و`Title`:

```php
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Title;

#[Name('get-optimistic-weather')]
#[Title('Get Optimistic Weather Forecast')]
class CurrentWeatherTool extends Tool
{
    // ...
}
```

لا تُولَّد أوصاف الأدوات تلقائيًا. ينبغي أن تقدّم دائمًا وصفًا ذا معنى باستخدام السمة `Description`:

```php
use Laravel\Mcp\Server\Attributes\Description;

#[Description('Fetches the current weather forecast for a specified location.')]
class CurrentWeatherTool extends Tool
{
    //
}
```

> [!NOTE]
> الوصف جزء أساسي من الـ metadata للأداة، لأنه يساعد الـ AI models على فهم متى وكيف تستخدمها بفعالية.

<a name="tool-input-schemas"></a>
### الـ input schemas للأداة

يمكن للأدوات (tool) تعريف الـ input schemas لتحديد الوسائط (argument) التي تقبلها من عملاء (client) الذكاء الاصطناعي. استخدم المنشئ (builder) `Illuminate\Contracts\JsonSchema\JsonSchema` في Laravel لتعريف متطلبات مدخلات أداتك:

```php
<?php

namespace App\Mcp\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Get the tool's input schema.
     *
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'location' => $schema->string()
                ->description('The location to get the weather for.')
                ->required(),

            'units' => $schema->string()
                ->enum(['celsius', 'fahrenheit'])
                ->description('The temperature units to use.')
                ->default('celsius'),
        ];
    }
}
```

<a name="tool-output-schemas"></a>
### الـ output schemas للأداة

يمكن للأدوات (tool) تعريف [الـ output schemas](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#output-schema) لتحديد بنية استجاباتها (response). وهذا يتيح تكاملًا أفضل مع عملاء (client) الذكاء الاصطناعي الذين يحتاجون إلى نتائج أدوات قابلة للتحليل البرمجي. استخدم الدالة `outputSchema` لتعريف بنية مخرجات أداتك:

```php
<?php

namespace App\Mcp\Tools;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Get the tool's output schema.
     *
     * @return array<string, \Illuminate\JsonSchema\Types\Type>
     */
    public function outputSchema(JsonSchema $schema): array
    {
        return [
            'temperature' => $schema->number()
                ->description('Temperature in Celsius')
                ->required(),

            'conditions' => $schema->string()
                ->description('Weather conditions')
                ->required(),

            'humidity' => $schema->integer()
                ->description('Humidity percentage')
                ->required(),
        ];
    }
}
```

<a name="validating-tool-arguments"></a>
### التحقق من صحة وسائط الأدوات

توفّر تعريفات JSON Schema بنية أساسية لوسائط (argument) الأداة (tool)، لكنك قد ترغب أيضًا في فرض قواعد تحقق (validation) أكثر تعقيدًا.

يتكامل Laravel MCP بسلاسة مع [ميزات التحقق من الصحة](/docs/{{version}}/validation) في Laravel. يمكنك التحقق من صحة وسائط الأداة الواردة داخل الدالة `handle` الخاصة بأداتك:

```php
<?php

namespace App\Mcp\Tools;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Handle the tool request.
     */
    public function handle(Request $request): Response
    {
        $validated = $request->validate([
            'location' => 'required|string|max:100',
            'units' => 'in:celsius,fahrenheit',
        ]);

        // Fetch weather data using the validated arguments...
    }
}
```

عند فشل التحقق، سيتصرف عملاء (client) الذكاء الاصطناعي بناءً على رسائل الخطأ التي تقدّمها. ولذلك من الضروري أن تكون رسائل الخطأ واضحة وتبيّن ما ينبغي فعله:

```php
$validated = $request->validate([
    'location' => ['required','string','max:100'],
    'units' => 'in:celsius,fahrenheit',
],[
    'location.required' => 'You must specify a location to get the weather for. For example, "New York City" or "Tokyo".',
    'units.in' => 'You must specify either "celsius" or "fahrenheit" for the units.',
]);
```

<a name="tool-dependency-injection"></a>
#### حقن الـ dependencies في الأداة

تُستخدم [الـ service container](/docs/{{version}}/container) في Laravel لاستخراج جميع الأدوات (tool). ونتيجة لذلك، يمكنك تحديد نوع (type-hint) أي dependencies تحتاج إليها أداتك في الـ constructor. وستُستخرج الـ dependencies المعلنة وتُحقن في نسخة (instance) الأداة تلقائيًا:

```php
<?php

namespace App\Mcp\Tools;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Create a new tool instance.
     */
    public function __construct(
        protected WeatherRepository $weather,
    ) {}

    // ...
}
```

إضافةً إلى الحقن عبر الـ constructor، يمكنك أيضًا تحديد نوع الـ dependencies في الدالة `handle()` الخاصة بأداتك. ستستخرج الـ service container الـ dependencies وتحقنها تلقائيًا عند استدعاء الدالة:

```php
<?php

namespace App\Mcp\Tools;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Handle the tool request.
     */
    public function handle(Request $request, WeatherRepository $weather): Response
    {
        $location = $request->get('location');

        $forecast = $weather->getForecastFor($location);

        // ...
    }
}
```

<a name="tool-annotations"></a>
### توصيفات الأداة

يمكنك تعزيز أدواتك (tool) بـ[توصيفات (annotation)](https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations) لتزويد عملاء (client) الذكاء الاصطناعي بـ metadata إضافي. تساعد هذه التوصيفات الـ AI models على فهم سلوك الأداة وقدراتها. وتُضاف التوصيفات إلى الأدوات عبر سمات (attribute) PHP:

```php
<?php

namespace App\Mcp\Tools;

use Laravel\Mcp\Server\Tools\Annotations\IsIdempotent;
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Laravel\Mcp\Server\Tool;

#[IsIdempotent]
#[IsReadOnly]
class CurrentWeatherTool extends Tool
{
    //
}
```

تشمل التوصيفات المتاحة:

<div class="overflow-auto">

| التوصيف            | النوع       | الوصف                                                                                              |
| ------------------ | ----------- | -------------------------------------------------------------------------------------------------- |
| `#[IsReadOnly]`    | قيمة منطقية | يدل على أن الأداة لا تعدّل بيئتها.                                                                 |
| `#[IsDestructive]` | قيمة منطقية | يدل على أن الأداة قد تجري تحديثات مدمّرة (ولا يكون له معنى إلا إذا لم تكن الأداة للقراءة فقط).     |
| `#[IsIdempotent]`  | قيمة منطقية | يدل على أن تكرار الاستدعاء بالوسائط نفسها لا يحدث أثرًا إضافيًا (عندما لا تكون الأداة للقراءة فقط). |
| `#[IsOpenWorld]`   | قيمة منطقية | يدل على أن الأداة قد تتفاعل مع كيانات خارجية.                                                       |

</div>

يمكن تحديد قيم التوصيفات صراحةً باستخدام وسائط (argument) منطقية:

```php
use Laravel\Mcp\Server\Tools\Annotations\IsReadOnly;
use Laravel\Mcp\Server\Tools\Annotations\IsDestructive;
use Laravel\Mcp\Server\Tools\Annotations\IsOpenWorld;
use Laravel\Mcp\Server\Tools\Annotations\IsIdempotent;
use Laravel\Mcp\Server\Tool;

#[IsReadOnly(true)]
#[IsDestructive(false)]
#[IsOpenWorld(false)]
#[IsIdempotent(true)]
class CurrentWeatherTool extends Tool
{
    //
}
```

<a name="conditional-tool-registration"></a>
### التسجيل الشرطي للأدوات

يمكنك تسجيل الأدوات (tool) بصورة شرطية وقت التشغيل (runtime) بتنفيذ (implement) الدالة `shouldRegister` في صنف (class) الأداة. تتيح لك هذه الدالة تحديد ما إذا كان ينبغي أن تكون الأداة متاحة بناءً على حالة (state) التطبيق أو الإعدادات أو معاملات (parameter) الطلب (request):

```php
<?php

namespace App\Mcp\Tools;

use Laravel\Mcp\Request;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Determine if the tool should be registered.
     */
    public function shouldRegister(Request $request): bool
    {
        return $request?->user()?->subscribed() ?? false;
    }
}
```

عندما تُرجع الدالة `shouldRegister` الخاصة بأداة ما القيمة `false`، لن تظهر الأداة في قائمة الأدوات المتاحة، ولن يتمكن عملاء (client) الذكاء الاصطناعي من استدعائها.

<a name="tool-responses"></a>
### استجابات الأداة

يجب أن تُرجع الأدوات (tool) نسخة (instance) من `Laravel\Mcp\Response`. يوفّر الصنف (class) Response عدة دوال تسهّل إنشاء أنواع مختلفة من الاستجابات (response):

للاستجابات النصية البسيطة، استخدم الدالة `text`:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the tool request.
 */
public function handle(Request $request): Response
{
    // ...

    return Response::text('Weather Summary: Sunny, 72°F');
}
```

للإشارة إلى حدوث خطأ أثناء تنفيذ الأداة، استخدم الدالة `error`:

```php
return Response::error('Unable to fetch weather data. Please try again.');
```

لإرجاع محتوى صورة أو صوت، استخدم الدالتين `image` و`audio`:

```php
return Response::image(file_get_contents(storage_path('weather/radar.png')), 'image/png');

return Response::audio(file_get_contents(storage_path('weather/alert.mp3')), 'audio/mp3');
```

يمكنك أيضًا تحميل محتوى الصور والصوت مباشرةً من الـ disk الخاص بنظام الملفات في Laravel باستخدام الدالة `fromStorage`. وسيُكتشف نوع MIME تلقائيًا من الملف:

```php
return Response::fromStorage('weather/radar.png');
```

وإذا لزم الأمر، يمكنك تحديد الـ disk بعينه أو تجاوز (override) نوع MIME:

```php
return Response::fromStorage('weather/radar.png', disk: 's3');

return Response::fromStorage('weather/radar.png', mimeType: 'image/webp');
```

<a name="multiple-content-responses"></a>
#### استجابات متعددة المحتوى

يمكن للأدوات (tool) إرجاع عدة أجزاء من المحتوى بإرجاع مصفوفة (array) من نسخ (instance) `Response`:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the tool request.
 *
 * @return array<int, \Laravel\Mcp\Response>
 */
public function handle(Request $request): array
{
    // ...

    return [
        Response::text('Weather Summary: Sunny, 72°F'),
        Response::text("**Detailed Forecast**\n- Morning: 65°F\n- Afternoon: 78°F\n- Evening: 70°F")
    ];
}
```

<a name="embedded-resource-responses"></a>
#### استجابات الموارد المضمَّنة

يمكن للأدوات (tool) والـ prompts تضمين محتويات مورد (resource) مباشرةً في استجابتها (response) باستخدام الدالة `embeddedResource`. يؤخذ URI ونوع MIME والتوصيفات (annotation) والمحتويات من الدالة `handle` الخاصة بالمورد، فيتلقى عميل (client) الذكاء الاصطناعي المحتويات نفسها التي كان سيتلقاها عند قراءة المورد، دون إرسال طلب (request) منفصل:

```php
return Response::embeddedResource(WeatherGuidelinesResource::class);
```

عند تضمين [الـ resource template](#resource-templates)، مرّر متغيرات (variable) الـ template وسيطًا (argument) ثانيًا. ويمكنك أيضًا تجاوز (override) توصيفات المورد باستخدام الوسيط `annotations`:

```php
return Response::embeddedResource(UserFileResource::class, ['userId' => 42, 'fileId' => 'notes.md']);

return Response::embeddedResource(WeatherGuidelinesResource::class, annotations: ['priority' => 0.9]);
```

ولتضمين محتوى نصي أو ثنائي (blob) لا ينتمي إلى صنف (class) مورد، سلسل الدالة `asResource` على استجابة `text` أو `blob`، مع تقديم URI ونوع MIME اختياري:

```php
return Response::text($report)->asResource('file:///reports/weather.md', 'text/markdown');

return Response::blob($radar)->asResource('file:///images/radar.png', 'image/png');
```

<a name="structured-responses"></a>
#### الاستجابات المنظّمة

يمكن للأدوات (tool) إرجاع [محتوى منظّم](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#structured-content) باستخدام الدالة `structured`. يوفّر ذلك بيانات قابلة للتحليل البرمجي لعملاء (client) الذكاء الاصطناعي، مع الحفاظ على التوافق مع الإصدارات السابقة عبر تمثيل نصي مشفّر بصيغة JSON:

```php
return Response::structured([
    'temperature' => 22.5,
    'conditions' => 'Partly cloudy',
    'humidity' => 65,
]);
```

وإذا احتجت إلى تقديم نص مخصص إلى جانب المحتوى المنظّم، فاستخدم الدالة `withStructuredContent` على الـ response factory:

```php
return Response::make(
    Response::text('Weather is 22.5°C and sunny')
)->withStructuredContent([
    'temperature' => 22.5,
    'conditions' => 'Sunny',
]);
```

<a name="streaming-responses"></a>
#### استجابات الـ streaming

للعمليات طويلة التشغيل أو لعمل streaming للبيانات في الزمن الفعلي، يمكن للأدوات (tool) إرجاع [مولّد (generator)](https://www.php.net/manual/en/language.generators.overview.php) من الدالة `handle`. يتيح ذلك إرسال تحديثات وسيطة إلى العميل (client) قبل الاستجابة (response) النهائية:

```php
<?php

namespace App\Mcp\Tools;

use Generator;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class CurrentWeatherTool extends Tool
{
    /**
     * Handle the tool request.
     *
     * @return \Generator<int, \Laravel\Mcp\Response>
     */
    public function handle(Request $request): Generator
    {
        $locations = $request->array('locations');

        foreach ($locations as $index => $location) {
            yield Response::notification('processing/progress', [
                'current' => $index + 1,
                'total' => count($locations),
                'location' => $location,
            ]);

            yield Response::text($this->forecastFor($location));
        }
    }
}
```

عند استخدام الخوادم (server) القائمة على الويب، تفتح استجابات الـ streaming تلقائيًا stream من نوع SSE (أحداث يرسلها الخادم، Server-Sent Events)، فترسل كل رسالة يُنتجها المولّد (yield) إلى العميل بوصفها حدثًا (event).

ولإرسال إشعارات التقدّم القياسية في MCP (`notifications/progress`)، استخدم yield مع `Response::progress` من المولّد. يمكنك تقديم قيمة التقدّم الحالية مع الوسيطين (argument) الاختياريين `total` و`message`:

```php
<?php

namespace App\Mcp\Tools;

use Generator;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Tool;

class ImportFilesTool extends Tool
{
    /**
     * Handle the tool request.
     *
     * @return \Generator<int, \Laravel\Mcp\Response>
     */
    public function handle(Request $request): Generator
    {
        $files = $request->array('files');

        foreach ($files as $index => $file) {
            yield Response::progress(
                $index + 1,
                total: count($files),
                message: "Importing {$file}...",
            );

            $this->import($file);
        }

        yield Response::text('All files imported.');
    }
}
```

يُلحق الخادم تلقائيًا الحقل `_meta.progressToken` الخاص بالطلب (request) بكل إشعار تقدّم. وإذا لم يُضمّن العميل `progressToken` في الطلب، فلا تُرسَل إشعارات التقدّم.

<a name="prompts"></a>
## الـ prompts

تتيح [الـ prompts](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts) لخادمك (server) مشاركة الـ prompt templates القابلة لإعادة الاستخدام التي يمكن لعملاء (client) الذكاء الاصطناعي استخدامها للتفاعل مع الـ models اللغوية. وهي توفّر طريقة موحّدة لهيكلة الـ queries والتفاعلات الشائعة.

<a name="creating-prompts"></a>
### إنشاء الـ prompts

لإنشاء prompt، نفّذ أمر Artisan `make:mcp-prompt`:

```shell
php artisan make:mcp-prompt DescribeWeatherPrompt
```

بعد إنشاء الـ prompt، سجّله في الخاصية `$prompts` الخاصة بخادمك (server):

```php
<?php

namespace App\Mcp\Servers;

use App\Mcp\Prompts\DescribeWeatherPrompt;
use Laravel\Mcp\Server;

class WeatherServer extends Server
{
    /**
     * The prompts registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Prompt>>
     */
    protected array $prompts = [
        DescribeWeatherPrompt::class,
    ];
}
```

<a name="prompt-name-title-and-description"></a>
#### اسم الـ prompt وعنوانه ووصفه

افتراضيًا، يُشتق اسم الـ prompt وعنوانه من اسم الصنف (class). فمثلًا سيكون اسم `DescribeWeatherPrompt` هو `describe-weather-prompt` وعنوانه `Describe Weather Prompt`. يمكنك تخصيص هذه القيم باستخدام السمتين `Name` و`Title`:

```php
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Title;

#[Name('weather-assistant')]
#[Title('Weather Assistant Prompt')]
class DescribeWeatherPrompt extends Prompt
{
    // ...
}
```

لا تُولَّد أوصاف الـ prompts تلقائيًا. ينبغي أن تقدّم دائمًا وصفًا ذا معنى باستخدام السمة `Description`:

```php
use Laravel\Mcp\Server\Attributes\Description;

#[Description('Generates a natural-language explanation of the weather for a given location.')]
class DescribeWeatherPrompt extends Prompt
{
    //
}
```

> [!NOTE]
> الوصف جزء أساسي من الـ metadata للـ prompt، لأنه يساعد الـ AI models على فهم متى وكيف تحصل على أفضل استفادة منه.

<a name="prompt-arguments"></a>
### وسائط الـ prompt

يمكن للـ prompts تعريف وسائط (argument) تتيح لعملاء (client) الذكاء الاصطناعي تخصيص الـ prompt template بقيم محددة. استخدم الدالة `arguments` لتعريف الوسائط التي يقبلها الـ prompt:

```php
<?php

namespace App\Mcp\Prompts;

use Laravel\Mcp\Server\Prompt;
use Laravel\Mcp\Server\Prompts\Argument;

class DescribeWeatherPrompt extends Prompt
{
    /**
     * Get the prompt's arguments.
     *
     * @return array<int, \Laravel\Mcp\Server\Prompts\Argument>
     */
    public function arguments(): array
    {
        return [
            new Argument(
                name: 'tone',
                description: 'The tone to use in the weather description (e.g., formal, casual, humorous).',
                required: true,
            ),
        ];
    }
}
```

<a name="validating-prompt-arguments"></a>
### التحقق من صحة وسائط الـ prompt

يجري التحقق من صحة وسائط (argument) الـ prompt تلقائيًا بناءً على تعريفها، لكنك قد ترغب أيضًا في فرض قواعد تحقق (validation) أكثر تعقيدًا.

يتكامل Laravel MCP بسلاسة مع [ميزات التحقق من الصحة](/docs/{{version}}/validation) في Laravel. يمكنك التحقق من صحة وسائط الـ prompt الواردة داخل الدالة `handle` في الـ prompt الخاص بك:

```php
<?php

namespace App\Mcp\Prompts;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Prompt;

class DescribeWeatherPrompt extends Prompt
{
    /**
     * Handle the prompt request.
     */
    public function handle(Request $request): Response
    {
        $validated = $request->validate([
            'tone' => 'required|string|max:50',
        ]);

        $tone = $validated['tone'];

        // Generate the prompt response using the given tone...
    }
}
```

عند فشل التحقق، سيتصرف عملاء (client) الذكاء الاصطناعي بناءً على رسائل الخطأ التي تقدّمها. ولذلك من الضروري أن تكون رسائل الخطأ واضحة وتبيّن ما ينبغي فعله:

```php
$validated = $request->validate([
    'tone' => ['required','string','max:50'],
],[
    'tone.*' => 'You must specify a tone for the weather description. Examples include "formal", "casual", or "humorous".',
]);
```

<a name="prompt-dependency-injection"></a>
### حقن الـ dependencies في الـ prompt

تُستخدم [الـ service container](/docs/{{version}}/container) في Laravel لاستخراج جميع الـ prompts. ونتيجة لذلك، يمكنك تحديد نوع (type-hint) أي dependencies يحتاج إليها الـ prompt في الـ constructor. وستُستخرج الـ dependencies المعلنة وتُحقن في نسخة (instance) الـ prompt تلقائيًا:

```php
<?php

namespace App\Mcp\Prompts;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Server\Prompt;

class DescribeWeatherPrompt extends Prompt
{
    /**
     * Create a new prompt instance.
     */
    public function __construct(
        protected WeatherRepository $weather,
    ) {}

    //
}
```

إضافةً إلى الحقن عبر الـ constructor، يمكنك أيضًا تحديد نوع الـ dependencies في الدالة `handle` في الـ prompt. ستستخرج الـ service container الـ dependencies وتحقنها تلقائيًا عند استدعاء الدالة:

```php
<?php

namespace App\Mcp\Prompts;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Prompt;

class DescribeWeatherPrompt extends Prompt
{
    /**
     * Handle the prompt request.
     */
    public function handle(Request $request, WeatherRepository $weather): Response
    {
        $isAvailable = $weather->isServiceAvailable();

        // ...
    }
}
```

<a name="conditional-prompt-registration"></a>
### التسجيل الشرطي للـ prompts

يمكنك تسجيل الـ prompts بصورة شرطية وقت التشغيل (runtime) بتنفيذ (implement) الدالة `shouldRegister` في صنف (class) الـ prompt. تتيح لك هذه الدالة تحديد ما إذا كان ينبغي أن يكون الـ prompt متاحًا بناءً على حالة (state) التطبيق أو الإعدادات أو معاملات (parameter) الطلب (request):

```php
<?php

namespace App\Mcp\Prompts;

use Laravel\Mcp\Request;
use Laravel\Mcp\Server\Prompt;

class CurrentWeatherPrompt extends Prompt
{
    /**
     * Determine if the prompt should be registered.
     */
    public function shouldRegister(Request $request): bool
    {
        return $request?->user()?->subscribed() ?? false;
    }
}
```

عندما تُرجع الدالة `shouldRegister` الخاصة بـ prompt ما القيمة `false`، لن يظهر في قائمة الـ prompts المتاحة، ولن يتمكن عملاء (client) الذكاء الاصطناعي من استدعائه.

<a name="prompt-responses"></a>
### استجابات الـ prompt

قد تُرجع الـ prompts استجابة `Laravel\Mcp\Response` واحدة أو مجموعة قابلة للتكرار (iterable) من نسخ (instance) `Laravel\Mcp\Response`. تغلّف هذه الاستجابات (response) المحتوى الذي سيُرسل إلى عميل (client) الذكاء الاصطناعي:

```php
<?php

namespace App\Mcp\Prompts;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Prompt;

class DescribeWeatherPrompt extends Prompt
{
    /**
     * Handle the prompt request.
     *
     * @return array<int, \Laravel\Mcp\Response>
     */
    public function handle(Request $request): array
    {
        $tone = $request->string('tone');

        $systemMessage = "You are a helpful weather assistant. Please provide a weather description in a {$tone} tone.";

        $userMessage = "What is the current weather like in New York City?";

        return [
            Response::text($systemMessage)->asAssistant(),
            Response::text($userMessage),
        ];
    }
}
```

يمكنك استخدام الدالة `asAssistant()` للإشارة إلى أن رسالة الاستجابة ينبغي أن تُعامل على أنها صادرة عن مساعد الذكاء الاصطناعي، بينما تُعامل الرسائل العادية على أنها مدخلات من المستخدم.

<a name="resources"></a>
## الموارد

تتيح [الموارد (resource)](https://modelcontextprotocol.io/specification/2026-07-28/server/resources) لخادمك (server) عرض بيانات ومحتوى يمكن لعملاء (client) الذكاء الاصطناعي قراءتها واستخدامها سياقًا عند التفاعل مع الـ models اللغوية. وهي توفّر طريقة لمشاركة معلومات ثابتة أو ديناميكية، مثل التوثيق أو الإعدادات أو أي بيانات تساعد في توجيه استجابات (response) الذكاء الاصطناعي.

<a name="creating-resources"></a>
## إنشاء الموارد

لإنشاء مورد (resource)، نفّذ أمر Artisan `make:mcp-resource`:

```shell
php artisan make:mcp-resource WeatherGuidelinesResource
```

بعد إنشاء المورد، سجّله في الخاصية `$resources` الخاصة بخادمك (server):

```php
<?php

namespace App\Mcp\Servers;

use App\Mcp\Resources\WeatherGuidelinesResource;
use Laravel\Mcp\Server;

class WeatherServer extends Server
{
    /**
     * The resources registered with this MCP server.
     *
     * @var array<int, class-string<\Laravel\Mcp\Server\Resource>>
     */
    protected array $resources = [
        WeatherGuidelinesResource::class,
    ];
}
```

<a name="resource-name-title-and-description"></a>
#### اسم المورد وعنوانه ووصفه

افتراضيًا، يُشتق اسم المورد وعنوانه من اسم الصنف (class). فمثلًا سيكون اسم `WeatherGuidelinesResource` هو `weather-guidelines-resource` وعنوانه `Weather Guidelines Resource`. يمكنك تخصيص هذه القيم باستخدام السمتين `Name` و`Title`:

```php
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Title;

#[Name('weather-api-docs')]
#[Title('Weather API Documentation')]
class WeatherGuidelinesResource extends Resource
{
    // ...
}
```

لا تُولَّد أوصاف الموارد تلقائيًا. ينبغي أن تقدّم دائمًا وصفًا ذا معنى باستخدام السمة `Description`:

```php
use Laravel\Mcp\Server\Attributes\Description;

#[Description('Comprehensive guidelines for using the Weather API.')]
class WeatherGuidelinesResource extends Resource
{
    //
}
```

> [!NOTE]
> الوصف جزء أساسي من الـ metadata للمورد، لأنه يساعد الـ AI models على فهم متى وكيف تستخدمه بفعالية.

<a name="resource-templates"></a>
### الـ templates للموارد

تتيح [الـ templates للموارد](https://modelcontextprotocol.io/specification/2026-07-28/server/resources#resource-templates) لخادمك (server) عرض موارد (resource) ديناميكية تطابق أنماط URI التي تحتوي على متغيرات (variable). فبدلًا من تعريف URI ثابت لكل مورد، يمكنك إنشاء مورد واحد يعالج أكثر من URI بناءً على نمط الـ template.

<a name="creating-resource-templates"></a>
#### إنشاء الـ templates للموارد

لإنشاء template لمورد (resource)، نفّذ (implement) الواجهة (interface) `HasUriTemplate` في صنف (class) المورد، وعرّف الدالة `uriTemplate` التي تُرجع نسخة (instance) من `UriTemplate`:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\MimeType;
use Laravel\Mcp\Server\Contracts\HasUriTemplate;
use Laravel\Mcp\Server\Resource;
use Laravel\Mcp\Support\UriTemplate;

#[Description('Access user files by ID')]
#[MimeType('text/plain')]
class UserFileResource extends Resource implements HasUriTemplate
{
    /**
     * Get the URI template for this resource.
     */
    public function uriTemplate(): UriTemplate
    {
        return new UriTemplate('file://users/{userId}/files/{fileId}');
    }

    /**
     * Handle the resource request.
     */
    public function handle(Request $request): Response
    {
        $userId = $request->get('userId');
        $fileId = $request->get('fileId');

        // Fetch and return the file content...

        return Response::text($content);
    }
}
```

عندما ينفّذ مورد ما الواجهة `HasUriTemplate`، فإنه يُسجَّل بوصفه template لمورد لا موردًا ثابتًا. يمكن حينئذٍ لعملاء (client) الذكاء الاصطناعي طلب (request) الموارد باستخدام أي URI يطابق نمط الـ template، وستُستخرج المتغيرات (variable) من URI تلقائيًا وتصبح متاحة في الدالة `handle` الخاصة بالمورد.

<a name="uri-template-syntax"></a>
#### صياغة الـ URI template

تستخدم الـ URI templates عناصر نائبة محاطة بأقواس معقوصة لتعريف الأجزاء المتغيرة في URI:

```php
new UriTemplate('file://users/{userId}');
new UriTemplate('file://users/{userId}/files/{fileId}');
new UriTemplate('https://api.example.com/{version}/{resource}/{id}');
```

<a name="accessing-template-variables"></a>
#### الوصول إلى متغيرات الـ template

عندما يطابق URI الـ template الخاص بموردك، تُدمج المتغيرات (variable) المستخرجة تلقائيًا في الطلب (request)، ويمكن الوصول إليها باستخدام الدالة `get`:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Contracts\HasUriTemplate;
use Laravel\Mcp\Server\Resource;
use Laravel\Mcp\Support\UriTemplate;

class UserProfileResource extends Resource implements HasUriTemplate
{
    public function uriTemplate(): UriTemplate
    {
        return new UriTemplate('file://users/{userId}/profile');
    }

    public function handle(Request $request): Response
    {
        // Access the extracted variable
        $userId = $request->get('userId');

        // Access the full URI if needed
        $uri = $request->uri();

        // Fetch user profile...

        return Response::text("Profile for user {$userId}");
    }
}
```

يوفّر الكائن (object) `Request` المتغيرات المستخرجة وURI الأصلي المطلوب معًا، مما يمنحك السياق الكامل لمعالجة طلب المورد.

<a name="resource-uri-and-mime-type"></a>
### URI المورد ونوع MIME

يُعرَّف كل مورد (resource) بـ URI فريد، وله نوع MIME مرتبط به يساعد عملاء (client) الذكاء الاصطناعي على فهم صيغة المورد.

افتراضيًا يُولَّد URI المورد استنادًا إلى اسمه، لذا سيكون URI المورد `WeatherGuidelinesResource` هو `file://resources/weather-guidelines-resource`. ونوع MIME الافتراضي هو `text/plain`.

يمكنك تخصيص هذه القيم باستخدام السمتين `Uri` و`MimeType`:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Server\Attributes\MimeType;
use Laravel\Mcp\Server\Attributes\Uri;
use Laravel\Mcp\Server\Resource;

#[Uri('weather://resources/guidelines')]
#[MimeType('application/pdf')]
class WeatherGuidelinesResource extends Resource
{
}
```

يساعد URI ونوع MIME عملاء الذكاء الاصطناعي على تحديد الطريقة المناسبة لمعالجة محتوى المورد وتفسيره.

<a name="resource-request"></a>
### طلب المورد

بخلاف الأدوات (tool) والـ prompts، لا يمكن للموارد (resource) تعريف الـ input schemas أو وسائط (argument). ومع ذلك، يظل بإمكانك التعامل مع كائن (object) الطلب (request) داخل الدالة `handle` الخاصة بالمورد:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Resource;

class WeatherGuidelinesResource extends Resource
{
    /**
     * Handle the resource request.
     */
    public function handle(Request $request): Response
    {
        // ...
    }
}
```

<a name="resource-dependency-injection"></a>
### حقن الـ dependencies في المورد

تُستخدم [الـ service container](/docs/{{version}}/container) في Laravel لاستخراج جميع الموارد (resource). ونتيجة لذلك، يمكنك تحديد نوع (type-hint) أي dependencies يحتاج إليها موردك في الـ constructor. وستُستخرج الـ dependencies المعلنة وتُحقن في نسخة (instance) المورد تلقائيًا:

```php
<?php

namespace App\Mcp\Resources;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Server\Resource;

class WeatherGuidelinesResource extends Resource
{
    /**
     * Create a new resource instance.
     */
    public function __construct(
        protected WeatherRepository $weather,
    ) {}

    // ...
}
```

إضافةً إلى الحقن عبر الـ constructor، يمكنك أيضًا تحديد نوع الـ dependencies في الدالة `handle` الخاصة بموردك. ستستخرج الـ service container الـ dependencies وتحقنها تلقائيًا عند استدعاء الدالة:

```php
<?php

namespace App\Mcp\Resources;

use App\Repositories\WeatherRepository;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Resource;

class WeatherGuidelinesResource extends Resource
{
    /**
     * Handle the resource request.
     */
    public function handle(WeatherRepository $weather): Response
    {
        $guidelines = $weather->guidelines();

        return Response::text($guidelines);
    }
}
```

<a name="resource-annotations"></a>
### توصيفات المورد

يمكنك تعزيز مواردك (resource) بـ[توصيفات (annotation)](https://modelcontextprotocol.io/specification/2026-07-28/schema#annotations) لتزويد عملاء (client) الذكاء الاصطناعي بـ metadata إضافي. وتُضاف التوصيفات إلى الموارد عبر سمات (attribute) PHP:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Enums\Role;
use Laravel\Mcp\Server\Annotations\Audience;
use Laravel\Mcp\Server\Annotations\LastModified;
use Laravel\Mcp\Server\Annotations\Priority;
use Laravel\Mcp\Server\Resource;

#[Audience(Role::User)]
#[LastModified('2025-01-12T15:00:58Z')]
#[Priority(0.9)]
class UserDashboardResource extends Resource
{
    //
}
```

تشمل التوصيفات المتاحة:

<div class="overflow-auto">

| التوصيف           | النوع                  | الوصف                                                                          |
| ----------------- | ---------------------- | ------------------------------------------------------------------------------ |
| `#[Audience]`     | دور أو مصفوفة أدوار    | يحدد الجمهور المقصود (`Role::User` أو `Role::Assistant` أو كليهما).            |
| `#[Priority]`     | عدد عشري               | درجة رقمية بين 0.0 و1.0 تدل على أهمية المورد.                                  |
| `#[LastModified]` | سلسلة نصية             | طابع زمني بصيغة ISO 8601 يبيّن وقت آخر تحديث للمورد.                           |

</div>

<a name="conditional-resource-registration"></a>
### التسجيل الشرطي للموارد

يمكنك تسجيل الموارد (resource) بصورة شرطية وقت التشغيل (runtime) بتنفيذ (implement) الدالة `shouldRegister` في صنف (class) المورد. تتيح لك هذه الدالة تحديد ما إذا كان ينبغي أن يكون المورد متاحًا بناءً على حالة (state) التطبيق أو الإعدادات أو معاملات (parameter) الطلب (request):

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Server\Resource;

class WeatherGuidelinesResource extends Resource
{
    /**
     * Determine if the resource should be registered.
     */
    public function shouldRegister(Request $request): bool
    {
        return $request?->user()?->subscribed() ?? false;
    }
}
```

عندما تُرجع الدالة `shouldRegister` الخاصة بمورد ما القيمة `false`، لن يظهر المورد في قائمة الموارد المتاحة، ولن يتمكن عملاء (client) الذكاء الاصطناعي من الوصول إليه.

<a name="resource-responses"></a>
### استجابات الموارد

يجب أن تُرجع الموارد (resource) نسخة (instance) من `Laravel\Mcp\Response`. يوفّر الصنف (class) Response عدة دوال تسهّل إنشاء أنواع مختلفة من الاستجابات (response):

للمحتوى النصي البسيط، استخدم الدالة `text`:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the resource request.
 */
public function handle(Request $request): Response
{
    // ...

    return Response::text($weatherData);
}
```

<a name="resource-link-responses"></a>
#### استجابات رابط المورد

لإرجاع رابط مورد (resource)، استخدم الدالة `resourceLink` مع تقديم URI والاسم. وعلى خلاف المورد المضمَّن، يُرجع رابط المورد مؤشرًا إلى URI يجلبه عميل (client) الذكاء الاصطناعي بصورة مستقلة:

```php
return Response::resourceLink(
    uri: 'file:///data/report.json',
    name: 'monthly-report',
    mimeType: 'application/json',
);
```

يمكنك أيضًا تمرير صنف (class) مورد مسجَّل أو نسخة (instance) منه، وسيرث تلقائيًا URI الخاص بالمورد واسمه وعنوانه ووصفه ونوع MIME:

```php
return Response::resourceLink(new WeatherForecastResource);
```

<a name="resource-blob-responses"></a>
#### الاستجابات الثنائية

لإرجاع محتوى ثنائي (blob)، استخدم الدالة `blob` مع تقديم المحتوى الثنائي:

```php
return Response::blob(file_get_contents(storage_path('weather/radar.png')));
```

عند إرجاع محتوى ثنائي، يُحدَّد نوع MIME بحسب نوع MIME المضبوط للمورد (resource):

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Server\Attributes\MimeType;
use Laravel\Mcp\Server\Resource;

#[MimeType('image/png')]
class WeatherGuidelinesResource extends Resource
{
    //
}
```

<a name="resource-error-responses"></a>
#### استجابات الخطأ

للإشارة إلى حدوث خطأ أثناء جلب المورد (resource)، استخدم الدالة `error()`:

```php
return Response::error('Unable to fetch weather data for the specified location.');
```

<a name="apps"></a>
## التطبيقات

يدعم Laravel MCP [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview)، وهي امتداد لبروتوكول سياق النموذج (Model Context Protocol) يتيح للأدوات (tool) عمل render لتطبيقات HTML تفاعلية داخل إطارات iframe معزولة (sandboxed) في المضيفات المدعومة. يتيح لك ذلك بناء لوحات معلومات ونماذج إدخال ورسوم بيانية وتجارب غنية أخرى تتجاوز الاستجابات (response) النصية البسيطة.

يتكون تطبيق MCP من جزأين يعملان معًا:

- **مورد تطبيق (app resource)** يُرجع شيفرة HTML المكتفية ذاتيًا لتطبيقك.
- **أداة** مرتبطة بمورد التطبيق عبر السمة `#[RendersApp]`. وعند استدعاء الأداة، يجلب المضيف المورد المرتبط ويعمل render له.

<a name="creating-app-resources"></a>
### إنشاء موارد التطبيقات

يمكنك إنشاء مورد (resource) تطبيق باستخدام أمر Artisan `make:mcp-app-resource`:

```shell
php artisan make:mcp-app-resource WeatherDashboardApp
```

ينشئ هذا الأمر ملفين: صنف (class) PHP في `app/Mcp/Resources`، والـ Blade view في `resources/views/mcp`. ويُستنتج اسم الـ view تلقائيًا من اسم الصنف. فمثلًا يقابل `WeatherDashboardApp` الـ view `mcp.weather-dashboard-app`:

```php
<?php

namespace App\Mcp\Resources;

use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\AppMeta;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\AppResource;

#[Description('An interactive weather dashboard.')]
#[AppMeta]
class WeatherDashboardApp extends AppResource
{
    /**
     * Handle the app resource request.
     */
    public function handle(Request $request): Response
    {
        return Response::view('mcp.weather-dashboard-app', [
            'title' => $this->title(),
        ]);
    }
}
```

يوسّع `AppResource` الصنف الأساسي `Resource`، ويضبط تلقائيًا مخطط URI `ui://` ونوع MIME `text/html;profile=mcp-app` اللذين تتطلبهما مواصفات MCP Apps. وكما هو الحال مع أي مورد آخر، يجب تسجيله في المصفوفة `$resources` الخاصة بخادمك (server).

يستخدم الـ Blade view المولَّد الـ component `<x-mcp::app>`، الذي يعمل render لمستند HTML كاملًا مع الـ MCP SDK من جهة العميل (client) مضمَّنًا وجاهزًا للاستخدام:

```blade
<x-mcp::app :title="$title">
    <x-slot:head>
        <script type="module">
        createMcpApp(async (app) => {
            document.getElementById('run-btn').addEventListener('click', async () => {
                const result = await app.callServerTool('get-weather-data', {});
                document.getElementById('output').textContent = result.content[0]?.text ?? '';
            });
        });
        </script>
    </x-slot:head>

    <div id="app">
        <button id="run-btn">Refresh</button>
        <p id="output"></p>
    </div>
</x-mcp::app>
```

المتغير العام `createMcpApp` يوفّره الـ SDK المضمَّن، وهو يتولى ربط iframe بالخادم وتطبيق مظهر المضيف، ويوفّر الـ helpers مثل `callServerTool` و`sendMessage` و`openLink` والـ callbacks للأحداث (event). وللاطلاع على الـ API الكامل من جهة العميل، راجع [مواصفات MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview).

<a name="rendering-apps-from-tools"></a>
### عمل render للتطبيقات من الأدوات

لعرض مورد (resource) تطبيق، اربط به أداة (tool) باستخدام السمة `#[RendersApp]`. وعند استدعاء الأداة، يضمّن Laravel MCP URI الخاص بالمورد في الـ metadata الخاص بالأداة، فيتمكن المضيف من عمل render للتطبيق في iframe معزول:

```php
<?php

namespace App\Mcp\Tools;

use App\Mcp\Resources\WeatherDashboardApp;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\RendersApp;
use Laravel\Mcp\Server\Tool;

#[RendersApp(resource: WeatherDashboardApp::class)]
class ShowWeatherDashboard extends Tool
{
    /**
     * Handle the tool request.
     */
    public function handle(Request $request): Response
    {
        return Response::text('Weather dashboard loaded.');
    }
}
```

يعلن Laravel MCP تلقائيًا عن الامتداد `io.modelcontextprotocol/ui` ضمن قدرة `extensions` في الخادم (server) متى سُجّل أي `AppResource`، فلا حاجة إلى أي إعداد إضافي للخادم.

<a name="app-tool-visibility"></a>
### ظهور أدوات التطبيق

يمكن لكل أداة (tool) تستخدم `#[RendersApp]` أن تحدد من يحق له استدعاءها عبر الوسيط (argument) `visibility`. وهذا مفيد لعرض أدوات خاصة بالتطبيق فقط تستدعيها واجهة المستخدم لتحميل البيانات أو تحديثها، دون أن تكون هذه الأدوات ظاهرة للـ model:

```php
use Laravel\Mcp\Server\Attributes\RendersApp;
use Laravel\Mcp\Server\Ui\Enums\Visibility;

#[RendersApp(resource: WeatherDashboardApp::class, visibility: [Visibility::App])]
class GetWeatherData extends Tool
{
    // ...
}
```

للـ enum `Visibility` حالتان هما `Model` و`App`، والقيمة الافتراضية هي الحالتان معًا. استخدم `[Visibility::App]` لإجراءات الـ backend التي تستدعيها واجهة المستخدم مباشرةً، أو `[Visibility::Model]` لجعل الأداة غير متاحة لواجهة المستخدم.

<a name="app-configuration"></a>
### إعداد التطبيق

تضبط السمة `#[AppMeta]` على مورد (resource) تطبيقك سياسة أمان المحتوى (Content Security Policy) الخاصة بـ iframe، وصلاحيات (permission) المتصفح، وأي سكربتات مكتبات ينبغي تضمينها في وسم `<head>` الخاص بالـ view:

```php
use Laravel\Mcp\Server\Attributes\AppMeta;
use Laravel\Mcp\Server\Ui\Enums\Library;
use Laravel\Mcp\Server\Ui\Enums\Permission;

#[AppMeta(
    connectDomains: ['https://api.weather.com'],
    permissions: [Permission::Geolocation],
    libraries: [Library::Tailwind, Library::Alpine],
)]
class WeatherDashboardApp extends AppResource
{
    // ...
}
```

يتضمن الـ enum `Library` سكربتات CDN مهيأة مسبقًا لمكتبات الـ frontend الشائعة، مثل `Library::Tailwind` و`Library::Alpine`، وتُدمج مصادر CDN الخاصة بها تلقائيًا في الـ CSP. ويشمل الـ enum `Permission` صلاحيات المتصفح مثل `Camera` و`Microphone` و`Geolocation` و`ClipboardWrite`.

وللإعدادات المحسوبة أو الديناميكية، تجاوز (override) الدالة `appMeta` في موردك مستخدمًا المنشئات السلسة (fluent) `AppMeta` و`Csp` و`Permissions` من مساحة الأسماء (namespace) `Laravel\Mcp\Server\Ui`.

<a name="building-apps-with-boost"></a>
### بناء التطبيقات باستخدام Boost

يتضمن Laravel MCP مرجع مهارة (skill) مخصصًا في [Boost](/docs/{{version}}/boost) لبناء تطبيقات MCP. وإذا كنت قد ثبّتّ [Laravel Boost](/docs/{{version}}/boost)، فيمكن للـ AI coding agent لديك استدعاء المهارة `mcp-development` وطلب إنشاء هيكل مورد (resource) تطبيق والـ Blade view وأداة (tool) مرتبطة لك.

وللاطلاع على المرجع الكامل للبروتوكول، بما في ذلك الـ API الكامل من جهة العميل (client) وتفاصيل الـ schema، راجع [توثيق MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) الرسمي.

<a name="skills"></a>
## المهارات

يدعم Laravel MCP تقديم [Agent Skills](https://agentskills.io/specification) عبر [امتداد MCP Skills](https://skills.extensions.modelcontextprotocol.io/specification/beta/skills) (`io.modelcontextprotocol/skills`). يكتشف العملاء (client) المهارات عبر `skills/list` و`skills/get`، ويقرؤون ملفاتها عبر `resources/read`.

توجد كل مهارة في مجلد يحتوي على ملف `SKILL.md` ذي مقدمة بصيغة YAML (frontmatter) فيها `name` المطابق لاسم المجلد، و`description`، إضافةً إلى أي ملفات داعمة:

```markdown
---
name: release-checklist
description: Prepare a release using the bundled checklist.
---

# Release Checklist

Read [the checklist](references/checklist.md) before preparing a release.
```

يمكنك تسجيل مجلدات المهارات مباشرةً في خادمك (server) باستخدام الخاصية `$skills`. تُحلّ المسارات النسبية انطلاقًا من `resource_path()`، ويؤدي تعريف `$skills` إلى الإعلان تلقائيًا عن امتداد المهارات وقدرة `resources`:

```php
use App\Mcp\Skills\ReleaseChecklist;
use Laravel\Mcp\Server;

class ProjectServer extends Server
{
    protected array $skills = [
        'skills/house-style',
        ReleaseChecklist::class,
    ];
}
```

وعندما تحتاج المهارة إلى تسجيل شرطي أو URI مخصص، أنشئ هيكل صنف `Skill` وملف `SKILL.md` باستخدام أمر Artisan `make:mcp-skill`:

```shell
php artisan make:mcp-skill ReleaseChecklist
```

يمكنك تعريف الدالة `shouldRegister` (وتُستخرج عبر الـ service container) لإخفاء المهارة من جميع الـ endpoints الخاصة بالمهارات والموارد عندما تُرجع القيمة `false`، واستخدام السمة `#[Uri]` لتخصيص URI الخاص بها (وهو افتراضيًا `skill://{name}/SKILL.md`):

```php
<?php

namespace App\Mcp\Skills;

use Laravel\Mcp\Request;
use Laravel\Mcp\Server\Attributes\Uri;
use Laravel\Mcp\Server\Skill;

#[Uri('skill://engineering/release-checklist/SKILL.md')]
class ReleaseChecklist extends Skill
{
    public function path(): string
    {
        return 'skills/release-checklist';
    }

    public function shouldRegister(Request $request): bool
    {
        return $request->user()?->can('prepare-releases') ?? false;
    }
}
```

لا يظهر في `resources/list` سوى الملف `SKILL.md`، بينما يمكن قراءة جميع الملفات الداعمة في المجلد عبر `resources/read`. وتُتخطى الملفات التي تبدأ بنقطة والروابط الرمزية، ولا يجوز أن تتجاوز المهارة الواحدة 512 ملفًا و16 MiB.

وإذا لم تكن مهاراتك مخزّنة على الـ disk، كأن تكون مخزّنة في قاعدة بياناتك، فيمكنك تعريفها من محتوياتها باستخدام الدالة `Skill::make`. تُولَّد مقدمة `SKILL.md` من الاسم والوصف المعطيين، وتكون مفاتيح المصفوفة `files` هي مسارات الملفات الداعمة داخل المهارة. ولأن الخاصية `$skills` تُقرأ بعد تشغيل الدالة `boot` في خادمك، يمكنك بناء القائمة لكل طلب (request):

```php
use App\Models\SkillRecord;
use Laravel\Mcp\Server;
use Laravel\Mcp\Server\Skill;

class ProjectServer extends Server
{
    /**
     * Bootstrap the server.
     */
    protected function boot(): void
    {
        $this->skills = SkillRecord::all()
            ->map(fn (SkillRecord $record) => Skill::make(
                name: $record->name,
                description: $record->description,
                instructions: $record->instructions,
                files: [
                    'references/checklist.md' => $record->checklist,
                ],
            ))
            ->all();
    }
}
```

تُقدَّم المهارات المعرّفة باستخدام `Skill::make` على العنوان `skill://{name}/SKILL.md`، وتتبع قواعد التسمية والحدود نفسها المطبقة على مجلدات المهارات.

<a name="metadata"></a>
## الـ metadata

يدعم Laravel MCP أيضًا الحقل `_meta` كما هو معرَّف في [مواصفات MCP](https://modelcontextprotocol.io/specification/2026-07-28/basic#_meta)، وهو مطلوب لدى بعض عملاء MCP أو التكاملات. ويمكن تطبيق الـ metadata على جميع العناصر الأساسية (primitive) في MCP، بما فيها الأدوات (tool) والموارد (resource) والـ prompts، وعلى استجاباتها (response) أيضًا.

يمكنك إرفاق metadata بمحتوى استجابة بعينه باستخدام الدالة `withMeta`:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the tool request.
 */
public function handle(Request $request): Response
{
    return Response::text('The weather is sunny.')
        ->withMeta(['source' => 'weather-api', 'cached' => true]);
}
```

وللـ metadata على مستوى النتيجة التي تنطبق على غلاف الاستجابة كله، غلّف استجاباتك بـ `Response::make` واستدعِ `withMeta` على نسخة (instance) من الـ response factory المُرجَعة:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\ResponseFactory;

/**
 * Handle the tool request.
 */
public function handle(Request $request): ResponseFactory
{
    return Response::make(
        Response::text('The weather is sunny.')
    )->withMeta(['request_id' => '12345']);
}
```

ولإرفاق metadata بالأداة أو المورد أو الـ prompt نفسه، عرّف الخاصية `$meta` في الصنف (class):

```php
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Tool;

#[Description('Fetches the current weather forecast.')]
class CurrentWeatherTool extends Tool
{
    protected ?array $meta = [
        'version' => '2.0',
        'author' => 'Weather Team',
    ];

    // ...
}
```

<a name="icons"></a>
## الأيقونات

يمكن لعملاء (client) MCP عرض أيقونات لخادمك (server) ولعناصره الأساسية (primitive). يمكنك التصريح بالأيقونات على خادم أو أداة (tool) أو مورد (resource) أو الـ prompt باستخدام السمة `Icon`:

```php
use Laravel\Mcp\Enums\IconTheme;
use Laravel\Mcp\Server\Attributes\Icon;

#[Icon('mcp/server.png', mimeType: 'image/png', sizes: ['48x48'])]
#[Icon('mcp/server-dark.svg', theme: IconTheme::Dark)]
class WeatherServer extends Server
{
    // ...
}
```

السمة `Icon` قابلة للتكرار، لذا يمكنك التصريح بعدة أيقونات لتوفير أحجام مختلفة أو نسخ للمظهرين الفاتح والداكن.

وبدلًا من ذلك، يمكنك تعريف الأيقونات برمجيًا بتجاوز (override) الدالة `icons`، وهو مفيد عندما تعتمد الأيقونة على ظروف وقت التشغيل (runtime):

```php
use Laravel\Mcp\Schema\Icon;

class CurrentWeatherTool extends Tool
{
    /**
     * Get the tool's icons.
     *
     * @return array<int, Icon>
     */
    public function icons(): array
    {
        return [
            Icon::from('mcp/tool.png', mimeType: 'image/png'),
        ];
    }
}
```

تُدمج الأيقونات المعرّفة عبر السمة (attribute) والدالة `icons` تلقائيًا. وتُحلّ مسارات الأيقونات كما يلي:

<div class="content-list" markdown="1">

- تُستخدم المسارات التي تحتوي على مخطط URI، مثل `https:` أو `data:`، كما هي.
- تُحوَّل المسارات النسبية إلى رابط URL باستخدام الدالة المساعدة `asset` في Laravel.

</div>

<a name="client-capabilities"></a>
## قدرات العميل

يعلن عملاء MCP عن قدراتهم أثناء التهيئة ويضمّنونها في الطلبات (request). وداخل أي أداة أو prompt أو معالج مورد، يمكنك فحص ما إذا كان العميل (client) المتصل قد صرّح بقدرة معينة باستخدام الدالة `clientSupports` على نسخة (instance) من `Laravel\Mcp\Request`، مع استخدام صيغة النقاط (dot notation) للقدرات المتداخلة:

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the tool request.
 */
public function handle(Request $request): Response
{
    if ($request->clientSupports('sampling.tools')) {
        // ...
    }

    return Response::text('Done.');
}
```

تُقيَّم كائنات (object) القدرات المصرّح بها على شكل مصفوفات (array) (بما في ذلك الكائنات الفارغة مثل `['sampling' => ['tools' => []]]`) على أنها `true`. أما القيم المنطقية للقدرات فتُرجَع كما صُرّح بها، فالمصفوفة `['roots' => ['listChanged' => true]]` تُرجع `true` للمفتاح `roots.listChanged`، بينما تُرجع `['sampling' => ['enabled' => false]]` القيمة `false` للمفتاح `sampling.enabled`.

ولأن معرّفات الامتدادات مثل `io.modelcontextprotocol/ui` تحتوي على نقاط، ينبغي أن تستخدم الدالة `clientSupportsExtension` لمعرفة ما إذا كان العميل قد صرّح بامتداد ما. تقبل هذه الدالة حالة من `Laravel\Mcp\Enums\Extension` أو سلسلة نصية (string) بمعرّف الامتداد:

```php
use Laravel\Mcp\Enums\Extension;

if ($request->clientSupportsExtension(Extension::Ui)) {
    // ...
}

if ($request->clientSupportsExtension('io.modelcontextprotocol/tasks')) {
    // ...
}
```

<a name="authentication"></a>
## المصادقة

كما هو الحال مع الـ routes، يمكنك مصادقة (authentication) خوادم (server) MCP على الويب باستخدام الـ middleware. وإضافة المصادقة إلى خادم MCP تعني أن على المستخدم أن يصادق نفسه قبل استخدام أي قدرة من قدرات الخادم.

يتناول هذا القسم وصول عملاء (client) الذكاء الاصطناعي الخارجيين إلى **خوادم MCP الخاصة بتطبيقك**. أما لربط تطبيقك بخادم MCP تابع لخدمة أخرى باستخدام بيانات اعتماد المستخدم، فراجع [مصادقة العميل](#client-authentication) بدلًا من ذلك.

هناك طريقتان لمصادقة الوصول إلى خادم MCP: مصادقة بسيطة قائمة على الـ tokens عبر [Laravel Sanctum](/docs/{{version}}/sanctum) أو عبر أي token يُمرَّر في الـ header `Authorization` لبروتوكول HTTP. أو يمكنك المصادقة عبر OAuth باستخدام [Laravel Passport](/docs/{{version}}/passport).

<a name="oauth"></a>
### OAuth 2.1

أقوى طريقة لحماية خوادم (server) MCP القائمة على الويب هي استخدام OAuth مع [Laravel Passport](/docs/{{version}}/passport).

عند مصادقة (authentication) خادم MCP عبر OAuth، استدعِ الدالة `Mcp::oauthRoutes` في ملف `routes/ai.php` لتسجيل الـ routes المطلوبة لاكتشاف OAuth2 وتسجيل العملاء (client). ثم طبّق الـ middleware `auth:api` الخاص بـ Passport على الـ route `Mcp::web` في ملف `routes/ai.php`:

```php
use App\Mcp\Servers\WeatherExample;
use Laravel\Mcp\Facades\Mcp;

Mcp::oauthRoutes();

Mcp::web('/mcp/weather', WeatherExample::class)
    ->middleware('auth:api');
```

<a name="new-passport-installation"></a>
#### تثبيت Passport جديد

إذا لم يكن تطبيقك يستخدم Laravel Passport بعد، فاتبع [دليل التثبيت والنشر](/docs/{{version}}/passport#installation) الخاص بـ Passport لإضافته إلى تطبيقك. ينبغي أن يكون لديك model `OAuthenticatable`، وguard جديد للمصادقة (authentication)، ومفاتيح Passport قبل المتابعة.

بعد ذلك، ينبغي أن تنشر الـ view الخاص بالتفويض (authorization) الذي يوفّره Laravel MCP لـ Passport:

```shell
php artisan vendor:publish --tag=mcp-views
```

ثم وجّه Passport لاستخدام هذا الـ view عبر الدالة `Passport::authorizationView`. وعادةً ينبغي استدعاء هذه الدالة في الدالة `boot` الخاصة بالصنف `AppServiceProvider` في تطبيقك:

```php
use Laravel\Passport\Passport;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Passport::authorizationView(function ($parameters) {
        return view('mcp.authorize', $parameters);
    });
}
```

سيُعرض هذا الـ view للمستخدم النهائي أثناء المصادقة ليرفض محاولة مصادقة الـ AI agent أو يوافق عليها.

![مثال على شاشة التفويض](data:image/png;base64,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)

> [!NOTE]
> في هذا السيناريو، نستخدم OAuth بوصفه مجرد طبقة ترجمة إلى الـ model الأساسي القابل للمصادقة. ونتجاهل جوانب كثيرة من OAuth، مثل الـ scopes.

#### استخدام تثبيت Passport موجود

إذا كان تطبيقك يستخدم Laravel Passport بالفعل، فيُفترض أن يعمل Laravel MCP بسلاسة ضمن تثبيت Passport الحالي، لكن scopes مخصصة غير مدعومة حاليًا، لأن OAuth يُستخدم أساسًا بوصفه طبقة ترجمة إلى الـ model الأساسي القابل للمصادقة (authentication).

يضيف Laravel MCP scope واحدًا هو `mcp:use` ويعلن عنه ويستخدمه، وذلك عبر الدالة `Mcp::oauthRoutes` المذكورة أعلاه.

#### Passport مقابل Sanctum

OAuth2.1 هي آلية المصادقة (authentication) الموثّقة في مواصفات بروتوكول سياق النموذج (Model Context Protocol)، وهي الأكثر دعمًا بين عملاء (client) MCP. ولهذا السبب نوصي باستخدام Passport متى أمكن.

وإذا كان تطبيقك يستخدم [Sanctum](/docs/{{version}}/sanctum) بالفعل، فقد تكون إضافة Passport مرهقة. وفي هذه الحالة نوصي باستخدام Sanctum دون Passport إلى أن تظهر لديك حاجة واضحة وضرورية لاستخدام عميل MCP لا يدعم سوى OAuth.

<a name="rate-limiting-oauth-routes"></a>
#### الـ rate limiting على الـ routes الخاصة بـ OAuth

وفقًا لما تتوقعه مواصفات MCP والمعيار RFC 7591، فإن الـ route الخاص بالتسجيل الديناميكي للعملاء (client) الذي يسجّله `Mcp::oauthRoutes` متاح للعموم، مما يسمح لأي عميل MCP بتسجيل نفسه دون مصادقة (authentication). وبما أن كل تسجيل ينشئ عميل OAuth جديدًا في قاعدة بياناتك، ينبغي أن تحمي هذه الـ routes بـ rate limiting يناسب حركة المرور في تطبيقك. ويمكنك ذلك بتسجيل الـ routes داخل route group تطبّق الـ middleware `throttle` في Laravel:

```php
use Illuminate\Support\Facades\Route;
use Laravel\Mcp\Facades\Mcp;

Route::middleware('throttle:10,1')->group(function () {
    Mcp::oauthRoutes();
});
```

وإذا كان عملاء MCP لديك لا يحتاجون إلى تسجيل أنفسهم ديناميكيًا، فيمكنك تعطيل الـ route الخاص بتسجيل العملاء بالكامل بتمرير `false` إلى الوسيط (argument) `registration`:

```php
Mcp::oauthRoutes(registration: false);
```

<a name="sanctum"></a>
### Sanctum

إذا أردت حماية خادم (server) MCP باستخدام [Sanctum](/docs/{{version}}/sanctum)، فأضف ببساطة الـ middleware الخاص بالمصادقة (authentication) في Sanctum إلى خادمك في ملف `routes/ai.php`. ثم تأكد من أن عملاء (client) MCP لديك يرسلون الـ header `Authorization: Bearer <token>` لضمان نجاح المصادقة:

```php
use App\Mcp\Servers\WeatherExample;
use Laravel\Mcp\Facades\Mcp;

Mcp::web('/mcp/demo', WeatherExample::class)
    ->middleware('auth:sanctum');
```

<a name="custom-mcp-authentication"></a>
#### مصادقة MCP مخصصة

إذا كان تطبيقك يصدر API tokens مخصصة خاصة به، فيمكنك مصادقة (authentication) خادم (server) MCP بإسناد أي middleware تريده إلى الـ routes `Mcp::web`. ويمكن للـ middleware المخصص فحص الـ header `Authorization` يدويًا لمصادقة طلب (request) MCP الوارد.

<a name="authorization"></a>
## التفويض

يمكنك الوصول إلى المستخدم المصادَق عليه حاليًا عبر الدالة `$request->user()`، مما يتيح لك إجراء [فحوص التفويض (authorization)](/docs/{{version}}/authorization) داخل أدوات (tool) MCP وموارده (resource):

```php
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;

/**
 * Handle the tool request.
 */
public function handle(Request $request): Response
{
    if (! $request->user()->can('read-weather')) {
        return Response::error('Permission denied.');
    }

    // ...
}
```

وللاطلاع على إرشادات تأمين عملاء (client) MCP وخوادمه (server)، راجع [أفضل ممارسات الأمان](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) في MCP.

<a name="client"></a>
## عميل MCP

إضافةً إلى بناء الخوادم، يتضمن Laravel MCP عميلًا (client) للاتصال بخوادم (server) MCP أخرى، سواء كانت من الجهة نفسها أو من جهات خارجية. يتيح العميل لتطبيقك اكتشاف الأدوات (tool) التي يعرضها خادم MCP واستدعاءها، وهو مفيد خصوصًا لمنح [الـ AI agents](/docs/{{version}}/ai-sdk#mcp-tools) لديك إمكانية الوصول إلى القدرات التي توفّرها خوادم MCP الخارجية.

فعلى سبيل المثال، قد يتصل تطبيق محادثة بخادم MCP الخاص بـ GitHub مستخدمًا الـ token الخاص بكل مستخدم في GitHub، فيتمكن الـ agent الخاص به من الإجابة عن أسئلة حول مستودعات ذلك المستخدم. وفي هذا السيناريو يكون تطبيقك هو عميل MCP؛ ولا تحتاج إلى إنشاء خادم MCP أو تسجيل الـ routes `Mcp::web`.

<a name="client-connecting"></a>
### الاتصال بالخوادم

يمكنك الاتصال بخادم (server) MCP يمكن الوصول إليه عبر HTTP باستخدام الدالة `Client::web`، مع تمرير رابط URL الخاص بالخادم:

```php
use Laravel\Mcp\Client;

$client = Client::web('https://api.githubcopilot.com/mcp/');
```

وللاتصال بخادم MCP محلي يعمل بوصفه أمرًا، استخدم الدالة `Client::local`، مع تقديم الأمر وأي وسائط (argument) لازمة لتشغيل الخادم:

```php
use Laravel\Mcp\Client;

$client = Client::local('php', ['artisan', 'mcp:start']);
```

يتصل العميل (client) بأسلوب lazy، إذ يُنشئ الاتصال تلقائيًا في أول مرة تعرض فيها الأدوات أو تستدعيها. وإذا احتجت إلى إدارة الاتصال يدويًا، فيمكنك استخدام الدوال `connect` و`connected` و`disconnect`:

```php
$client->connect();

if ($client->connected()) {
    $capabilities = $client->capabilities();
    $server = $client->serverInfo();
}

$client->disconnect();
```

يمكنك تخصيص الـ timeout الخاص بالطلب (request) باستخدام الدالة `withTimeout`:

```php
$client = Client::web('https://api.githubcopilot.com/mcp/')->withTimeout(30);
```

<a name="named-clients"></a>
### العملاء المسمّون

بدلًا من إنشاء عميل في كل مرة تحتاج إليه، يمكنك اختياريًا تسجيل عملاء (client) مسمّين قابلين لإعادة الاستخدام. تسمّي الدالة `registerClient` اتصالًا صادرًا؛ ولا تعرض خادم (server) MCP ولا تفوّض مستخدمًا. وعادةً يجري التسجيل في الدالة `boot` الخاصة بـ service provider باستخدام الـ facade `Mcp`:

```php
use Laravel\Mcp\Client;
use Laravel\Mcp\Facades\Mcp;

Mcp::registerClient('github', fn () => Client::web('https://api.githubcopilot.com/mcp/'));
```

وبعد التسجيل، يمكنك استخراج العميل في أي مكان من تطبيقك بالاسم:

```php
use Laravel\Mcp\Facades\Mcp;

$client = Mcp::client('github');
```

يُستخرج العميل المسمّى مرة واحدة لكل طلب (request)، ويقطع الاتصال تلقائيًا في نهاية دورة حياة (lifecycle) الطلب.

<a name="client-authentication"></a>
### مصادقة العميل

<a name="client-bearer-tokens"></a>
#### الـ Bearer tokens

للاتصال بخادم (server) MCP على الويب المحمي بـ Bearer token، استخدم الدالة `withToken`. يمكنك تمرير سلسلة نصية (string) للـ token أو closure يستخرج الـ token بأسلوب lazy:

```php
use Illuminate\Support\Facades\Auth;
use Laravel\Mcp\Client;

$client = Client::web('https://api.githubcopilot.com/mcp/')->withToken(
    config('services.github_mcp.token'),
);

$client = Client::web('https://api.githubcopilot.com/mcp/')->withToken(
    fn () => Auth::user()->github_mcp_token,
);
```

وإذا كنت قد حصلت بالفعل على token مناسب عبر [Socialite](/docs/{{version}}/socialite) أو عبر أي تدفق آخر لربط الحسابات، فمرّر ذلك الـ token إلى `withToken`؛ ولا تحتاج إلى تسجيل الـ routes الخاصة بـ MCP OAuth.

<a name="client-oauth"></a>
#### ربط حسابات المستخدمين عبر OAuth

تخيّل تطبيق محادثة يربط فيه المستخدمون خدمة لإدارة المشاريع، ثم يسألون الـ AI agent أسئلة مثل «ما المهام المتأخرة لدي؟». تعرض خدمة إدارة المشاريع الخارجية خادم (server) MCP محميًا بـ OAuth. وعلى تطبيقك أن يعمل redirect لكل مستخدم إلى شاشة الموافقة في الخدمة، وأن يستبدل موافقته بـ token، ويخزّن ذلك الـ token لاستدعاءات الأدوات (tool) اللاحقة.

يتولى Laravel MCP تدفق ربط الحسابات هذا باستخدام `withOAuth` و`Mcp::oAuthRoutesFor`. أولًا، سجّل عميلًا (client) مسمّى في الـ service provider. تعرّف بيانات اعتماد عميل OAuth تطبيقك لدى الخدمة، بينما يوفّر `withToken` الـ access token المحفوظ للمستخدم المتصل عند استدعاء الأدوات:

```php
use Illuminate\Support\Facades\Auth;
use Laravel\Mcp\Client;
use Laravel\Mcp\Facades\Mcp;

Mcp::registerClient('projects', fn () => Client::web('https://projects.example.com/mcp')
    ->withOAuth(
        clientId: config('services.projects.client_id'),
        clientSecret: config('services.projects.client_secret'),
    )
    ->withToken(fn () => Auth::user()->projects_token));
```

> [!NOTE]
> يمكن حذف الوسيطين (argument) `clientId` و`clientSecret`. وسيستخدم Laravel [Client ID Metadata Document](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration#client-id-metadata-documents) عندما يدعمه خادم التفويض (authorization)، ويرجع إلى [التسجيل الديناميكي للعملاء](https://datatracker.ietf.org/doc/html/rfc7591) مع الخوادم القديمة.

يجب أن يعلن خادم التفويض في الـ metadata الخاص به عن دعمه لطريقة تحدّي الرمز (code challenge) `S256` في PKCE. وسيرفض Laravel محاولة التفويض إذا لم يُعلَن عن دعم PKCE.

بعد ذلك، سجّل الـ routes الخاصة بربط الحسابات في ملف `routes/ai.php`. يتلقى الـ callback اسم العميل و`TokenSet` الناتج، مما يتيح لك حفظ الـ token للمستخدم المسجّل دخوله:

```php
use Illuminate\Support\Facades\Auth;
use Laravel\Mcp\Client\OAuth\TokenSet;
use Laravel\Mcp\Facades\Mcp;

Mcp::oAuthRoutesFor('projects', function (string $client, TokenSet $token) {
    Auth::user()->update([
        'projects_token' => $token->accessToken,
    ]);

    return redirect('/chat');
}, middleware: ['web', 'auth']);
```

تسجّل الدالة `oAuthRoutesFor` ثلاثة routes مسمّاة: route للاتصال (`mcp.oauth.{client}.connect`) يعمل redirect للمستخدم إلى خادم التفويض، وroute لـ callback (`mcp.oauth.{client}.callback`) يستبدل رمز التفويض ويستدعي معالجك، وroute عام لـ Client ID Metadata Document (`mcp.oauth.{client}.client-metadata`).

يستخدم route الاتصال وroute الـ callback الـ middleware group `web` افتراضيًا؛ ويضيف مثال ربط الحسابات أعلاه `auth` لاشتراط مستخدم مسجّل دخوله. ولا يستخدم route الـ metadata هذه الـ middleware لأن خادم التفويض يجب أن يتمكن من جلبه.

ينبغي أن يوجّه زر «ربط خدمة المشاريع» المستخدم إلى route الاتصال:

```php
return redirect()->route('mcp.oauth.projects.connect');
```

يعمل Laravel redirect للمستخدم إلى الخدمة للموافقة على الوصول، ويستبدل رمز التفويض عند عودته، ويستدعي الـ callback لديك. وفي طلبات (request) المحادثة اللاحقة يستخدم العميل المسمّى الـ token المحفوظ. فمثلًا، يمكن للـ [AI SDK agent](/docs/{{version}}/ai-sdk#mcp-tools) عرض أدوات الخدمة:

```php
public function tools(): iterable
{
    return [
        ...Mcp::client('projects')->tools(),
    ];
}
```

خزّن الـ tokens باستخدام [الـ encrypted casts](/docs/{{version}}/eloquent-mutators#encrypted-casting) وأخفِها من الـ serialization الخاص بالـ model. وإذا كانت الخدمة تصدر tokens محدودة الصلاحية، فاحفظ أيضًا الـ refresh token ومعلومات انتهاء الصلاحية من `TokenSet`، وتولَّ التجديد قبل استدعاء الأدوات. وبالنسبة إلى الـ agents التي تعمل في الـ queue، استخرج بيانات الاعتماد من مستخدم تمرّره صراحةً بدلًا من `Auth::user()`.

> [!NOTE]
> يربط `Mcp::oAuthRoutesFor` مستخدميك بخدمة خارجية. أما `Mcp::oauthRoutes` فيتيح لعملاء الذكاء الاصطناعي الخارجيين المصادقة (authentication) على خوادم MCP الخاصة بك باستخدام Passport. ولا تحتاج إلى Passport أو `Mcp::oauthRoutes` في تدفق ربط الحسابات أعلاه.

<a name="client-metadata"></a>
#### الـ metadata الخاص بالعميل

يصف مستند الـ metadata تطبيقك بوصفه عميل (client) OAuth عامًا، ويستخدم قيمة `APP_URL` في تطبيقك لتوليد معرّف العميل ورابط URL للـ callback. ولذلك ينبغي أن تتأكد من ضبط متغير (variable) البيئة `APP_URL` ضبطًا صحيحًا في بيئة الإنتاج. ويمكنك تخصيص الـ route الخاص بالـ metadata وتقديم metadata إضافي باستخدام الوسيطين (argument) `clientMetadataUri` و`clientMetadata`:

```php
use Laravel\Mcp\Client\OAuth\TokenSet;
use Laravel\Mcp\Facades\Mcp;

Mcp::oAuthRoutesFor(
    'projects',
    function (string $client, TokenSet $token) {
        // Store the token...

        return redirect('/dashboard');
    },
    clientMetadataUri: 'oauth/projects/client.json',
    clientMetadata: [
        'client_name' => 'Acme Dashboard',
        'logo_uri' => 'https://acme.com/logo.png',
    ],
);
```

<a name="client-tools"></a>
### الأدوات

يمكنك جلب الأدوات (tool) التي يعرضها خادم (server) MCP باستخدام الدالة `tools`، التي تُرجع الـ collection من الأدوات مفهرسة بأسمائها:

```php
use Laravel\Mcp\Facades\Mcp;

$tools = Mcp::client('github')->tools();

foreach ($tools as $tool) {
    $tool->name;
    $tool->title;
    $tool->description;
    $tool->inputSchema;
}
```

يمرّ العميل (client) تلقائيًا على جميع الأدوات المتاحة صفحةً صفحة. ويمكنك تحديد عدد الأدوات المُرجَعة باستخدام الوسيط (argument) `limit`:

```php
$tools = Mcp::client('github')->tools(limit: 10);
```

لاستدعاء أداة، استخدم الدالة `callTool` مع تمرير اسم الأداة ومصفوفة (array) من الوسائط. وتعرض النسخة (instance) المُرجَعة من `ToolResult` استجابة (response) الأداة:

```php
use Laravel\Mcp\Facades\Mcp;

$result = Mcp::client('github')->callTool('list_issues', [
    'owner' => 'laravel',
    'repo' => 'framework',
]);

$result->text(); // The text content of the response...
(string) $result; // Equivalent to calling text()...
$result->isError; // Whether the tool reported an error...
$result->structuredContent;  // Structured content, if any...
```

وبدلًا من ذلك، يمكنك استدعاء أداة مباشرةً من نسخة أداة مدرجة في القائمة:

```php
$tools = Mcp::client('github')->tools();

$result = $tools['list_issues']->call([
    'owner' => 'laravel',
    'repo' => 'framework',
]);
```

وإذا كنت تبني الـ agents باستخدام [Laravel AI SDK](/docs/{{version}}/ai-sdk)، فيمكنك أيضًا تزويد الـ agent بأدوات من عميل MCP مباشرةً، مما يتيح للـ model استدعاءها أثناء الرد على prompt. راجع قسم [أدوات MCP](/docs/{{version}}/ai-sdk#mcp-tools) في توثيق AI SDK لمزيد من المعلومات.

<a name="client-prompts"></a>
### الـ prompts

يمكنك جلب الـ prompts التي يعرضها خادم (server) MCP باستخدام الدالة `prompts`، التي تُرجع الـ collection من الـ prompts مفهرسة بأسمائها:

```php
use Laravel\Mcp\Facades\Mcp;

$prompts = Mcp::client('github')->prompts();

foreach ($prompts as $prompt) {
    $prompt->name;
    $prompt->title;
    $prompt->description;
    $prompt->arguments;
}
```

يمرّ العميل (client) تلقائيًا على جميع الـ prompts المتاحة صفحةً صفحة. ويمكنك تحديد عدد الـ prompts المُرجَعة باستخدام الوسيط (argument) `limit`:

```php
$prompts = Mcp::client('github')->prompts(limit: 10);
```

لجلب prompt، استخدم الدالة `getPrompt` مع تمرير اسم الـ prompt ومصفوفة (array) من الوسائط. وتعرض النسخة (instance) المُرجَعة من `PromptResult` الرسائل المولَّدة:

```php
use Laravel\Mcp\Facades\Mcp;

$result = Mcp::client('github')->getPrompt('issue_to_fix_workflow', [
    'owner' => 'laravel',
    'repo' => 'framework',
    'title' => 'Fix typo in README',
    'description' => 'The installation section has a typo.',
]);

$result->text(); // The text content of the messages...
(string) $result; // Equivalent to calling text()...
$result->messages; // The raw messages returned by the prompt...
$result->description; // The prompt description, if any...
```

<a name="client-resources"></a>
### الموارد

يمكنك جلب الموارد (resource) التي يعرضها خادم (server) MCP باستخدام الدالة `resources`، التي تُرجع الـ collection من الموارد مفهرسة بحسب URI:

```php
use Laravel\Mcp\Facades\Mcp;

$resources = Mcp::client('github')->resources();

foreach ($resources as $resource) {
    $resource->uri;
    $resource->name;
    $resource->title;
    $resource->description;
    $resource->mimeType;
    $resource->size;
}
```

يمرّ العميل (client) تلقائيًا على جميع الموارد المتاحة صفحةً صفحة. ويمكنك تحديد عدد الموارد المُرجَعة باستخدام الوسيط (argument) `limit`:

```php
$resources = Mcp::client('github')->resources(limit: 10);
```

لقراءة مورد، استخدم الدالة `readResource` مع تمرير URI الخاص بالمورد. وتعرض النسخة (instance) المُرجَعة من `ResourceReadResult` محتوى المورد:

```php
use Laravel\Mcp\Facades\Mcp;

$result = Mcp::client('github')->readResource('repo://laravel/framework/contents/README.md');

$result->content(); // The content of the resource, decoding base64 blobs as needed...
(string) $result; // Equivalent to calling content()...
$result->mimeType(); // The MIME type of the resource, if any...
$result->contents; // The raw contents returned by the resource...
```

<a name="testing-servers"></a>
## اختبار الخوادم

يمكنك اختبار خوادم (server) MCP باستخدام MCP Inspector المدمج أو بكتابة اختبارات وحدة.

<a name="mcp-inspector"></a>
### MCP Inspector

يُعد [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) أداة تفاعلية لاختبار خوادمك (server) MCP وتصحيح أخطائها. استخدمه للاتصال بخادمك والتحقق من المصادقة (authentication) وتجربة الأدوات (tool) والموارد (resource) والـ prompts.

يمكنك تشغيل الـ inspector لأي خادم مسجَّل:

```shell
# Web server...
php artisan mcp:inspector mcp/weather

# Local server named "weather"...
php artisan mcp:inspector weather
```

يشغّل هذا الأمر MCP Inspector ويوفّر إعدادات العميل (client) التي يمكنك نسخها إلى عميل MCP لديك للتأكد من أن كل شيء مضبوط ضبطًا صحيحًا. وإذا كان خادم الويب لديك محميًا بالـ middleware الخاص بالمصادقة، فتأكد من تضمين الـ headers المطلوبة، مثل الـ Bearer token في الـ header `Authorization`، عند الاتصال.

<a name="unit-tests"></a>
### اختبارات الوحدة

يمكنك كتابة اختبارات وحدة لخوادم (server) MCP وأدواتها (tool) ومواردها (resource) والـ prompts.

للبدء، أنشئ حالة اختبار جديدة واستدعِ العنصر الأساسي (primitive) المطلوب على الخادم الذي يسجّله. فمثلًا، لاختبار أداة في `WeatherServer`:

```php tab=Pest
test('tool', function () {
    $response = WeatherServer::tool(CurrentWeatherTool::class, [
        'location' => 'New York City',
        'units' => 'fahrenheit',
    ]);

    $response
        ->assertOk()
        ->assertSee('The current weather in New York City is 72°F and sunny.');
});
```

```php tab=PHPUnit
/**
 * Test a tool.
 */
public function test_tool(): void
{
    $response = WeatherServer::tool(CurrentWeatherTool::class, [
        'location' => 'New York City',
        'units' => 'fahrenheit',
    ]);

    $response
        ->assertOk()
        ->assertSee('The current weather in New York City is 72°F and sunny.');
}
```

وبالمثل، يمكنك اختبار الـ prompts والموارد:

```php
$response = WeatherServer::prompt(...);
$response = WeatherServer::resource(...);
```

يمكنك أيضًا التصرف بصفة مستخدم مصادَق عليه بإضافة الدالة `actingAs` إلى السلسلة قبل استدعاء العنصر الأساسي:

```php
$response = WeatherServer::actingAs($user)->tool(...);
```

ولمحاكاة عميل (client) يعلن عن [قدرات عميل](#client-capabilities) محددة، سلسل الدالة `withClientCapabilities` قبل استدعاء أداة أو prompt أو مورد أو إكمال (completion). وافتراضيًا لا يعلن عميل الاختبار عن أي قدرات:

```php
$response = WeatherServer::withClientCapabilities([
    'sampling' => ['tools' => []],
])->tool(CurrentWeatherTool::class);
```

بعد أن تتلقى الاستجابة (response)، يمكنك استخدام دوال الـ assertions المتنوعة للتحقق من محتوى الاستجابة وحالتها.

يمكنك التأكد من نجاح الاستجابة باستخدام الدالة `assertOk`. تتحقق هذه الدالة من أن الاستجابة لا تحتوي على أي أخطاء:

```php
$response->assertOk();
```

ويمكنك التأكد من أن الاستجابة تحتوي على نص معين باستخدام الدالة `assertSee`:

```php
$response->assertSee('The current weather in New York City is 72°F and sunny.');
```

وبالنسبة إلى الأدوات التي تُرجع [محتوى منظّمًا](#structured-responses)، يمكنك التأكد من الأعداد والقيم عند مسارات محددة وبنية الاستجابة:

```php
$response
    ->assertStructuredContentCount(2, 'data')
    ->assertStructuredContentPath('data.0.location', 'New York City')
    ->assertStructuredContentPaths([
        'data.0.temperature' => 72,
        'data.1.temperature' => 68,
    ])
    ->assertStructuredContentStructure([
        'data' => [
            '*' => ['location', 'temperature'],
        ],
    ]);
```

تدعم المسارات صيغة النقاط. وتقبل الدالة `assertStructuredContentPath` أيضًا closure لتحديد ما إذا كانت القيمة تجتاز اختبار صحة معيّنًا:

```php
$response->assertStructuredContentPath('data.0.temperature', fn (int $temperature): bool => $temperature > 70);
```

تتوفر الـ assertions التالية للمحتوى المنظّم:

| الدالة | الوصف |
| --- | --- |
| `assertExactStructuredContent($data)` | يتأكد من أن المحتوى المنظّم يطابق المصفوفة (array) المعطاة تمامًا. |
| `assertSimilarStructuredContent($data)` | يتأكد من أن المحتوى المنظّم يطابق المصفوفة المعطاة مع تجاهل الترتيب. |
| `assertStructuredContentCount($count, $key = null)` | يتأكد من عدد العناصر، عند مفتاح معيّن اختياريًا. |
| `assertStructuredContentPath($path, $expect)` | يتأكد من القيمة عند مسار معيّن. |
| `assertStructuredContentPaths($paths)` | يتأكد من عدة أزواج من المسار والقيمة. |
| `assertStructuredContentPathCanonicalizing($path, $expect)` | يتأكد من القيم عند مسار معيّن مع تجاهل الترتيب. |
| `assertStructuredContentPathsCanonicalizing($paths)` | يتأكد من عدة أزواج من المسار والقيمة مع تجاهل الترتيب. |
| `assertStructuredContentFragment($data)` | يتأكد من ظهور جزء في أي موضع من المحتوى المنظّم. |
| `assertStructuredContentFragments($data)` | يتأكد من ظهور كل جزء من الأجزاء المعطاة في المحتوى المنظّم. |
| `assertStructuredContentMissing($data)` | يتأكد من عدم ظهور جزء في المحتوى المنظّم. |
| `assertStructuredContentMissingExact($data)` | يتأكد من عدم ظهور جزء مطابق تمامًا في المحتوى المنظّم. |
| `assertStructuredContentMissingPath($path)` | يتأكد من عدم وجود مسار. |
| `assertStructuredContentMissingPaths($paths)` | يتأكد من عدم وجود عدة مسارات. |
| `assertStructuredContentStructure($structure)` | يتأكد من وجود المفاتيح المعطاة، مع السماح بمفاتيح إضافية. |
| `assertExactStructuredContentStructure($structure)` | يتأكد من وجود المفاتيح المعطاة فقط. |
| `assertStructuredContentIsArray($key = null)` | يتأكد من أن المحتوى المنظّم، عند مفتاح معيّن اختياريًا، مصفوفة JSON. |
| `assertStructuredContentIsObject($key = null)` | يتأكد من أن المحتوى المنظّم، عند مفتاح معيّن اختياريًا، كائن (object) JSON. |

يمكنك التأكد من أن الاستجابة تحتوي على خطأ باستخدام الدالة `assertHasErrors`:

```php
$response->assertHasErrors();

$response->assertHasErrors([
    'Something went wrong.',
]);
```

ويمكنك التأكد من أن الاستجابة لا تحتوي على خطأ باستخدام الدالة `assertHasNoErrors`:

```php
$response->assertHasNoErrors();
```

وللتأكد من أن استجابة خطأ JSON-RPC تحمل رمز خطأ محددًا، وعند الحاجة بيانات الخطأ `data`، استخدم الدالة `assertErrorCode`:

```php
$response->assertErrorCode(-32602);

$response->assertErrorCode(-32021, [
    'requiredCapabilities' => ['sampling' => []],
]);
```

يمكنك التأكد من أن الاستجابة تحتوي على metadata معيّن باستخدام الدوال `assertName()` و`assertTitle()` و`assertDescription()`:

```php
$response->assertName('current-weather-tool');
$response->assertTitle('Current Weather Tool');
$response->assertDescription('Fetches the current weather forecast for a specified location.');
```

ويمكنك التأكد من إرسال الإشعارات باستخدام الدالتين `assertSentNotification` و`assertNotificationCount`:

```php
$response->assertSentNotification('processing/progress', [
    'step' => 1,
    'total' => 5,
]);

$response->assertSentNotification('processing/progress', [
    'step' => 2,
    'total' => 5,
]);

$response->assertNotificationCount(5);
```

وبالنسبة إلى الأدوات التي تعمل بـ streaming وتستخدم yield مع `Response::progress`، يمكنك التأكد من إشعارات التقدّم المرسلة باستخدام الدالة `assertSentProgress`:

```php
$response
    ->assertSentProgress(1, total: 2, message: 'Importing report.csv...')
    ->assertSentProgress(2, total: 2);
```

وأخيرًا، إذا أردت فحص محتوى الاستجابة الخام، فيمكنك استخدام الدالتين `dd` أو `dump` لإخراج الاستجابة لأغراض تصحيح الأخطاء:

```php
$response->dd();
$response->dump();
```
