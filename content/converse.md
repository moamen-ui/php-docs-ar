# Laravel Converse

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [Webhooks](#webhooks)
    - [الـ queues](#queues)
    - [حدود المعدل](#rate-limits)
    - [قاعدة البيانات والـ cache والتخزين](#database-and-cache)
- [المنصات](#platforms)
    - [Slack](#slack)
    - [Telegram](#telegram)
    - [GitHub](#github)
    - [Microsoft Teams](#microsoft-teams)
- [تعريف البوتات](#defining-bots)
    - [المحادثة من الطرفية](#chatting-from-the-terminal)
    - [الـ debouncing للرسائل](#debouncing-messages)
    - [الـ middleware](#middleware)
- [الـ AI agents](#ai-agents)
    - [بوتات الـ agent](#agent-bots)
    - [أدوات الـ agent](#agent-tools)
    - [الموافقة على الأدوات](#tool-approvals)
    - [الأدوار المجدولة](#scheduled-turns)
    - [إرسال prompt إلى الـ agents](#prompting-agents)
- [المعالجات](#handlers)
    - [إنشاء المعالجات](#creating-handlers)
    - [أحداث البوت](#bot-events)
    - [ربط حسابات المنصات](#linking-platform-accounts)
    - [الـ subscriptions](#subscriptions)
    - [الرسائل المجمّعة](#batched-messages)
    - [الجمع بين الـ agents والمعالجات](#combining-agents-and-handlers)
- [المحادثات](#threads)
    - [إرسال الرسائل](#sending-messages)
    - [التعديل والحذف والتفاعل](#editing-deleting-and-reacting)
    - [مؤشرات الكتابة](#typing-indicators)
    - [الـ metadata للمحادثة](#thread-metadata)
    - [سجل الرسائل](#message-history)
    - [الـ channels والرسائل المباشرة](#channels-and-direct-messages)
    - [القدرات](#capabilities)
- [البطاقات](#cards)
    - [معالجة النقرات على الأزرار](#handling-button-clicks)
    - [القوائم](#menus)
    - [أزرار الروابط](#link-buttons)
    - [الـ payloads الخام للمنصات](#raw-platform-payloads)
- [المرفقات](#attachments)
- [محادثة الويب](#web-chat)
    - [عمل render للمحادثة](#rendering-the-chat)
    - [تشغيل أدوار الويب](#running-web-turns)
    - [الـ pagination للرسائل](#paginating-messages)
    - [بدء محادثات جديدة](#starting-new-threads)
    - [إرسال الرسائل من المتصفح](#sending-messages-from-the-browser)
    - [إرسال الملفات من المتصفح](#sending-files-from-the-browser)
    - [الموافقة على الأدوات في المتصفح](#approving-tools-in-the-browser)
    - [التفاعل مع المحادثة](#reacting-to-the-chat)
    - [معالجة الأخطاء](#handling-errors)
    - [تحديد مستخدمي الويب](#identifying-web-users)
    - [السماح بالضيوف](#allowing-guests)
    - [بناء محادثتك الخاصة](#building-your-own-chat)
- [الـ drivers المخصصة](#custom-drivers)
- [الـ pruning للمحادثات](#pruning-threads)
- [الاختبار](#testing)
    - [اختبار محادثات الويب](#testing-web-chats)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Converse](https://github.com/laravel/converse) API موحّدًا لبناء بوتات المحادثة التي تتواصل عبر Slack وTelegram وGitHub وMicrosoft Teams وصفحات الويب في تطبيقك. تكتب البوت مرة واحدة، ويتولى Converse التعامل مع webhooks الخاصة بكل منصة ومحادثاتها (thread) وصيغ رسائلها.

فمثلًا، يمكنك بناء بوت دعم يجيب عن الأسئلة في الـ channels الخاصة بفريقك في Slack، ويردّ على مشكلات GitHub الجديدة (issue)، ويتحدث مع العملاء في صفحة المساعدة في تطبيقك. كما يتكامل Converse مع [Laravel AI SDK](/docs/{{version}}/ai-sdk)، فيستطيع الـ AI agent الردّ على رسائل بوتك، بينما يتولى Converse إدارة ذاكرة المحادثة ومؤشرات الكتابة و[الأدوات](#agent-tools) و[الموافقة على الأدوات](#tool-approvals).

إذا كنت تبدأ مشروع agent جديدًا من الصفر، فاطّلع على [Agent Kit](/docs/{{version}}/agent-kit)، الذي يأتي مع Converse وAI SDK مهيّأين مسبقًا.

<a name="installation"></a>
## التثبيت

يتطلب Converse الإصدار 8.4 من PHP أو أحدث. ثبّته في تطبيقك باستخدام Composer:

```shell
composer require laravel/converse
```

بعد ذلك، شغّل أمر Artisan المسمى `converse:install`:

```shell
php artisan converse:install
```

ينشر هذا الأمر الملفين `config/converse.php` و`routes/bot.php` والـ migrations الخاصة بـ Converse وAI SDK. كما يولّد agent باسم `Assistant` في `app/Ai/Agents`، ويسجّله بوتًا باسم `assistant`، ويعرض عليك تشغيل الـ migrations.

أثناء التثبيت، يسألك الأمر عمّا إذا كنت تنوي بناء محادثة ويب. إذا أجبت بنعم، فسيسجّل البوت `assistant` على الاتصال `web`، وفي تطبيق Inertia يستخدم Vue أو React سيهيّئ صفحة المحادثة الموضحة في [دليل محادثة الويب](#web-chat). وإذا أجبت بلا، فسيبقى `assistant` بلا اتصالات بأي منصة إلى أن تضيفها في `routes/bot.php`. يمكنك تخطي هذا السؤال بتمرير الخيار `--without-web`.

يستخدم الـ agent `Assistant` الـ provider الافتراضي في AI SDK، لذا أضف بيانات اعتماد الـ provider، مثل `OPENAI_API_KEY`، إلى ملف `.env`. ولإعداد provider آخر، راجع [دليل إعدادات AI SDK](/docs/{{version}}/ai-sdk#configuration).

بعد تثبيت Converse، يمكنك تجربة البوت `assistant` مباشرة من الطرفية (terminal) عبر `php artisan converse:chat assistant`. وللمزيد عن خيارات المحادثة من الطرفية، راجع [المحادثة من الطرفية](#chatting-from-the-terminal).

> [!WARNING]
> يعالج Converse الرسائل الواردة من منصات المحادثة ومن محادثات الويب على الـ queue لديك، لذا لا تردّ بوتاتك إلا أثناء تشغيل [الـ queue worker](/docs/{{version}}/queues#running-the-queue-worker).

<a name="configuration"></a>
## الإعدادات

يحتفظ Converse بإعداداته في `config/converse.php`. تقرن المصفوفة (array) `connections` فيه كل driver ببيانات اعتماد حساب واحد على منصة واحدة، وتبدأ باتصال واحد لكل منصة مدعومة:

```php
'connections' => [
    'slack' => [
        'driver' => 'slack',
        'bot_token' => env('SLACK_BOT_TOKEN'),
        'webhook_secret' => env('SLACK_WEBHOOK_SECRET'),
    ],

    'telegram' => [
        'driver' => 'telegram',
        'bot_token' => env('TELEGRAM_BOT_TOKEN'),
        'bot_username' => env('TELEGRAM_BOT_USERNAME'),
        'webhook_secret' => env('TELEGRAM_WEBHOOK_SECRET'),
    ],

    'github' => [
        'driver' => 'github',
        'app_id' => env('GITHUB_APP_ID'),
        'private_key' => env('GITHUB_PRIVATE_KEY'),
        'webhook_secret' => env('GITHUB_WEBHOOK_SECRET'),
    ],

    'teams' => [
        'driver' => 'teams',
        'client_id' => env('TEAMS_CLIENT_ID'),
        'client_secret' => env('TEAMS_CLIENT_SECRET'),
        'tenant_id' => env('TEAMS_TENANT_ID'),
    ],

    'web' => [
        'driver' => 'web',
        // ...
    ],
],
```

وبما أن كل اتصال يمثّل حسابًا واحدًا، يمكنك تعريف عدة اتصالات تستخدم الـ driver نفسه، مثل اتصالين بـ Slack لمساحتي عمل مختلفتين. وللتعرّف على خيارات الاتصال `web`، راجع [تشغيل أدوار الويب](#running-web-turns).

<a name="webhooks"></a>
### Webhooks

يستقبل كل بوت webhooks اتصالاته على هذا الرابط:

```text
{APP_URL}/converse/{bot}/{connection}
```

فمثلًا، يستقبل بوت باسم `support` webhooks الخاصة بـ Slack على المسار `/converse/support/slack`. يتحقق Converse من كل webhook واردة ويؤكّد استلامها فورًا، ثم يعالج الحدث (event) على الـ queue لديك.

لا يقبل البوت webhooks إلا للاتصالات [المسجّلة عليه](#defining-bots) في `routes/bot.php`. ويُرجع Converse رمز الحالة `404` لأي webhook تُرسل إلى اتصال غير مسجّل، ومنها طلب (request) التحقق الذي ترسله المنصة. سجّل البوت على اتصاله قبل إعداد المنصة.

<a name="queues"></a>
### الـ queues

يستخدم Converse اتصال الـ queue الافتراضي في تطبيقك واسمه الافتراضي، ما لم تتجاوزهما بالمتغيرين (variable) `CONVERSE_QUEUE_CONNECTION` و`CONVERSE_QUEUE_NAME`:

```ini
CONVERSE_QUEUE_CONNECTION=redis
CONVERSE_QUEUE_NAME=converse
```

تنتهي مهلة الـ jobs في الـ queue التي تردّ على رسائل بوتاتك بعد 60 ثانية افتراضيًا. وإذا كانت الـ agents لديك تستدعي عدة أدوات بطيئة، فارفع هذا الحد باستخدام `CONVERSE_TURN_TIMEOUT`، مع إبقاء قيمة [`retry_after`](/docs/{{version}}/queues#job-expiration) في اتصال الـ queue لديك أعلى من الـ timeout:

```ini
CONVERSE_TURN_TIMEOUT=180
```

تنطبق هذه المهلة أيضًا على أدوار محادثة الويب، كما هو موضح في [تشغيل أدوار الويب](#running-web-turns).

<a name="rate-limits"></a>
### حدود المعدل

عندما تطبّق Slack أو Telegram أو GitHub أو Microsoft Teams rate limiting على طلب (request) API، ينتظر Converse المدة التي تطلبها المنصة قبل إعادة المحاولة. وفي حالة الانتظار القصير، وهو 5 ثوانٍ كحد أقصى افتراضيًا، يوقف Converse الـ job مؤقتًا ويعيد محاولة الطلب ضمن الـ job نفسه. يمكنك ضبط هذا الحد بإضافة `rate_limit_wait` إلى المصفوفة `turns` في `config/converse.php`:

```php
'turns' => [
    // ...
    'rate_limit_wait' => 10,
],
```

وفي حالة الانتظار الأطول، يعيد Converse الـ job إلى [الـ queue](#queues) ليعمل من جديد بعد انقضاء الانتظار، ويعيد إليه كذلك الإجراءات والتفاعلات والأوامر التي طُبّق عليها الـ rate limiting. يحصل كل job على 3 محاولات افتراضيًا، ويمكنك تغييرها عبر `max_attempts` في المصفوفة `turns`. وعند استنفاد المحاولات، يُسقط Converse الدور دون إرسال رسالة فشل. وبما أن الـ queue drivers `sync` و`deferred` و`background` لا تستطيع تأجيل الـ jobs، فإن الـ job الذي طُبّق عليه الـ rate limiting يفشل فورًا على هذه الـ drivers، ويعيد Converse معالجة رسائله عند وصول الرسالة التالية.

يعمل المعالج (handler) الذي تُعاد محاولته من البداية، لذا يعيد إرسال أي رسائل كان قد أرسلها قبل بلوغ حد المعدل. وفي بوت الـ agent، يحفظ Converse الرد المكتمل في الـ cache ويرسله في المحاولة التالية دون إعادة استدعاء الـ agent، ما لم تصل رسالة جديدة في هذه الأثناء.

وخارج الدور، كما في الـ jobs في الـ queue لديك، يرمي الطلب الذي طُبّق عليه الـ rate limiting الاستثناء (exception) `RateLimitedException`. استدعِ `retryAfter` فيه للحصول على عدد الثواني الواجب انتظارها:

```php
use Laravel\Converse\Exceptions\RateLimitedException;

try {
    $thread->send('Your deployment finished.');
} catch (RateLimitedException $exception) {
    $this->release($exception->retryAfter());
}
```

<a name="database-and-cache"></a>
### قاعدة البيانات والـ cache والتخزين

يخزّن Converse المحادثات والرسائل في اتصال قاعدة البيانات الافتراضي في تطبيقك، ويستخدم الـ cache store الافتراضي لديك لقفل كل محادثة أثناء ردّ البوت عليها. ويجب أن يدعم الـ cache store [الـ atomic locks](/docs/{{version}}/cache#atomic-locks)، وإذا شغّلت الـ queue workers على عدة خوادم (server) فيجب أن تشترك جميعها في الـ cache store نفسه. اضبط `CONVERSE_DB_CONNECTION` و`CONVERSE_CACHE_STORE` لاختيار اتصال قاعدة بيانات أو cache store مختلف:

```ini
CONVERSE_DB_CONNECTION=pgsql
CONVERSE_CACHE_STORE=redis
```

يحفظ Converse [الملفات التي يرسلها المستخدمون](#attachments) على الـ disk الافتراضي لنظام الملفات في تطبيقك. وبما أن الـ queue worker يخزّن كل ملف أثناء معالجة الرسالة، وقد يقدّمه خادم الويب لاحقًا إلى المتصفح، فيجب أن تستطيع كلتا العمليتين الوصول إلى الـ disk نفسه. وعندما تعمل الـ queue workers على خوادم منفصلة عن خادم الويب، كما في [Laravel Cloud](https://cloud.laravel.com)، خزّن المرفقات في تخزين كائنات (object) مثل حاوية S3.

<a name="platforms"></a>
## المنصات

يأتي Converse مع drivers لـ Slack وTelegram وGitHub وMicrosoft Teams. تتطلب كل منصة بيانات اعتماد خاصة بها، وترسل webhooks إلى رابط HTTPS عام، مثل نطاق [Laravel Cloud](https://cloud.laravel.com) الخاص بك أو نفق (tunnel) من [Laravel Herd](https://herd.laravel.com) أو [Expose](https://expose.dev) أو [Ngrok](https://ngrok.com/).

شغّل أمر Artisan المسمى `converse:setup` لربط منصة وكتابة بيانات اعتمادها في ملف `.env` المحلي. وإذا كان رابط webhook يشير إلى بيئة منشورة، فانسخ تلك المتغيرات (variable) إلى بيئة الإنتاج أيضًا. يمكنك إعادة تشغيل `converse:setup` كلما تغيّر رابطك، ومرّر الخيار `--bot` عندما تشترك عدة بوتات في اتصال واحد.

<a name="slack"></a>
### Slack

أسرع طريقة لربط بوت Slack هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `slack`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup slack
```

ينشئ الأمر تطبيق Slack (Slack App) باستخدام الـ app configuration token الذي يمكنك توليده ضمن **Your App Configuration Tokens** في [api.slack.com/apps](https://api.slack.com/apps). لا يحفظ Converse هذا الـ token. وبعد أن تثبّت التطبيق وتلصق الـ bot token الخاص به، يكتب الأمر `SLACK_BOT_TOKEN` و`SLACK_WEBHOOK_SECRET` في `.env` ويوجّه التطبيق إلى رابط webhook الخاص بك، فتتحقق منه Slack على الفور.

<a name="configuring-slack-manually"></a>
#### إعداد Slack يدويًا

إذا فضّلت إنشاء تطبيق Slack بنفسك، فتأكد أولًا من أن تطبيقك متاح على رابط HTTPS عام ومن أن بوتك [مسجّل على الاتصال `slack`](#webhooks)، لأن Slack ترسل طلب (request) تحقق بمجرد إنشاء التطبيق. وأثناء التطوير محليًا، اكشف تطبيقك للإنترنت عبر نفق مثل [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) أو [Expose](https://expose.dev) أو [Ngrok](https://ngrok.com/).

افتح [api.slack.com/apps](https://api.slack.com/apps) واضغط **Create New App**، ثم اختر **From a manifest** وحدّد مساحة العمل الخاصة بك. الصق البيان (manifest) التالي، مستبدلًا `support` باسم بوتك، وكل رابط برابط [webhook](#webhooks) الخاص ببوتك:

```json
{
    "display_information": {
        "name": "support"
    },
    "features": {
        "app_home": {
            "home_tab_enabled": false,
            "messages_tab_enabled": true,
            "messages_tab_read_only_enabled": false
        },
        "bot_user": {
            "display_name": "support",
            "always_online": true
        },
        "agent_view": {
            "agent_description": "Answers questions from the support team."
        },
        "slash_commands": [
            {
                "command": "/support",
                "url": "https://example.com/converse/support/slack",
                "description": "Talk to the support bot",
                "should_escape": false
            }
        ]
    },
    "oauth_config": {
        "scopes": {
            "bot": [
                "app_mentions:read",
                "assistant:write",
                "channels:history",
                "channels:read",
                "chat:write",
                "chat:write.public",
                "commands",
                "files:read",
                "files:write",
                "groups:history",
                "groups:read",
                "im:history",
                "im:read",
                "im:write",
                "mpim:history",
                "mpim:read",
                "reactions:read",
                "reactions:write",
                "users:read"
            ]
        },
        "pkce_enabled": false
    },
    "settings": {
        "event_subscriptions": {
            "request_url": "https://example.com/converse/support/slack",
            "bot_events": [
                "app_mention",
                "message.channels",
                "message.groups",
                "message.im",
                "message.mpim",
                "reaction_added",
                "reaction_removed"
            ]
        },
        "interactivity": {
            "is_enabled": true,
            "request_url": "https://example.com/converse/support/slack"
        },
        "org_deploy_enabled": false,
        "socket_mode_enabled": false,
        "token_rotation_enabled": false,
        "is_mcp_enabled": false
    }
}
```

بعد إنشاء تطبيق Slack، ستحذّرك Slack من أن رابط الطلب لم يُتحقَّق منه بعد. وهذا متوقع، لأن Converse يرفض طلب التحقق الذي ترسله Slack إلى أن تضبط سرّ التوقيع (signing secret).

ثبّت تطبيق Slack في مساحة عملك، ثم انسخ «Bot User OAuth Token» من **Install App** و«Signing Secret» من **Basic Information** إلى متغيرات البيئة (environment variable) لديك:

```ini
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_WEBHOOK_SECRET=your-signing-secret
```

أعد نشر تطبيقك، ثم اضغط **Click here to verify** في التحذير الظاهر في صفحة **App Manifest**. ستعيد Slack إرسال تحدّي التحقق، ويؤكد Converse الـ endpoint.

بعد ذلك، ادعُ البوت إلى كل channel ينبغي أن يقرأه بإرسال `/invite @support` في كل channel. أما الرسائل المباشرة فيستقبلها البوت دون دعوة. أعد تثبيت تطبيق Slack في مساحة عملك كلما غيّرت الـ scopes.

لا يردّ بوتك على أمر الشرطة المائلة `/support` الوارد في البيان إلا إذا كان [معالجه](#creating-handlers) ينفّذ (implement) `HandlesCommands`، لأن بوتات الـ agent لا تردّ على أوامر الشرطة المائلة من تلقاء نفسها. وإذا كنت لا تحتاج إلى أوامر الشرطة المائلة، فاحذف الكتلة `slash_commands` من البيان.

<a name="telegram"></a>
### Telegram

أسرع طريقة لربط بوت Telegram هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `telegram`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup telegram
```

يرشدك الأمر خطوة بخطوة إلى إنشاء البوت عبر [@BotFather](https://t.me/botfather)، ويكتب `TELEGRAM_BOT_TOKEN` و`TELEGRAM_BOT_USERNAME` و`TELEGRAM_WEBHOOK_SECRET` في `.env`، ويسجّل رابط webhook الخاص ببوتك لدى Telegram.

<a name="configuring-telegram-manually"></a>
#### إعداد Telegram يدويًا

إذا فضّلت إعداد البوت بنفسك، فأرسل `/newbot` إلى [@BotFather](https://t.me/botfather). أضف إلى `.env` الـ bot token واسم مستخدمه دون الرمز `@` وسرًّا عشوائيًا للـ webhook. تسمح Telegram بالحروف والأرقام والشرطات السفلية والواصلات في السر:

```ini
TELEGRAM_BOT_TOKEN=123456789:your-bot-token
TELEGRAM_BOT_USERNAME=support_bot
TELEGRAM_WEBHOOK_SECRET=your-random-secret
```

بعد ذلك، سجّل لدى Telegram رابط webhook الخاص بالبوت وسرّه، مع استبدال الـ bot token ورابط webhook والسر بقيمك:

```shell
curl -X POST "https://api.telegram.org/bot<your-bot-token>/setWebhook" \
    -d "url=https://example.com/converse/support/telegram" \
    -d "secret_token=<your-webhook-secret>" \
    -d "allowed_updates=[\"message\",\"edited_message\",\"channel_post\",\"edited_channel_post\",\"callback_query\",\"message_reaction\"]"
```

افتراضيًا، يقصر وضع الخصوصية (privacy mode) في Telegram البوت على رسائل المجموعات الموجّهة إليه مباشرة، مثل الأوامر والردود على البوت. ولاستقبال كل رسالة في مجموعة، أرسل `/setprivacy` إلى BotFather واختر «Disable»، ثم أزل البوت من كل مجموعة وأضفه إليها مجددًا. كما لا تسلّم Telegram أحداث (event) التفاعلات (reactions) إلا إلى البوتات المشرفة على المجموعة.

في Telegram، تُعدّ كل محادثة channel. وفي المجموعة التي فُعّلت فيها المواضيع (topic)، يكون كل موضوع محادثة مستقلة. وفيما عدا ذلك، تكون المحادثة كلها محادثة (thread) واحدة.

<a name="github"></a>
### GitHub

في GitHub، المستودع channel، وكل مشكلة (issue) أو طلب دمج (pull request) محادثة، وكل تعليق رسالة. ينشر بوتك التعليقات بصفته تطبيق GitHub (GitHub App).

أسرع طريقة لربط بوت GitHub هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `github`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup github
```

يفتح الأمر صفحة GitHub مملوءة مسبقًا بالصلاحيات (permission) والأحداث (event) ورابط webhook التي يحتاج إليها بوتك. وبعد أن تؤكد على GitHub، يكتب الأمر `GITHUB_APP_ID` و`GITHUB_PRIVATE_KEY` و`GITHUB_WEBHOOK_SECRET` و`GITHUB_CLIENT_ID` و`GITHUB_CLIENT_SECRET` في `.env` ويطبع رابطًا لتثبيت التطبيق.

<a name="configuring-github-manually"></a>
#### إعداد GitHub يدويًا

إذا فضّلت إنشاء تطبيق GitHub بنفسك، فافتح **Settings > Developer settings > GitHub Apps** لمستخدمك أو مؤسستك، واضغط **New GitHub App**، ثم اضبط هذه الإعدادات:

<div class="content-list" markdown="1">

- **Webhook URL**: [رابط webhook](#webhooks) الخاص ببوتك، مثل `https://example.com/converse/support/github`.
- **Webhook secret**: سلسلة نصية (string) عشوائية يستخدمها Converse للتحقق من كل webhook.
- **Repository permissions**: «Read and write» لكل من **Issues** و**Pull requests**، و«Read-only» لـ**Metadata**.
- **Subscribe to events**: **Issues** و**Issue comment** و**Pull request** و**Pull request review comment**.
- **Where can this GitHub App be installed?**: «Any account» إذا كان التطبيق سيخدم حسابات غير حسابك.

</div>

بعد إنشاء التطبيق، انسخ «App ID» واضغط **Generate a private key**. ثبّت التطبيق على المستودعات التي يخدمها بوتك، ثم أضف معرّف التطبيق (App ID) والمفتاح الخاص وسر webhook إلى `.env`. ضع المفتاح بين علامتي اقتباس مزدوجتين ليمتد على عدة أسطر، أو مرّر رابط `file://` يشير إلى ملف المفتاح:

```ini
GITHUB_APP_ID=123456
GITHUB_WEBHOOK_SECRET=your-random-secret
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----
MIIEpAIBAAKCAQEA...
-----END RSA PRIVATE KEY-----"

# Or...
GITHUB_PRIVATE_KEY=file:///path/to/your-app.private-key.pem
```

وللمستودعات المستضافة على GitHub Enterprise Server، أضف الخيار `base_url` برابط API الخاص بالنسخة (instance) لديك إلى الاتصال `github` في `config/converse.php`:

```php
'github' => [
    'driver' => 'github',
    // ...
    'base_url' => 'https://github.example.com/api/v3',
],
```

<a name="github-platform-differences"></a>
#### الاختلافات في منصة GitHub

متن المشكلة أو طلب الدمج هو أول رسالة في محادثته. أما التعليقات على تبويب **Files changed** في طلب الدمج فتشكّل كل منها محادثة منفصلة، فيظهر ردّ بوتك تحت تعليق المراجعة الذي يجيب عنه. ويعدّ Converse كلًّا من `@{slug}` و`@{slug}[bot]` إشارة (mention) إلى البوت، حيث `{slug}` هو الـ slug لتطبيق GitHub الخاص بك.

تعمل GitHub الـ render للتعليقات بصيغة GitHub Flavored Markdown. ينشر Converse السلاسل النصية (string) العادية نصًا حرفيًا، فتُهرَّب محارف Markdown ولا ترسل إشارات `@` إشعارًا لأحد. ولتنسيق تعليق أو الإشارة إلى مستخدم، أرسل [نسخة (instance) من `Markdown`](#sending-messages). كما يعمل Converse render للـ [البطاقات](#cards) بصيغة Markdown، فيحوّل أزرار الروابط إلى روابط، ويحوّل بقية عناصر التحكم إلى تسميات غامقة.

وبما أن GitHub لا تدعم الأزرار التفاعلية، فإن طلبات (request) [الموافقة على الأدوات](#tool-approvals) تطلب من المستخدم الردّ بكلمة مثل `approve` أو `reject`. ويجوز أن يتضمن الرد إشارة إلى البوت، كما في `@support approve`.

وفي GitHub، تُرجع الدالة `id` الخاصة بـ[مستخدم](#bot-events) الحدث (event) اسم دخول المؤلف على GitHub، مثل `taylorotwell`.

يمكن لبوتك إضافة التفاعلات الثمانية التي تدعمها GitHub وإزالتها، وهي تقابل حالات الـ enum `Emoji` التالية: `ThumbsUp` و`ThumbsDown` و`Laugh` و`Thinking` و`Heart` و`Party` و`Rocket` و`Eyes`. لا تسلّم GitHub أحداث التفاعلات إلى بوتك، ومع أن بوتك يستطيع تعديل متن مشكلة أو طلب دمج، فإنه لا يستطيع حذفه. وللاطلاع على الميزات الأخرى التي تدعمها GitHub، راجع جدول [القدرات](#capabilities).

<a name="microsoft-teams"></a>
### Microsoft Teams

في Microsoft Teams، المحادثة الشخصية مع بوتك رسالة مباشرة، والمحادثة الجماعية channel ذات محادثة (thread) واحدة. أما في channel في Teams، فيشكّل كل منشور وردوده محادثة، ولذلك يجيب بوتك في سلسلة الردود التي أُشير إليه فيها.

أسرع طريقة لربط بوت Teams هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `teams`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup teams
```

ستحتاج إلى حساب Microsoft 365 يسمح برفع تطبيقات Teams المخصصة. لا يستطيع الأمر ضبط الـ messaging endpoint للبوت نيابةً عنك، لذا يعرض رابط webhook الخاص بك ويرشدك إلى إنشاء البوت في [Teams Developer Portal](https://dev.teams.microsoft.com/bots). وبعد أن تلصق معرّف البوت وسر العميل (client) ومعرّف المستأجر (tenant ID)، يتحقق الأمر منها عبر Microsoft Entra ويكتب `TEAMS_CLIENT_ID` و`TEAMS_CLIENT_SECRET` و`TEAMS_TENANT_ID` في `.env`.

<a name="configuring-microsoft-teams-manually"></a>
#### إعداد Microsoft Teams يدويًا

إذا فضّلت إعداد البوت بنفسك، فافتح **Tools > Bot management** في [Teams Developer Portal](https://dev.teams.microsoft.com/bots) وأنشئ بوتًا جديدًا. ضمن **Configure**، اختر **HTTPS endpoint** وأدخل [رابط webhook](#webhooks) الخاص ببوتك، مثل `https://example.com/converse/support/teams`. وضمن **Client secrets**، أضف سرًّا وانسخ قيمته. ثم أضف معرّف البوت والسر ومعرّف مستأجر Microsoft Entra لديك إلى `.env`:

```ini
TEAMS_CLIENT_ID=00000000-0000-0000-0000-000000000000
TEAMS_CLIENT_SECRET=your-client-secret
TEAMS_TENANT_ID=00000000-0000-0000-0000-000000000000
```

لمراسلة البوت، أضفه إلى تطبيق Teams ضمن **Apps > App features > Bot** في Developer Portal، ثم اختر **Preview in Teams**.

> [!WARNING]
> عندما تكون قيمة `TEAMS_TENANT_ID` فارغة، يكون البوت متعدد المستأجرين، ويقبل رسائل من أي مؤسسة Microsoft 365 تثبّته. اضبط معرّف المستأجر لقصر البوت على مؤسستك وحدها.

<a name="microsoft-teams-platform-differences"></a>
#### الاختلافات في منصة Microsoft Teams

افتراضيًا، لا ترسل Teams إلى بوتك إلا رسائل الـ channels والمحادثات الجماعية التي تشير إليه. يزيل Converse الإشارة إلى البوت نفسه من نص الرسالة، ويحوّل الإشارات إلى الأشخاص الآخرين إلى `@Name`.

وفي Teams، تُرجع الدالة `id` الخاصة بـ[مستخدم](#bot-events) الحدث (event) معرّف كائن (object) الشخص في Microsoft Entra، أو معرّف مستخدمه في Teams عندما لا ترسل Teams المعرّف الأول. وينشر Converse السلاسل النصية (string) العادية نصًا عاديًا. ولتنسيق رسالة أو الإشارة إلى مستخدم، أرسل [نسخة (instance) من `Markdown`](#sending-messages).

يعمل Converse render للـ [البطاقات](#cards) بصيغة Adaptive Cards، فتعمل الأزرار والقوائم و[الموافقة على الأدوات](#tool-approvals) كما تعمل في Slack. ولا تستطيع بوتات Teams إضافة تفاعلات أو إرسال رسائل مؤقتة (ephemeral)، ولا ينزّل Converse الملفات التي يرسلها المستخدمون على Teams. وللاطلاع على الميزات الأخرى التي تدعمها Teams، راجع جدول [القدرات](#capabilities).

<a name="github-installation-tokens"></a>
#### الـ installation tokens في GitHub

أحيانًا ينبغي أن يتصرف عميل (client) GitHub آخر، مثل خادم (server) MCP الخاص بـ GitHub، بصفته بوتك. وبدلًا من توقيع token تطبيق GitHub بنفسك، يمكنك أن تطلب من الـ driver الخاص بـ GitHub installation access token باستخدام `installationToken`. وبما أن `Converse::connection` قد يُرجع أي driver، فتحقق من أنه `GithubDriver` قبل استدعائه:

```php
use Laravel\Converse\Drivers\Github\GithubDriver;
use Laravel\Converse\Facades\Converse;

$github = Converse::connection('github');

if ($github instanceof GithubDriver) {
    $token = $github->installationToken('laravel/converse');
}
```

افتراضيًا، لا يصل الـ token إلا إلى المستودع الذي تسمّيه، ما يجعل تمريره إلى أدوات الـ agent آمنًا. وإذا كان العميل يحتاج إلى كل مستودع يخدمه تثبيت تطبيق GitHub لديك، فاضبط الوسيط (argument) `scoped` على `false`. عندها يُرجع Converse الـ token نفسه الذي يستخدمه في طلباته (request) الخاصة إلى GitHub:

```php
$token = $github->installationToken('laravel/converse', scoped: false);
```

تنتهي صلاحية الـ installation tokens في GitHub بعد ساعة. يحفظ Converse كل token في الـ cache ويستبدله قبل انتهاء صلاحيته، لذا ينبغي أن تستدعي `installationToken` في كل مرة تحتاج فيها إلى token بدلًا من تخزين القيمة بنفسك.

<a name="defining-bots"></a>
## تعريف البوتات

تسجّل البوتات في `routes/bot.php` عبر الـ facade `Converse`. وقد سجّل تشغيل `converse:install` البوت `assistant` هناك بالفعل:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', Assistant::class)
    ->connections([
        'web',
        // 'slack',
        // 'telegram',
    ]);
```

لكل بوت اسم، واتصال واحد أو أكثر من [الاتصالات](#configuration)، وAI agent أو معالج (handler) يجيب عن الرسائل الواردة:

<div class="content-list" markdown="1">

- **بوت الـ agent** يجيب عن الرسائل عبر [الـ AI agent](#ai-agents)، ويُسجَّل بالدالة `Converse::agent`. اختر بوت الـ agent للمحادثات المفتوحة، مثل الإجابة عن أسئلة الدعم.
- **بوت المعالج (handler bot)** يجيب عن الرسائل عبر صنف (class) [معالج](#handlers) بلغة PHP تكتبه أنت، ويُسجَّل بالدالة `Converse::bot`. اختر بوت المعالج للأوامر وسير العمل المتوقعة، مثل تشغيل عملية نشر عندما يكتب أحدهم `/deploy`.

</div>

ويمكن لبوت الـ agent أن يقترن أيضًا بمعالج لأحداث (event) محددة مثل أوامر الشرطة المائلة. وللتعرّف على كيفية عملهما معًا، راجع [الجمع بين الـ agents والمعالجات](#combining-agents-and-handlers).

ولّد agent بالأمر `php artisan make:bot SupportAgent --agent`، أو معالجًا بالأمر `php artisan make:bot DeployBot`. وللتعرّف على كيفية تخصيص كل صنف، راجع [بوتات الـ agent](#agent-bots) و[إنشاء المعالجات](#creating-handlers). سجّلها في `routes/bot.php` باستخدام `connection` لاسم اتصال واحد أو أكثر، أو `connections` لمصفوفة (array) من الأسماء:

```php
use App\Ai\Agents\SupportAgent;
use App\Bots\DeployBot;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack', 'telegram');

Converse::bot('deploy', DeployBot::class)
    ->connection('slack');
```

تُسمّى كل مرة يجيب فيها البوت عن رسائل جديدة في محادثة «دور» (turn). ويشغّل Converse دورًا واحدًا على الأكثر لكل محادثة في الوقت نفسه.

ولعرض كل بوت مسجّل واتصالاته، شغّل أمر Artisan المسمى `converse:list`:

```shell
php artisan converse:list
```

<a name="chatting-from-the-terminal"></a>
### المحادثة من الطرفية

أثناء بناء بوت، يمكنك التحدث معه محليًا في الطرفية (terminal) باستخدام `converse:chat`:

```shell
php artisan converse:chat support
```

وللتحدث بصفة أحد مستخدمي تطبيقك، مرّر معرّف المستخدم إلى `--user`. يحمّل Converse المستخدم عبر الـ guard المضبوط على الاتصال `web` للبوت، أو الـ guard الافتراضي في تطبيقك، ثم يمرّره عبر [محلّل المستخدمين](#identifying-web-users) إن كنت قد عرّفت واحدًا. وتُرجع الدالة `user` في كل حدث (event) للبوت ذلك المستخدم، ويتلقاه بوت الـ agent في [`$participant`](#agent-bots)، كما في الاتصال `web`:

```shell
php artisan converse:chat support --user=1
```

تعمل المحادثة من الطرفية بصورة متزامنة (synchronous) في الصدفة (shell) لديك، فلا تحتاج إلى منصة محادثة ولا إلى نشر ولا إلى queue worker. وفي بوتات الـ agent، تطبع أيضًا كل استدعاء أداة يجريه الـ agent.

يصل كل سطر تكتبه بوصفه رسالة مباشرة. وإذا كان المعالج ينفّذ `HandlesMentions` دون أن ينفّذ `HandlesDirectMessages` أو `HandlesMessages`، فإن Converse يسلّم رسائل الطرفية إلى `handleMention`، ولذلك يجيب عنها المعالج الذي يولّده `make:bot` دون إعداد مسبق.

تصل الأسطر التي تبدأ بـ`/` بوصفها أوامر شرطة مائلة، باستثناء الأوامر المضمّنة في محادثة الطرفية، ويمكنك عرضها بكتابة `/help`. اكتب `exit` أو اضغط Escape لمغادرة المحادثة. يطبع الأمر معرّف المحادثة لتتمكن من استئناف المحادثة لاحقًا بالخيار `--thread`. وعند استئناف محادثة مستخدم، مرّر معرّف `--user` نفسه الذي بدأت به.

يمكنك حذف اسم البوت عندما يعرّف تطبيقك بوتًا واحدًا فقط. ويمكنك أيضًا تمرير رسالة وسيطًا (argument) ثانيًا لإرسال prompt واحد وطباعة الرد ثم الخروج:

```shell
php artisan converse:chat support "Where is my order?"
```

<a name="debouncing-messages"></a>
### الـ debouncing للرسائل

كثيرًا ما يرسل الناس عدة رسائل قصيرة متتالية بدلًا من فقرة واحدة. استدعِ `debounce` لينتظر Converse بضع ثوانٍ بعد وصول الرسالة قبل بدء الدور، فيجمع الرسائل اللاحقة في الدور نفسه:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->debounce(3);
```

ولتطبيق مهلة تأخير افتراضية على كل بوت، اضبط `CONVERSE_TURN_DEBOUNCE` في `.env`.

<a name="middleware"></a>
### الـ middleware

يتيح لك الـ middleware فحص أحداث (event) البوت الواردة أو تحويلها أو إسقاطها قبل أن يعالجها بوتك. ولّد صنف (class) middleware في `app/Bots/Middleware` بالأمر `make:bot-middleware`:

```shell
php artisan make:bot-middleware EnsureUserIsEmployee
```

استدعِ `$next($event)` لتمرير الحدث إلى بوتك، أو أرجع `null` لإسقاطه:

```php
<?php

namespace App\Bots\Middleware;

use Closure;
use Laravel\Converse\Contracts\BotEvent;

class EnsureUserIsEmployee
{
    /**
     * Handle an incoming bot event.
     */
    public function handle(BotEvent $event, Closure $next): mixed
    {
        if (! in_array($event->user()->id(), config('services.slack.employees', []))) {
            return null;
        }

        return $next($event);
    }
}
```

أرفق الـ middleware ببوت في `routes/bot.php` باستخدام `middleware`، الذي يقبل أسماء الأصناف والـ closures ونسخ (instance) الـ middleware:

```php
use App\Ai\Agents\SupportAgent;
use App\Bots\Middleware\EnsureUserIsEmployee;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->middleware(EnsureUserIsEmployee::class);
```

فمثلًا، لقصر البوت على الرسائل المباشرة، مرّر closure يُسقط كل حدث آخر:

```php
use App\Ai\Agents\SupportAgent;
use Closure;
use Laravel\Converse\Contracts\BotEvent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->middleware(function (BotEvent $event, Closure $next) {
        return $event->isDirectMessage() ? $next($event) : null;
    });
```

عندما [يجمّع](#batched-messages) Converse الرسائل التي تصل أثناء دور جارٍ في الدور التالي، يعمل الـ middleware لديك مرة واحدة لكل رسالة في الـ batch. والرسالة التي يُسقطها الـ middleware تُستبعد من الدور، وتقود الدورَ أحدثُ رسالة اجتازته.

ويعمل الـ middleware أيضًا في الأدوار [المجدولة](#scheduled-turns) و[التي يبدؤها prompt](#prompting-agents)، وفيها يكون المستخدم مجهولًا، لذا ستُسقطها `EnsureUserIsEmployee` أعلاه. تحقق من `$event->isScheduled()` إن أردت السماح بمرور تلك الأدوار.

<a name="ai-agents"></a>
## الـ AI agents

يمكن لأي agent مبني بـ[Laravel AI SDK](/docs/{{version}}/ai-sdk) أن يجيب عن رسائل البوت. يثبّت Converse الـ package الخاص بـ AI SDK بوصفه dependency، وينشر `converse:install` الـ migrations التي تحتاج إليها الـ agents لتخزين سجل المحادثة.

<a name="agent-bots"></a>
### بوتات الـ agent

ينبغي أن يستخدم الـ agent الذي يجيب عن رسائل البوت الـ trait المسمى [`RemembersConversations`](/docs/{{version}}/ai-sdk#remembering-conversations) في AI SDK ليحتفظ بالرسائل السابقة من كل محادثة في سجل محادثته. يولّد تشغيل `make:bot` مع `--agent` agent يستخدم هذا الـ trait بالفعل، أو يمكنك توليد agent بالأمر `make:agent` من AI SDK وإضافة الـ trait بنفسك:

```shell
php artisan make:bot SupportAgent --agent
```

بعد تسجيله عبر `Converse::agent`، يجيب الـ agent عن الإشارات والرسائل المباشرة والرسائل في المحادثات التي عمل البوت فيها subscribe، ويعرض Converse مؤشر كتابة أثناء عمله. وبخلاف بوت المعالج، لا ينتظر بوت الـ agent انتهاء دور جارٍ: فإذا وصلت رسالة جديدة أثناء الدور، يوقف Converse الدور الحالي ويبدأ دورًا جديدًا بكل الرسائل المنتظرة. ولا يلغي إيقاف الدور عملًا نفّذته أداة بالفعل.

في Slack وTelegram و`converse:chat`، لا تجيب بوتات الـ agent عن أوامر الشرطة المائلة. ولمعالجة أوامر الشرطة المائلة، [اقرن الـ agent بمعالج](#combining-agents-and-handlers) ينفّذ `HandlesCommands`. وفي الاتصال `web`، لا تُعامَل الرسالة التي تبدأ بـ`/` أمرَ شرطة مائلة إلا إذا كان معالج البوت ينفّذ `HandlesCommands`. وإلا وصلت إلى الـ agent رسالةً عادية.

افتراضيًا، يعمل بوت الـ agent subscribe في كل محادثة يُشار إليه فيها، فلا تحتاج الردود اللاحقة إلى إشارة أخرى. استدعِ `unsubscribeFromMentions` في `routes/bot.php` لاشتراط الإشارة في كل رسالة:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->unsubscribeFromMentions();
```

إذا احتجت إلى اختيار الـ agent الذي يتولى الدور وقت التشغيل (runtime)، فمرّر closure إلى `Converse::agent`. يمرّر Converse إلى الـ closure المحادثة الحالية `Thread`:

```php
use App\Ai\Agents\ConciergeAgent;
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;

Converse::agent('support', fn (Thread $thread) => $thread->isDirectMessage()
    ? new ConciergeAgent
    : new SupportAgent
)->connection('slack');
```

ويمكن للـ closure أيضًا أن يعرّف المعامل (parameter) `$message` ليتلقى أحدث `BotEvent`، مثلًا لتمرير المرسل إلى الـ agent. وفي الأدوار المجدولة و[التي يبدؤها prompt](#prompting-agents)، يكون ذلك المستخدم مجهولًا:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Contracts\BotEvent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', fn (BotEvent $message) => new SupportAgent($message->user()))
    ->connection('slack');
```

وفي [الاتصال `web`](#web-chat)، أو عند [المحادثة من الطرفية](#chatting-from-the-terminal) مع `--user`، يمكن للـ closure أن يعرّف أيضًا المعامل `$participant` ليتلقى مالك المحادثة. وهو في العادة المستخدم المصادَق عليه في تطبيقك، فيمكنك تمريره إلى الـ agent وأدواته لحصر الـ queries في سجلاته الخاصة:

```php
use App\Ai\Agents\Assistant;
use App\Models\User;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', fn (?User $participant) => new Assistant($participant))
    ->connection('web');
```

> [!WARNING]
> تعمل أدوار الويب على الـ queue، حيث لا يوجد مستخدم مصادَق عليه، لذا يُرجع `auth()->user()` القيمة `null` داخل الـ agent وأدواته. مرّر `$participant` إلى الـ agent بدلًا من ذلك. وتكون قيمة `$participant` هي `null` للـ[ضيوف](#allowing-guests) وفي الاتصالات الأخرى، إلا إذا حادثت البوت من الطرفية بالخيار `--user`.

<a name="agent-tools"></a>
### أدوات الـ agent

يمنح Converse كل بوت agent أدوات مضمّنة للتفاعل مع المحادثة الحالية. وبهذه الأدوات يستطيع الـ agent قراءة سجل المحادثة، والبحث عن المستخدمين والـ channels، وتنزيل المرفقات، وإضافة التفاعلات وإزالتها، وإدارة الـ subscriptions في المحادثات. وتُجمَّع الأدوات بحسب القدرة:

<div class="overflow-auto">

| المجموعة | الأدوات | مفعّلة افتراضيًا |
| --- | --- | --- |
| `threadContext` | `ListMessages`, `ListUsers`, `GetUser`, `GetChannel`, `DownloadAttachment` | نعم |
| `reactions` | `AddReaction`, `RemoveReaction` | نعم |
| `subscriptions` | `Subscribe`, `Unsubscribe` | نعم |
| `messaging` | `SendMessage`, `EditMessage`, `DeleteMessage`, `UpdateStatus` | لا |
| `cards` | `SendCard`, `EditCard` | لا |

</div>

لا يسجّل Converse إلا الأدوات المدعومة في المحادثة الحالية. فمثلًا، لا تُسجَّل أدوات التفاعلات إلا عندما تدعم المنصة [التفاعلات](#capabilities)، ولا تُسجَّل `ListUsers` و`GetChannel` و`Subscribe` و`Unsubscribe` في الرسائل المباشرة. وبما أن محادثة الويب لها مستخدم واحد ولا channel لها، فلا تتلقى الـ agents على الاتصال `web` أيًّا من الأدوات الافتراضية.

ولتعطيل أدوات افتراضية محددة لبوت agent، استدعِ `withoutTools` في `routes/bot.php`:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Ai\Tools\Subscribe;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->withoutTools([Subscribe::class]);
```

المجموعتان `messaging` و`cards` معطّلتان افتراضيًا. ولتفعيلهما، أرجعهما من `tools` في الـ agent لديك باستخدام `Converse::tools()`:

```php
use Laravel\Converse\Facades\Converse;

/**
 * Get the tools available to the agent.
 *
 * @return Tool[]
 */
public function tools(): iterable
{
    return [
        ...Converse::tools()->messaging(),
        ...Converse::tools()->cards(),
    ];
}
```

تتيح أدوات `cards` للـ agent إرسال [بطاقات](#cards) تفاعلية بأزرار. والنقر على أحد هذه الأزرار يبدأ دورًا جديدًا للـ agent. ولمعالجة النقرات على الأزرار بشيفرة PHP الخاصة بك بدلًا من ذلك، [اقرن الـ agent بمعالج](#combining-agents-and-handlers) ينفّذ [`HandlesActions`](#handling-button-clicks). ويظل Converse يعالج أزرار الموافقة على الأدوات تلقائيًا.

وفي Slack، يمكنك أيضًا إرجاع `SendEphemeralMessage` من `tools` في الـ agent لديك لإرسال رد لا يراه إلا المستخدم الذي بدأ الدور. وبخلاف الأدوات المجمّعة، فإن `SendEphemeralMessage` [تتطلب موافقة](#tool-approvals) افتراضيًا. استدعِ `withoutApproval` إذا كان ينبغي للـ agent إرسال رسائل مؤقتة دون أن يسأل:

```php
use Laravel\Converse\Ai\Tools\Slack\SendEphemeralMessage;

/**
 * Get the tools available to the agent.
 *
 * @return Tool[]
 */
public function tools(): iterable
{
    return [
        (new SendEphemeralMessage)->withoutApproval(),
    ];
}
```

تعمل [أدوات AI SDK](/docs/{{version}}/ai-sdk#tools) الخاصة بك إلى جانب أدوات Converse. ولتسجيل أداة مخصصة بشرط يعتمد على المحادثة، أضف الدالة `shouldRegister` إلى الأداة. يمرّر Converse إليها المحادثة الحالية `Thread`، ويحقن أي dependencies أخرى محدَّدة الأنواع (type-hinted) من [الـ service container](/docs/{{version}}/container)، ولا يسجّل الأداة إلا إذا أرجعت الدالة `true`:

```php
use Laravel\Converse\Enums\Capability;
use Laravel\Converse\Thread;

/**
 * Determine if the tool should be registered for the given thread.
 */
public function shouldRegister(Thread $thread): bool
{
    return $thread->supports(Capability::EditMessage);
}
```

لا يستدعي Converse الدالة `shouldRegister` إلا عندما يجيب بوت عن رسالة في محادثة. وإذا أرسلت prompt إلى الـ agent مباشرة، كما في `(new SupportAgent)->prompt('...')`، فإن أداتك المخصصة تُسجَّل دائمًا، بينما تكون المجموعات التي يُرجعها `Converse::tools()` فارغة لأنها تتطلب محادثة نشطة.

<a name="using-the-current-thread-in-tools"></a>
#### استخدام المحادثة الحالية في الأدوات

يمكن لأدواتك المخصصة أيضًا أن تتعامل مع المحادثة الحالية، كأن ترسل بطاقة. استخرج `Laravel\Converse\ThreadContext` من [الـ service container](/docs/{{version}}/container) واستدعِ `thread` فيه، وهو يُرجع `null` عندما ترسل prompt إلى الـ agent مباشرة خارج أي بوت:

```php
use App\Models\Order;
use Laravel\Ai\Tools\Request;
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Cards\Text;
use Laravel\Converse\ThreadContext;
use Stringable;

/**
 * Execute the tool.
 */
public function handle(Request $request): Stringable|string
{
    $thread = app(ThreadContext::class)->thread();

    if ($thread === null) {
        return 'This tool may only be used in a chat.';
    }

    $order = Order::findOrFail($request['order_id']);

    $thread->send(
        Card::make("Order #{$order->id}")
            ->withChildren(Text::make("**Total:** {$order->total}"))
            ->withFallback("Order #{$order->id}"),
    );

    return 'The order card was sent.';
}
```

<a name="tool-approvals"></a>
### الموافقة على الأدوات

كلما استدعى بوت agent أداة [تتطلب موافقة](/docs/{{version}}/ai-sdk#human-tool-approval)، أوقف Converse الدور مؤقتًا وأرسل بطاقة فيها الزران **Approve** و**Reject**. وعندما يستجيب المستخدم، يستأنف Converse الدور. وتعمل أدواتك التي تتطلب موافقة تلقائيًا دون أي إعداد إضافي.

> [!NOTE]
> تتطلب الموافقة على الأدوات agent يستخدم الـ trait `RemembersConversations`.

لا تتطلب مجموعات الأدوات المضمّنة في Converse موافقة افتراضيًا. ولاشتراط الموافقة على أدوات محددة، مرّر أسماء أصنافها (class) إلى `requireApproval` في مجموعة الأدوات:

```php
use Laravel\Converse\Ai\Tools\SendMessage;
use Laravel\Converse\Facades\Converse;

/**
 * Get the tools available to the agent.
 *
 * @return Tool[]
 */
public function tools(): iterable
{
    return [
        ...Converse::tools()->messaging()->requireApproval(SendMessage::class),
    ];
}
```

يشترط استدعاء `requireApproval` دون وسائط (argument) الموافقة على كل أداة في تلك المجموعة تدعم ذلك. أما أدوات `threadContext` والأداة `UpdateStatus` فلا تتطلب موافقة أبدًا.

لا يستطيع الردّ على طلب (request) الموافقة إلا المستخدم الذي بدأت رسالته الدور. وفي الأدوار [المجدولة](#scheduled-turns) و[التي يبدؤها prompt](#prompting-agents)، حيث لم يبدأ الدور أي مستخدم، يستطيع أي شخص في المحادثة الردّ.

يمكن للمستخدمين الردّ بالنقر على زر أو بالرد بكلمة واحدة مثل `yes` أو `approve` أو `no` أو `reject`. وفي المنصات التي لا توجد فيها أزرار، مثل [GitHub](#github-platform-differences)، يكون الردّ بنص هو الخيار الوحيد.

تعرض بطاقة الموافقة جميع وسائط الأداة كاملة. وإذا كانت الوسائط أكبر من أن تعرضها المنصة، يرفض Converse تشغيل الأداة ويُعلم المستخدم في المحادثة بأن الطلب أكبر من أن تمكن مراجعته.

وفي منصات المحادثة، تنتهي صلاحية الموافقات المعلّقة بعد ساعة واحدة افتراضيًا. ولتغيير هذه المدة، أضف `approval_ttl` بالثواني إلى المصفوفة `turns` في `config/converse.php`:

```php
'turns' => [
    // ...
    'approval_ttl' => 7200,
],
```

يعمل Converse dispatch لـ [الحدثين (event)](/docs/{{version}}/events) `ApprovalRequested` و`ApprovalResolved` في منصات المحادثة عند طلب الموافقات والبتّ فيها. سجّل listeners في `boot` من `AppServiceProvider` لتدقيق كل قرار أو تسجيله:

```php
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Log;
use Laravel\Converse\Events\ApprovalResolved;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(function (ApprovalResolved $event) {
        Log::info('Tool approval resolved.', ['approved' => $event->isApproved()]);
    });
}
```

وفي الاتصال `web`، يعرض المتصفح طلبات الموافقة ويرسلها بدلًا من ذلك، ويعمل Converse dispatch للحدثين `WebApprovalRequested` و`WebApprovalResolved`. ولمعالجة الموافقات في الـ frontend لديك، راجع [الموافقة على الأدوات في المتصفح](#approving-tools-in-the-browser).

<a name="scheduled-turns"></a>
### الأدوار المجدولة

يمكن لبوت agent أن يعمل وفق جدول عبر [الـ scheduler](/docs/{{version}}/scheduling) في Laravel. في `routes/bot.php`، استدعِ `schedule` مع prompt واسم اختياري للجدول، واستدعِ `in` لاختيار الوجهة، ثم سلسِل أيًّا من [دوال التكرار في الـ scheduler](/docs/{{version}}/scheduling#schedule-frequency-options):

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->schedule('Summarize yesterday and flag anything unusual.', 'daily-summary')
    ->in('slack', '#general')
    ->weekdays()
    ->dailyAt('09:00');
```

يسمّي الوسيط (argument) الثاني الاختياري الجدول لتتمكن من تشغيله بالأمر `converse:schedule:run`. وبما أن الاسم الافتراضي هو اسم البوت، فأعطِ كل جدول اسمًا فريدًا عندما يعرّف البوت أكثر من جدول.

يقبل `in` معرّف channel أو اسمه مثل `#general`، وفي Slack يقبل أيضًا اسم مستخدم مثل `@taylor` لإرسال رسالة مباشرة. ويمكنك تكرار `in` في السلسلة عدة مرات لاستهداف عدة وجهات، بعد استدعاء `connection`.

وإذا قرر الـ agent أنه لا يوجد ما يُبلَّغ عنه، كأن يُطلب منه نشر عمليات النشر الفاشلة ولا تفشل أي عملية، فلا يرسل Converse أي رسالة. وعندما ينشر الـ agent رسالة، يستطيع المستخدمون الردّ في تلك المحادثة دون الإشارة إلى البوت.

تستخدم الجداول المنطقة الزمنية لتطبيقك افتراضيًا. اضبط `CONVERSE_SCHEDULES_TIMEZONE` في `.env` لتغيير القيمة الافتراضية لكل الجداول، أو سلسِل `timezone` على جدول واحد:

```php
->weekdays()
->dailyAt('09:00')
->timezone('Europe/Lisbon');
```

ولتعطيل كل الأدوار المجدولة، كما في جهازك المحلي، اضبط `CONVERSE_SCHEDULES_ENABLED=false` في `.env`.

اعرض كل جدول مسجّل بالأمر `converse:schedule:list`، أو اعمل dispatch لجدول فورًا إلى الـ queue بالأمر `converse:schedule:run`:

```shell
php artisan converse:schedule:list

php artisan converse:schedule:run support daily-summary
```

> [!NOTE]
> تتطلب الأدوار المجدولة [الـ scheduler](/docs/{{version}}/scheduling#running-the-scheduler) قيد التشغيل والـ queue worker معًا.

<a name="prompting-agents"></a>
### إرسال prompt إلى الـ agents

عندما ينبغي أن يؤدي حدث (event) في تطبيقك إلى بدء دور للـ agent، مثل فشل عملية نشر داخل listener لحدث أو job في الـ queue، فاستدعِ `prompt` على محادثة تحصل عليها من بوت الـ agent. وكما في الأدوار المجدولة، يعمل الدور الذي يبدؤه prompt على الـ queue:

```php
use Laravel\Converse\Facades\Converse;

Converse::bot('support')
    ->thread('slack', '#deployments')
    ->prompt("Deployment {$deployment->id} failed. Find out why and tell the team.");
```

مرّر الوسيط (argument) `key` لجعل الـ prompt مُتماثل الأثر (idempotent). يتجاهل Converse أي prompt لاحق بالمفتاح نفسه في المحادثة نفسها، فيمنع الـ job الذي أُعيدت محاولته من إطلاق أدوار مكررة:

```php
->prompt('Summarize the incident.', key: "incident-{$incident->id}");
```

وبخلاف رسالة المستخدم الواردة، ينتظر الدور الذي يبدؤه prompt انتهاء أي دور نشط في المحادثة بدلًا من مقاطعته. وكما في الأدوار المجدولة، لا ينشر Converse شيئًا إذا قرر الـ agent أنه لا يوجد ما يُبلَّغ عنه.

<a name="handlers"></a>
## المعالجات

تجيب بوتات المعالجات عن الرسائل بشيفرة PHP الخاصة بك بدلًا من AI agent. فمثلًا، قد يشغّل بوت معالج عملية نشر عندما يكتب أحدهم `/deploy`، أو ينشر بطاقة تفاعلية عندما يحتاج طلب إلى مراجعة.

<a name="creating-handlers"></a>
### إنشاء المعالجات

ولّد معالجًا جديدًا في `app/Bots` باستخدام أمر Artisan المسمى `make:bot`:

```shell
php artisan make:bot DeployBot
```

يستخرج Converse المعالجات من [الـ service container](/docs/{{version}}/container)، ولذلك يمكنك تحديد أنواع (type-hint) أي dependencies في الـ constructor. ونفّذ (implement) الـ contract الخاص بكل نوع من الأحداث (event) ينبغي أن يتلقاه معالجك:

```php
<?php

namespace App\Bots;

use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Contracts\HandlesMentions;

class DeployBot implements HandlesMentions
{
    /**
     * Handle a message that mentions the bot.
     */
    public function handleMention(Message $message): void
    {
        $message->thread()->send('Hello, '.($message->user()->name() ?? 'there').'!');
    }
}
```

يوفّر Converse هذه الـ contracts للمعالجات في `Laravel\Converse\Contracts`، مرتبة بحسب ترتيب فحص Converse لها:

<div class="overflow-auto">

| الـ contract | الدالة | ما يتلقاه |
| --- | --- | --- |
| `HandlesDirectMessages` | `handleDirectMessage` | الرسائل المرسلة مباشرة إلى البوت. |
| `HandlesSubscribedMessages` | `handleSubscribedMessage` | الرسائل في [المحادثات التي عمل البوت فيها subscribe](#subscriptions). |
| `HandlesMentions` | `handleMention` | الرسائل التي تشير إلى البوت. |
| `HandlesMessages` | `handleMessage` | أي رسالة أخرى. |
| `HandlesMessageUpdates` | `handleMessageUpdate` | الرسائل المعدّلة. |
| `HandlesMessageDeletions` | `handleMessageDeletion` | الرسائل المحذوفة. |
| `HandlesCommands` | `handleCommand` | أوامر الشرطة المائلة. |
| `HandlesActions` | `handleAction` | النقرات على الأزرار والاختيارات من القوائم. |
| `HandlesReactions` | `handleReaction` | تفاعلات الرموز التعبيرية (emoji). |
| `HandlesFallback` | `handleFallback` | أي حدث لا تعالجه أي دالة أخرى. |

</div>

لا يستدعي Converse إلا أول دالة مطابقة في هذا الجدول، حتى لو طابقت الرسالة عدة contracts، ويتجاهل دائمًا الأحداث التي يطلقها بوتك نفسه.

لا ينفّذ المعالج الذي يولّده `make:bot` سوى `HandlesMentions`. وفي [المحادثة من الطرفية](#chatting-from-the-terminal) و[محادثة الويب](#web-chat)، حيث تكون كل رسالة رسالة مباشرة، يوجّه Converse تلك الرسائل إلى `handleMention` ليعمل المعالج المولَّد دون إعداد مسبق.

<a name="bot-events"></a>
### أحداث البوت

تتلقى كل دالة في المعالج حدثًا (event) من `Laravel\Converse\BotEvents`، مثل الحدث `Message` الذي يُمرَّر إلى `handleMention`. ويوفّر كل حدث الدالة `thread` التي تُرجع [`Thread`](#threads) الخاص بالحدث:

<div class="overflow-auto">

| الحدث | الدوال |
| --- | --- |
| `Message` | `id`, `text`, `user`, `sentAt`, `isMention`, `isDirectMessage`, `isEdited`, `isScheduled`, `attachments`, `batch`, `others`, `addReaction`, `removeReaction` |
| `Command` | `name`, `text`, `user` |
| `Action` | `actionId`, `value`, `messageId`, `user` |
| `Reaction` | `emoji`, `is`, `isAdded`, `messageId`, `user` |
| `MessageUpdated` | `message` |
| `MessageDeleted` | `messageId`, `deletedAt` |

</div>

تُرجع الدالة `user` في الحدث نسخة (instance) من `Laravel\Converse\User` تحوي الدوال `id` و`name` و`username` و`isBot` و`isAnonymous`. وتُرجع `name` و`username` القيمة `null` عندما لا توفّرهما المنصة، وتُرجع `isAnonymous` القيمة `true` للضيوف وللأدوار المجدولة.

وفي الحدث `Command`، يُرجع `name` اسم الأمر دون الشرطة المائلة في أوله:

```php
use App\Jobs\DeployApplication;
use Laravel\Converse\BotEvents\Command;

/**
 * Handle a slash command.
 */
public function handleCommand(Command $command): void
{
    match ($command->name()) {
        'deploy' => DeployApplication::dispatch($command->thread()),
        default => $command->thread()->send("Unknown command [/{$command->name()}]."),
    };
}
```

وبما أن كل منصة تسمّي الرموز التعبيرية بطريقة مختلفة، فقارن التفاعلات بحالات الـ enum `Emoji` باستخدام `is`:

```php
use Laravel\Converse\BotEvents\Reaction;
use Laravel\Converse\Enums\Emoji;

/**
 * Handle an emoji reaction.
 */
public function handleReaction(Reaction $reaction): void
{
    if ($reaction->is(Emoji::ThumbsUp) && $reaction->isAdded()) {
        // ...
    }
}
```

<a name="linking-platform-accounts"></a>
### ربط حسابات المنصات

تعيّن كل منصة معرّف مستخدم خاصًا بها، مثل `U0123456789` في Slack، لذا يكون للشخص نفسه معرّف مختلف في كل منصة. يستطيع Converse ربط كل حساب على منصة بأحد مستخدمي تطبيقك. أولًا، انشر الـ migration الذي يخزّن عمليات الربط ثم شغّله:

```shell
php artisan vendor:publish --tag=converse-account-migrations

php artisan migrate
```

يخزّن الـ migration مستخدم التطبيق في عمود `morphs`. وإذا كانت مفاتيح مستخدميك من نوع (type) UUID أو ULID، فغيّره إلى `uuidMorphs` أو `ulidMorphs` في الـ migration المنشور قبل تنفيذه.

وبمجرد ربط حساب على منصة، تُرجع الدالة `account` في [حدث (event) البوت](#bot-events) مستخدم التطبيق الذي يملكه، أو `null` إذا لم يربط أحد الحساب بعد:

```php
public function handleMessage(Message $message): void
{
    $user = $message->account();

    // ...
}
```

وبما أن الـ closure لبوت الـ agent يقبل [`$participant`](#agent-bots) الخاص بمحادثة الويب و`$message` الوارد معًا، فيمكن لتعريف بوت واحد أن يحدّد مستخدم التطبيق عبر كل الاتصالات:

```php
use App\Ai\Agents\SupportAgent;
use App\Models\User;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', fn (?User $participant, Message $message) => new SupportAgent(
    $participant ?? $message->account(),
))->connection('web', 'slack', 'telegram');
```

<a name="requiring-linked-accounts"></a>
#### اشتراط الحسابات المربوطة

للرد على من ربطوا حساباتهم فقط، أضف [الـ middleware](#middleware) `RequireLinkedAccount` إلى بوتك:

```php
use Laravel\Converse\Accounts\RequireLinkedAccount;

Converse::agent('support', SupportAgent::class)
    ->connection('slack', 'telegram', 'github')
    ->middleware(RequireLinkedAccount::class);
```

يُسقط الـ middleware أحداث (event) الأشخاص الذين لم يربطوا حسابًا، ويرسل إليهم رابطًا بدلًا من ذلك. ومن يفتح الرابط يصبح مالك الحساب على المنصة، لذا لا يرسل الـ middleware الرابط إلا حيث يراه المرسل وحده: في الرسالة المباشرة التي كتب منها المستخدم، أو رسالةً مؤقتة في Slack، أو رسالةً مباشرة في Telegram. وعندما لا يستطيع البوت مراسلة مستخدم Telegram أولًا، فإنه يطلب منه أن يرسل إليه رسالة مباشرة. وإلى أن يربط المستخدم حسابه، يواصل البوت عرض الرابط نفسه. أما أحداث البوتات الأخرى والـ channels في Telegram فلا يمكن ربطها، لذا يُسقطها الـ middleware دون إرسال رابط. ولا ينطبق الـ middleware على محادثة الويب ولا على الطرفية، حيث تحدد [إعدادات الـ guard الخاص بالاتصال والضيوف](#web-chat) من يحق له المحادثة، وتُرجع الدالة `account` القيمة `null` فيهما.

يفتح الرابط صفحة تأكيد في تطبيقك، خلف الـ middleware `web` و`auth`. وكما في [Laravel Fortify](/docs/{{version}}/fortify)، لا يأتي Converse بهذه الصفحة، لذا ينبغي أن تخبره بكيفية عمل render لها باستخدام `linkAccountView`، وعادةً في `boot` في `AppServiceProvider` بتطبيقك. يتلقى الـ closure كائن `PendingLink` يصف الحساب على المنصة:

```php
use Laravel\Converse\Accounts\PendingLink;
use Laravel\Converse\Facades\Converse;

Converse::linkAccountView(fn (PendingLink $link) => view('accounts.link', [
    'platform' => $link->platform(),
    'handle' => $link->user()->username() ?? $link->user()->id(),
    'action' => $link->url(),
]));
```

ينبغي أن تطلب الصفحة من المستخدم المسجَّل دخوله التأكيد، وأن ترسل طلب (request) `POST` إلى `url` الخاص بالرابط. فقد يرسل أحدهم إلى مستخدم رابطه الخاص ويطلب منه فتحه، وسيتيح التأكيد حينئذٍ لحساب المحادثة الخاص بذلك الشخص أن يتصرف بصفة المستخدم. لذا ينبغي أن تذكر الصفحة اسم المنصة ومعرّف الحساب (handle)، وتطلب من المستخدم المتابعة فقط إذا كان هو من طلب الرابط من البوت. وقد تُزوَّر الأسماء المعروضة، فاعرض المعرّف لا الاسم:

```blade
<form method="POST" action="{{ $action }}">
    @csrf

    <p>Connect the {{ $platform }} account <strong>{{ $handle }}</strong> to your account?</p>

    <p>Only continue if you asked the bot for this link yourself.</p>

    <button type="submit">Connect</button>
</form>
```

بعد أن يؤكد المستخدم، يربط Converse الحساب ويعمل dispatch للحدث `Laravel\Converse\Events\AccountLinked` ويعمل redirect للمتصفح إلى `/`، مع إضافة اسم الاتصال إلى الـ session بوصفه flash data باسم `converse.linked`. ثم يخبر البوت المستخدم بأن الحساب متصل، ويجيب عن الرسالة التي أرسلها المستخدم قبل الربط، فلا يحتاج إلى إرسالها مجددًا. ويمكنك تغيير مسار الـ redirect والـ middleware الذي يحمي هذه الـ routes وعدد الثواني التي يبقى فيها الرابط صالحًا في القسم `accounts` من ملف الإعدادات `config/converse.php`.

وفي GitHub، كل تعليق عام، لذا ينشر البوت بدلًا من ذلك رابطًا يسجّل دخول المستخدم عبر GitHub. وتسجيل الدخول يثبت من يملك حساب GitHub، فلا يستطيع غريب يفتح الرابط إلا ربط حسابه هو. ولدعم ذلك، أضف معرّف العميل (client ID) وسر العميل (client secret) الخاصين بتطبيق GitHub إلى ملف `.env`، وأضف `https://example.com/converse/accounts/github/callback` بوصفه callback URL للتطبيق. ويفعل الأمر `converse:setup` الأمرين لك عند إنشاء التطبيق. أما إذا كان التطبيق موجودًا مسبقًا، فولّد سر عميل وأضف الـ callback URL في إعدادات التطبيق على GitHub، وإذا كنت قد نشرت ملف الإعدادات `config/converse.php` فأضف الخيارين `client_id` و`client_secret` إلى اتصاله `github`:

```ini
GITHUB_CLIENT_ID=Iv1.0123456789abcdef
GITHUB_CLIENT_SECRET=your-client-secret
```

قد تتغير أسماء الدخول في GitHub، وقد يحصل مستخدم جديد لاحقًا على اسم دخول تخلّى عنه شخص آخر. ولهذا السبب يربط Converse كل حساب GitHub بمعرّفه الرقمي، الذي يقرؤه من webhook كل تعليق، فلا ينتقل الربط مع اسم الدخول إلى مالك جديد.

<a name="linking-accounts-from-your-application"></a>
#### ربط الحسابات من تطبيقك

يمكن للمستخدمين أيضًا بدء الربط من تطبيقك، كما في صفحة الإعدادات. تنشئ الدالة `linkCode` رمزًا قصير العمر للمستخدم والاتصال المحدَّدين:

```php
use Laravel\Converse\Facades\Converse;

$code = Converse::linkCode($request->user(), 'telegram');

$code->code(); // link-...
$code->url();  // https://t.me/your_bot?start=link-...
```

وعندما يرسل المستخدم الرمز إلى بوتك في رسالة مباشرة، يربط Converse حسابه على المنصة بمستخدمك ويردّ بأن الحساب متصل. ومن يرسل الرمز أولًا يُربط حسابه، لذا ينبغي أن تعرضه للمستخدم المسجَّل دخوله وحده. ويعمل كل رمز مرة واحدة فقط، ويتوقف عن العمل فورًا الرمز الذي يُنشر في channel أو مجموعة يستطيع البوت قراءتها. ولا ينقل الرمز أبدًا حسابًا على منصة مربوطًا بالفعل بمستخدم آخر، لذا على ذلك المستخدم إلغاء الربط أولًا. وفي Telegram، تُرجع الدالة `url` رابطًا يفتح محادثة مع بوتك ويرسل الرمز نيابةً عن المستخدم. وفي GitHub، تُرجع الرابط الذي يسجّل دخول المستخدم عبر GitHub. وفي Slack، تُرجع `url` القيمة `null`، لذا ينبغي أن تعرض الرمز وتطلب من المستخدم إرساله إلى بوتك في رسالة مباشرة.

ولربط حساب أو البحث عنه أو إلغاء ربطه بنفسك، استخدم `linkAccount` و`linkedAccount` و`unlinkAccount`. وتُخزَّن كل عملية ربط في صورة الـ model `Laravel\Converse\Models\LinkedAccount`، لذا يمكنك إضافة علاقة (relationship) إلى الـ model `User` لديك لعرض الحسابات المربوطة بالمستخدم أو إزالتها:

```php
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Models\LinkedAccount;

Converse::linkAccount('slack', 'U0123456789', $user);

Converse::linkedAccount('slack', 'U0123456789'); // App\Models\User

Converse::unlinkAccount('slack', 'U0123456789');

/**
 * Get the user's linked chat accounts.
 */
public function linkedAccounts(): MorphMany
{
    return $this->morphMany(LinkedAccount::class, 'account');
}
```

<a name="subscriptions"></a>
### الـ subscriptions

استدعِ `subscribe` على محادثة عندما ينبغي أن يتلقى معالجك كل رسالة لاحقة فيها دون الحاجة إلى إشارة أخرى. يوجّه Converse الرسائل اللاحقة في المحادثات التي عمل البوت فيها subscribe إلى `handleSubscribedMessage`:

```php
use Laravel\Converse\BotEvents\Message;

/**
 * Handle a message that mentions the bot.
 */
public function handleMention(Message $message): void
{
    $message->thread()->subscribe();
}
```

استدعِ `unsubscribe` لإيقاف الاستماع إلى المحادثة، أو `isSubscribed` للتحقق من أن البوت يعمل subscribe فيها حاليًا.

<a name="batched-messages"></a>
### الرسائل المجمّعة

تنتظر الرسائل التي تصل أثناء دور جارٍ لبوت معالج، أو أثناء [الـ debouncing](#debouncing-messages)، حتى الدور التالي، ويمرّر Converse أحدث رسالة إلى معالجك. استدعِ `batch` للمرور على كل رسالة في الدور من الأقدم إلى الأحدث:

```php
foreach ($message->batch() as $turnMessage) {
    // ...
}
```

استدعِ `others` للحصول على الرسائل نفسها باستثناء أحدث رسالة.

<a name="combining-agents-and-handlers"></a>
### الجمع بين الـ agents والمعالجات

أحيانًا تريد أن يتولى AI agent المحادثة المفتوحة بينما تتولى شيفرة PHP الخاصة بك أحداثًا (event) محددة مثل أوامر الشرطة المائلة أو النقرات على الأزرار. مرّر صنف (class) معالج إلى `handler` في بوت الـ agent لديك في `routes/bot.php`:

```php
use App\Ai\Agents\SupportAgent;
use App\Bots\SupportBot;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->handler(SupportBot::class)
    ->connection('slack');
```

يتلقى معالجك كل نوع من الأحداث تغطيه الـ contracts التي ينفّذها. ويواصل الـ agent تلقي كل ما تبقّى من الإشارات والرسائل المباشرة والرسائل في المحادثات التي عمل البوت فيها subscribe والمحادثات التي بدأها البوت، والنقرات على الأزرار، والأدوار [المجدولة](#scheduled-turns) أو [التي يبدؤها prompt](#prompting-agents). وإذا كان معالجك ينفّذ `HandlesFallback`، فلا يتلقى `handleFallback` إلا الأحداث التي لا يتولاها المعالج ولا الـ agent.

وتذكّر أن `HandlesMessages` تلتقط كل رسالة لم يتولَّها contract معالج آخر، بما فيها الإشارات والرسائل المباشرة. فإذا كان معالجك ينفّذ `HandlesMessages`، فلن يجيب الـ agent إلا عن النقرات على الأزرار والأدوار المجدولة أو التي يبدؤها prompt.

<a name="threads"></a>
## المحادثات

يمثّل `Laravel\Converse\Thread` محادثة (thread) واحدة على منصة، مثل سلسلة ردود في Slack أو مشكلة (issue) في GitHub. وداخل أداة ذكاء اصطناعي، يمكنك الوصول إلى المحادثة النشطة عبر [سياق المحادثة](#using-the-current-thread-in-tools).

وللنشر خارج الدور، كما في job في الـ queue، استخرج محادثة بالدالة `thread` على أي بوت. مرّر اسم الاتصال ومعرّف الـ channel أو اسمه ومعرّف المحادثة اختياريًا. وبدون معرّف المحادثة، ينشر Converse مباشرة في الـ channel، وهو ما لا تدعمه GitHub:

```php
use Laravel\Converse\Facades\Converse;

$channel = Converse::bot('support')->thread('slack', '#support');

$thread = Converse::bot('support')->thread('slack', '#support', '1712345678.000100');

$issue = Converse::bot('support')->thread('github', 'laravel/converse', '42');
```

يُرجع `Converse::bot` أي بوت مسجّل، سواء كان بوت agent أو بوت معالج. وكما في `in` في [الأدوار المجدولة](#scheduled-turns)، يحوّل `thread` أسماء الـ channels مثل `#support` إلى معرّفاتها على المنصة.

وللردّ على محادثة لاحقًا، كما عند اكتمال job طويل التشغيل، خزّن قيم `connection` و`channel()->id()` و`id` الخاصة بالمحادثة ومرّرها مجددًا إلى `thread`:

```php
$order->update([
    'chat_connection' => $thread->connection(),
    'chat_channel' => $thread->channel()->id(),
    'chat_thread' => $thread->id(),
]);

Converse::bot('support')
    ->thread($order->chat_connection, $order->chat_channel, $order->chat_thread)
    ->send('Your order has shipped.');
```

<a name="sending-messages"></a>
### إرسال الرسائل

استدعِ `send` بسلسلة نصية (string) أو نسخة (instance) من `Markdown` أو [بطاقة](#cards). وهو يُرجع نسخة من `SentMessage`:

```php
use Laravel\Converse\Markdown;

$thread->send('Deployment complete.');

$thread->send(Markdown::make('**Deployed**. See the [release notes](https://example.com).'));
```

وللإشارة إلى مستخدم، أدرج `$thread->mention($user)` داخل رسالة `Markdown`:

```php
$thread->send(Markdown::make('Reviewed by '.$thread->mention($message->user())));
```

استدعِ `sendEphemeral` لإرسال رسالة لا يراها إلا المستخدم الذي أطلق الحدث (event). وفي المنصات التي لا تدعم الرسائل المؤقتة، يرسل Converse إلى المستخدم رسالة مباشرة بدلًا من ذلك، وداخل الرسالة المباشرة يرسل ردًّا عاديًا. وخارج الدور، مرّر المستلم وسيطًا (argument) ثانيًا:

```php
$message->thread()->sendEphemeral('Only you can see this message.');

$thread->sendEphemeral('Only you can see this message.', $userId);
```

وبما أن GitHub لا تدعم الرسائل المؤقتة ولا الرسائل المباشرة، فإن `sendEphemeral` يرمي `UnsupportedCapabilityException` في GitHub.

<a name="editing-deleting-and-reacting"></a>
### التعديل والحذف والتفاعل

يمكنك تعديل `SentMessage` الذي يُرجعه `send` وحذفه والتفاعل معه:

```php
use Laravel\Converse\Enums\Emoji;

$sent = $thread->send('Working on it...');

$sent->edit('All done!');
$sent->addReaction(Emoji::ThumbsUp);
$sent->removeReaction(Emoji::ThumbsUp);
$sent->delete();
```

ويمكنك أيضًا التفاعل مباشرة مع `Message` وارد في المعالج، مثلًا للإقرار بأن بوتك استلمه:

```php
$message->addReaction(Emoji::Eyes);
```

وعندما لا يتوفر لديك سوى معرّف الرسالة، مثل `$action->messageId()` من حدث `Action` أو `Reaction`، استدعِ `edit` أو `delete` أو `addReaction` أو `removeReaction` على المحادثة:

```php
$thread->edit($messageId, 'All done!');

$thread->addReaction($messageId, Emoji::ThumbsUp);
```

وإلى جانب حالات الـ enum `Emoji`، تقبل دوال التفاعل رمزًا تعبيريًا أو اسمًا مختصرًا له مثل `'👀'` أو `'eyes'`. وتحدّد كل منصة التفاعلات التي تستطيع البوتات استخدامها. وتعمل `ThumbsUp` و`ThumbsDown` و`Heart` و`Party` و`Eyes` في Slack وTelegram وGitHub جميعها.

> [!NOTE]
> تسمح Telegram بتفاعل واحد لكل رسالة من بوتك، لذا تؤدي إضافة تفاعل جديد إلى استبدال السابق.

<a name="typing-indicators"></a>
### مؤشرات الكتابة

استدعِ `updateStatus` لعرض مؤشر الكتابة في المنصة، و`clearStatus` لإخفائه. وتعرض Slack و`converse:chat` أيضًا نص الحالة الذي تمرّره، وقيمته الافتراضية «is thinking...» عند حذفه. ولا تعرض Slack نص الحالة إلا داخل المحادثات، وتتجاهل Telegram وTeams النص، وفي المنصات التي لا تدعم مؤشرات الكتابة مثل GitHub لا تفعل الدالتان شيئًا:

```php
$thread->updateStatus('Searching the docs...');

$thread->clearStatus();
```

<a name="thread-metadata"></a>
### الـ metadata للمحادثة

يمكن لكل محادثة أن تحفظ metadata على هيئة أزواج مفتاح وقيمة في قاعدة بياناتك ليحتفظ بوتك بالحالة (state) عبر الأدوار:

```php
$thread->putMeta('step', 'awaiting-order-number');

$step = $thread->meta('step', 'start');

$thread->forgetMeta('step');
```

مرّر قيمة افتراضية وسيطًا (argument) ثانيًا إلى `meta` عندما قد لا يكون المفتاح موجودًا بعد.

<a name="message-history"></a>
### سجل الرسائل

استدعِ `messages` لاسترجاع ما يصل إلى 500 رسالة من المحادثة، الأحدث أولًا. ومرّر معرّف أقدم رسالة قرأتها بوصفه `cursor` للرجوع إلى صفحات أقدم. وفي المنصات التي لا توفر API للسجل، مثل Telegram وTeams، يُرجع Converse بدلًا من ذلك الرسائل المخزنة في قاعدة بياناتك لتلك المحادثة:

```php
foreach ($thread->messages(limit: 20) as $message) {
    // ...
}

$older = $thread->messages(limit: 20, cursor: $message->id());
```

استدعِ `users` لسرد المشاركين من البشر في المحادثة دون البوتات، و`attachments` لسرد كل مرفق خزّنه Converse للمحادثة. واستدعِ `getUser` للبحث عن تفاصيل مستخدم، وهو يُرجع `null` في المنصات التي لا تدعم البحث عن المستخدمين:

```php
$user = $thread->getUser($userId);
```

<a name="channels-and-direct-messages"></a>
### الـ channels والرسائل المباشرة

للنشر في الـ channel الأم بدلًا من الرد داخل المحادثة، استدعِ `forChannel`، وهو يُرجع `Thread` يستهدف الـ channel نفسه. وبما أن كل تعليق في GitHub يقع على مشكلة (issue) أو طلب دمج (pull request)، فإن محادثات الـ channel غير متاحة في GitHub:

```php
$thread->forChannel()->send('Deployment v2.0 is live.');
```

استدعِ `channel` للحصول على نسخة (instance) من `Channel` تحوي الدوال `id` و`name` و`memberCount` و`isDirectMessage`. وأي حقل لا توفره المنصة تكون قيمته `null`.

ولبدء رسالة مباشرة مع مستخدم، استدعِ `directMessage` على البوت:

```php
use Laravel\Converse\Facades\Converse;

Converse::bot('support')
    ->directMessage('slack', $userId)
    ->send('Your export is ready.');
```

وفي Telegram، لا يستطيع بوتك إرسال رسالة مباشرة إلا إلى مستخدم بدأ محادثة معه بالفعل.

<a name="capabilities"></a>
### القدرات

تدعم كل منصة مجموعة مختلفة من الميزات. يرمي Converse الاستثناء (exception) `UnsupportedCapabilityException` إذا عدّلت أو حذفت أو تفاعلت أو أرسلت مرفقًا أو أرسلت رسالة مؤقتة أو فتحت رسالة مباشرة في منصة لا تدعم ذلك. تحقق من الدعم مسبقًا باستخدام `supports` والـ enum `Capability`:

```php
use Laravel\Converse\Enums\Capability;

if ($thread->supports(Capability::EditMessage)) {
    $sent->edit('Updated.');
}
```

يبيّن هذا الجدول المنصات التي تدعم حالات الـ enum `Capability` الأكثر شيوعًا:

<div class="overflow-auto">

| القدرة | Slack | Telegram | GitHub | Teams |
| --- | --- | --- | --- | --- |
| `EditMessage` | نعم | نعم | نعم | نعم |
| `DeleteMessage` | نعم | نعم | نعم | نعم |
| `AddReaction` | نعم | نعم | نعم | لا |
| `RemoveReaction` | نعم | نعم | نعم | لا |
| `UpdateStatus` | نعم | نعم | لا | نعم |
| `SendAttachment` | نعم | نعم | لا | لا |
| `DownloadAttachment` | نعم | نعم | لا | لا |
| `SendEphemeralMessage` | نعم | لا | لا | لا |
| `OpenDirectMessage` | نعم | نعم | لا | لا |
| `ListMessages` | نعم | لا | نعم | لا |
| `GetUser` | نعم | لا | نعم | لا |
| `GetChannel` | نعم | نعم | نعم | لا |

</div>

<a name="cards"></a>
## البطاقات

البطاقات رسائل منظّمة يعمل كل driver render لها بصيغته الأصلية. فتتلقى Slack كتل Block Kit، وتتلقى Telegram نصًا منسّقًا مع لوحة مفاتيح مضمّنة (inline keyboard)، وتتلقى GitHub صيغة GitHub Flavored Markdown، وتتلقى Microsoft Teams بطاقات Adaptive Cards. وفي الاتصال `web`، لا تعرض البطاقات سوى نصها الاحتياطي دون أزرار أو قوائم:

```php
use Laravel\Converse\Cards\Actions;
use Laravel\Converse\Cards\Button;
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Cards\Field;
use Laravel\Converse\Cards\Fields;
use Laravel\Converse\Cards\Text;

$thread->send(
    Card::make('Refund request')
        ->withChildren(
            Text::make('**Order #1042** on the _Pro_ plan'),
            Fields::make(Field::make('Amount', '$49.00')),
            Actions::make(
                Button::make('approve-refund')
                    ->withLabel('Approve')
                    ->withValue('1042')
                    ->primary(),
                Button::make('deny-refund')
                    ->withLabel('Deny')
                    ->withValue('1042')
                    ->danger(),
            ),
        )
        ->withFallback('Refund request for order #1042'),
);
```

تعرض Slack النص الاحتياطي في الإشعارات، بينما تستخدمه المنصات الأخرى عندما لا يكون في البطاقة محتوى مرئي. وإذا حذفت النص الاحتياطي، يعود Converse إلى عنوان البطاقة. وتوفّر مساحة الأسماء (namespace) `Laravel\Converse\Cards` هذه العناصر:

<div class="overflow-auto">

| العنصر | الوصف |
| --- | --- |
| `Text` | كتلة من نص Markdown. |
| `Image` | صورة مع نص بديل اختياري. |
| `Fields` و`Field` | أزواج من التسميات والقيم. |
| `Table` | headers وصفوف وتعليق توضيحي اختياري. |
| `Section` | مجموعة من العناصر. |
| `Divider` | فاصل. |
| `Link` | رابط. |
| `Actions` | صف من عناصر التحكم. |
| `Button` | زر يرسل إجراءً إلى بوتك. |
| `LinkButton` | زر يفتح رابط URL. |
| `Select` و`RadioSelect` | قائمة خيارات. |

</div>

البطاقات وعناصرها immutable. فالدوال مثل `withLabel` و`primary` تُرجع نسخة (instance) جديدة، لذا سلسِلها أو أسنِد النسخة المُرجَعة إلى متغير (variable).

يرمي Converse الاستثناء (exception) `InvalidCardException` عندما تتجاوز البطاقة حدود المنصة، كأن يزيد عدد عناصر التحكم في صف `Actions` على 25 أو يزيد عدد الخيارات في `Select` على 100.

<a name="handling-button-clicks"></a>
### معالجة النقرات على الأزرار

عندما ينقر المستخدم على `Button`، يمرّر Converse حدث (event) `Action` إلى الدالة `handleAction` في معالجك، شريطة أن ينفّذ معالجك `HandlesActions`. استدعِ `actionId` لقراءة معرّف الزر و`value` لقراءة قيمته. وفي العادة ستعدّل البطاقة بعد معالجة النقرة كي لا يُنقر على الأزرار مرة أخرى:

```php
use App\Models\Order;
use Laravel\Converse\BotEvents\Action;

/**
 * Handle a button click or menu selection.
 */
public function handleAction(Action $action): void
{
    if ($action->actionId() !== 'approve-refund') {
        return;
    }

    Order::findOrFail($action->value())->refund();

    if ($action->messageId() !== null) {
        $action->thread()->edit($action->messageId(), "Refund for order #{$action->value()} approved.");
    }
}
```

ولإعادة توجيه النقرات إلى تطبيق آخر بدلًا من معالجتها في بوتك، استدعِ `withCallbackUrl` مع رابط HTTPS عام. يرسل Converse كل نقرة بطلب (request) POST من job في الـ queue، وإضافة `once` إلى السلسلة تجعله يسلّم النقرة الأولى فقط:

```php
use Laravel\Converse\Cards\Button;

Button::make('approve-refund')
    ->withLabel('Approve')
    ->withCallbackUrl('https://example.com/webhooks/refunds')
    ->once();
```

يرسل كل طلب callback متنًا بصيغة JSON يحوي `type` و`actionId` و`value` و`user` و`threadId` و`messageId` و`deliveryId`. وتبقى القيمة `deliveryId`، التي تظهر أيضًا في الـ header `Converse-Delivery`، ثابتة عبر إعادات المحاولة، لتتمكن من إزالة التكرار في عمليات التسليم.

يحفظ Converse أزرار الـ callback في الـ cache لمدة 30 يومًا. وبعد أول نقرة على زر `once`، أو بعد انتهاء صلاحية الزر، تعود النقرات إلى بوتك بوصفها أحداث `Action` عادية، لذا ينبغي أن يتجاهل `handleAction` معرّفات الإجراءات التي لا يتوقعها.

يوقّع Converse كل طلب callback باستخدام `CONVERSE_CALLBACKS_SIGNING_SECRET`، ويجب ضبطه على سر عشوائي مخصص. ويرمي إرسال زر callback دون هذا السر الاستثناء (exception) `InvalidActionCallbackException`. وإذا كان التطبيق المستقبِل يستخدم Converse أيضًا، فأرفق الـ middleware `converse.signed` بالـ endpoint. تردّ `converse.signed` بالرمز `403` عندما يكون التوقيع غير صالح، أو يبعد الطابع الزمني أكثر من خمس دقائق، أو يُعاد استخدام قيمة nonce. عرّف الـ route في `routes/api.php`، أو استثنِه من الحماية من CSRF، لأن Converse لا يرسل CSRF token:

```php
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/refunds', function () {
    // ...
})->middleware('converse.signed');
```

مرّر عددًا من الثواني بوصفه معاملًا (parameter) للـ middleware لتضييق نافذة الطابع الزمني أو توسيعها:

```php
->middleware('converse.signed:60');
```

وإذا كان التطبيق المستقبِل لا يستخدم Converse، فخزّن السر المشترك في قيمة إعدادات مثل `services.converse.signing_secret` وتحقق من `Converse-Signature` بنفسك. يحوي الـ header `v1=` متبوعًا بـ HMAC SHA-256 hash لكل من `Converse-Timestamp` و`Converse-Nonce` ومتن الطلب الخام، موصولةً بنقاط. ارفض الطلبات التي يكون `Converse-Timestamp` فيها قديمًا جدًا:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/refunds', function (Request $request) {
    $payload = $request->header('Converse-Timestamp').'.'.$request->header('Converse-Nonce').'.'.$request->getContent();

    $signature = 'v1='.hash_hmac('sha256', $payload, config('services.converse.signing_secret'));

    abort_unless(hash_equals($signature, (string) $request->header('Converse-Signature')), 403);
    abort_unless(abs(time() - (int) $request->header('Converse-Timestamp')) <= 300, 403);

    // ...
});
```

<a name="menus"></a>
### القوائم

يرسل العنصران `Select` و`RadioSelect` أيضًا حدث (event) `Action` عندما يختار المستخدم خيارًا. يُرجع `actionId` معرّف القائمة، ويُرجع `value` قيمة الخيار المحدَّد:

```php
use Laravel\Converse\Cards\Actions;
use Laravel\Converse\Cards\Select;

Actions::make(
    Select::make('priority')
        ->withPlaceholder('Choose a priority')
        ->option('High', 'high')
        ->option('Low', 'low'),
);
```

تعرض Slack العنصر `Select` قائمةً منسدلة، و`RadioSelect` أزرار اختيار (radio). وتعرض Telegram كل خيار زرًّا، وتعرض Teams العنصر `Select` قائمةً منسدلة و`RadioSelect` أزرار اختيار مع زر إرسال، وتعرض GitHub الخيارات نصًا.

<a name="link-buttons"></a>
### أزرار الروابط

استخدم `LinkButton` عندما ينبغي أن يفتح الزر رابط URL مباشرة في متصفح المستخدم بدلًا من إرسال حدث (event) `Action` إلى بوتك:

```php
use Laravel\Converse\Cards\LinkButton;

LinkButton::make('View the order', 'https://example.com/orders/1042');
```

<a name="raw-platform-payloads"></a>
### الـ payloads الخام للمنصات

عندما تحتاج إلى تنسيق خاص بمنصة يتجاوز ما توفره `Card`، مرّر اسم الـ driver والـ payload الخام إلى `withRaw`. وتظل المنصات الأخرى تعرض البطاقة القياسية:

```php
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Cards\Text;

Card::make('Release notes')
    ->withChildren(Text::make('Version 2.0 has shipped.'))
    ->withRaw('slack', ['blocks' => [
        ['type' => 'section', 'text' => ['type' => 'mrkdwn', 'text' => '*Version 2.0* has shipped.']],
    ]]);
```

وفي GitHub، ضع نص Markdown الخاص بالتعليق في المفتاح `body` من الـ payload الخام:

```php
->withRaw('github', ['body' => "> [!TIP]\n> **Version 2.0** has shipped."]);
```

وفي Microsoft Teams، مرّر بطاقة Adaptive Card نفسها بوصفها الـ payload الخام:

```php
->withRaw('teams', [
    'type' => 'AdaptiveCard',
    'version' => '1.5',
    'body' => [['type' => 'TextBlock', 'text' => '**Version 2.0** has shipped.', 'wrap' => true]],
]);
```

<a name="attachments"></a>
## المرفقات

قبل تمرير الرسالة إلى بوتك، ينزّل Converse كل ملف مرفق ويخزّنه على الـ disk الخاص بالمرفقات الذي ضبطته. اقرأ الملفات المخزّنة بالدالة `$message->attachments()`:

```php
foreach ($message->attachments() as $attachment) {
    $name = $attachment->name();
    $mimeType = $attachment->mimeType();
    $contents = $attachment->contents();

    $attachment->store('exports/'.$name);
}
```

افتراضيًا، يقبل Converse حتى 5 ملفات لكل رسالة، بحجم أقصى 10 ميغابايت للملف الواحد، ويقتصر على الصور وملفات PDF والنصوص العادية وملفات CSV. ويتحقق Converse من نوع (type) MIME لكل ملف من محتواه لا من اسمه. اضبط هذه الحدود ضمن `attachments` في `config/converse.php`، حيث تقبل `mime_types` محارف بديلة (wildcards) مثل `image/*`. وتنطبق الحدود نفسها على عمليات الرفع في [الاتصال `web`](#web-chat)، الذي يرفض الرسائل التي تتجاوزها باستجابة (response) `422`.

لا تُخزَّن الملفات التي تفشل في هذه الفحوص. افحص الملفات المتخطّاة بالدالة `unavailableAttachments` واقرأ سبب رفض كل منها بالدالة `unavailable`:

```php
foreach ($message->unavailableAttachments() as $attachment) {
    $message->thread()->send(
        "I skipped {$attachment->name()}: {$attachment->unavailable()}."
    );
}
```

لا ترسل GitHub المرفقات إلى البوتات، لذا يُرجع `attachments` دائمًا collection فارغًا في GitHub.

> [!WARNING]
> بما أن المستخدمين هم من يرفعون هذه الملفات، يرفض Converse تخزينها على disk عام. وعندما يعمل الـ queue workers على خوادم (server) منفصلة عن خادم الويب، استخدم [تخزين الكائنات (object)](#database-and-cache) مثل S3 لتتمكن العمليتان من الوصول إلى الملفات.

ولإرسال ملف من بوتك، مرّر نسخة (instance) من `Attachment` وتعليقًا توضيحيًا اختياريًا إلى `sendAttachment`:

```php
use Laravel\Converse\Attachment;

$thread->sendAttachment(Attachment::fromStorage('reports/summary.pdf'), "This month's summary.");

$thread->sendAttachment(Attachment::fromPath(storage_path('app/exports/orders.csv')));

$thread->sendAttachment(Attachment::fromContents($csv, 'export.csv', 'text/csv'));
```

<a name="web-chat"></a>
## محادثة الويب

يستطيع Converse أيضًا تشغيل محادثة داخل صفحات الويب في تطبيقك مباشرةً. تقرن محادثة الويب بوتًا مسجّلًا على الاتصال `web` بالـ component `Chat` من `@laravel/converse-react` أو `@laravel/converse-vue`.

إذا أجبت بنعم عن سؤال محادثة الويب أثناء `converse:install`، فسيهيّئ لك كل شيء: يسجّل `assistant` على الاتصال `web`، وينشر الـ migration الخاص بمحادثة الويب، وينشر صفحة المحادثة والـ components الخاصة بها، ويضيف الـ routes `/chat`، ويعرض عليك تثبيت الـ frontend package وبنائه.

ينشر المثبّت صفحة المحادثة في `resources/js/pages` والـ components الخاصة بها في `resources/js/components/converse`، حيث يمكنك تخصيصها بحرية. ولا تستبدل إعادة تشغيل `converse:install` الملفات المنشورة أبدًا ما لم تمرّر `--force`.

<a name="rendering-the-chat"></a>
### عمل render للمحادثة

لإعداد محادثة الويب يدويًا، ابدأ بنشر الـ migration الخاص بمحادثة الويب وتشغيله، وهو ينشئ الجداول التي تخزّن كل دور ويب وأحداثه (event):

```shell
php artisan vendor:publish --tag=converse-web-migrations

php artisan migrate
```

بعد ذلك، سجّل بوتك على الاتصال `web` في `routes/bot.php`:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', Assistant::class)
    ->connection('web');
```

يجب أن يستخدم أي agent على الاتصال `web` الـ trait `RemembersConversations` من AI SDK، لأن Converse يقرأ سجل الرسائل المعروض في المتصفح من المحادثة المخزّنة للـ agent.

وتعمل بوتات المعالجات على الاتصال `web` أيضًا. فكل رسالة ويب تصل بوصفها رسالة مباشرة، والمعالج الذي لا ينفّذ `HandlesDirectMessages` ولا `HandlesMessages` يتلقاها في `handleMention`.

يسجّل الاتصال `web` routes لإرسال الرسائل وعمل streaming للأحداث وتنزيل المرفقات وإلغاء الأدوار. وتطبّق هذه الـ routes كل middleware مدرج ضمن `middleware` في `config/converse.php`، وقيمتها الافتراضية `['web']`. وتعمل [الـ middleware الخاصة بالبوت](#middleware) على أدوار الويب أيضًا.

بعد ذلك، مرّر الـ props الخاصة بالمحادثة إلى صفحة Inertia باستخدام `Converse::chat`. وتتضمن هذه الـ props أحدث محادثة للمستخدم المصادَق عليه مع البوت وروابط الـ endpoints الخاصة بالبوت. احمِ الـ route الخاص بالصفحة بالـ middleware `auth` ليملك المحادثةَ مستخدمٌ مسجَّل الدخول. وما لم [تسمح بالضيوف](#allowing-guests)، فإن استدعاء `Converse::chat` دون مستخدم مصادَق عليه يرمي `AuthenticationException` وتردّ الـ routes الخاصة بالبوت بالرمز `401`:

```php
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Converse\Facades\Converse;

Route::get('/chat', function () {
    return Inertia::render('Chat', [
        'chat' => Converse::chat('assistant'),
    ]);
})->middleware('auth')->name('chat');
```

ثبّت الـ frontend package لإطار العمل (framework) الذي تستخدمه:

```shell tab=React
npm install @laravel/converse-react
```

```shell tab=Vue
npm install @laravel/converse-vue
```

وأخيرًا، اعمل render للـ component `Chat` بالـ prop `chat` من صفحتك. يعرض الـ render prop أو الـ slot فيه `messages` المحادثة، و`composer` لمسودة المستخدم، و`isAwaitingContent`. يرسل استدعاء `composer.submit` المسودة ويمسحها، بينما يفرغها `composer.clear` دون إرسال. ويُرجع `isAwaitingContent` القيمة `true` عندما يبدأ الرد دون أي محتوى بعد، لتتمكن من عرض مؤشر «Thinking...»:

```tsx tab=React
import { Chat } from "@laravel/converse-react";
import type { ChatPayload } from "@laravel/converse-react";

export default function ChatPage({ chat }: { chat: ChatPayload }) {
    return (
        <Chat chat={chat}>
            {({ messages, composer, isAwaitingContent }) => (
                <>
                    {messages.map((message) => (
                        <div key={message.key}>
                            <strong>{message.role}</strong>
                            <p>{isAwaitingContent(message) ? "Thinking..." : message.content}</p>
                        </div>
                    ))}

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            composer.submit();
                        }}
                    >
                        <input
                            value={composer.draft}
                            onChange={(event) => composer.setDraft(event.target.value)}
                        />

                        <button type="submit">Send</button>
                    </form>
                </>
            )}
        </Chat>
    );
}
```

```vue tab=Vue
<script setup lang="ts">
import { Chat } from "@laravel/converse-vue";
import type { ChatPayload } from "@laravel/converse-vue";

defineProps<{ chat: ChatPayload }>();
</script>

<template>
    <Chat :chat v-slot="{ messages, composer, isAwaitingContent }">
        <div v-for="message in messages" :key="message.key">
            <strong>{{ message.role }}</strong>
            <p>{{ isAwaitingContent(message) ? "Thinking..." : message.content }}</p>
        </div>

        <form @submit.prevent="composer.submit()">
            <input v-model="composer.draft" />

            <button type="submit">Send</button>
        </form>
    </Chat>
</template>
```

تحوي الخاصية (property) `content` في كل رسالة نصها الكامل. وعندما يتضمن الدور استدعاءات أدوات أو استدلالًا (reasoning)، فاعمل render لـ `message.parts` بدلًا من ذلك لعرض كل جزء بترتيب وصوله. وبخلاف `isAwaitingContent`، يُرجع `isAwaitingNextPart` القيمة `true` أيضًا بعد انتهاء استدعاء أداة بينما يجهّز الـ model جزأه التالي، فيمكنك إبقاء مؤشر «Thinking...» ظاهرًا أسفل الأجزاء إلى أن يُستأنف الرد.

أما الأدوات التي يشغّلها الـ AI provider نفسه، مثل `WebSearch` أو `WebFetch`، فتظهر بوصفها جزءًا واحدًا من النوع `provider-tool` لكل استدعاء. تحمل `toolName` اسم الأداة، وتنتقل `state` من `running` إلى `complete` أو `error`، وتحمل `data` أحدث تفاصيل الـ provider مثل الـ query الخاص بالبحث.

تسرد المصفوفة `citations` في كل رسالة كل مصدر مُستشهَد به مرة واحدة. ويوفّر كل عنصر فيها `title` و`url` و`host`، مثل `laravel.com`، لتتمكن من عرض الاستشهادات أسفل الرد.

ولتمرير كل رسالة مستخدم جديدة إلى أعلى سجل المحادثة أثناء وصول الرد عبر الـ stream، راجع [تمرير سجل المحادثة](#scrolling-the-transcript).

تتتبع القيمة `status` في المحادثة الحالة (state) الراهنة: `ready` أو `submitted` أو `streaming` أو `resuming` أو `error`. فمثلًا، اعرض رسالة حالة عندما تكون `status` هي `submitted` أو `streaming`:

```tsx tab=React
<Chat chat={chat}>
    {({ messages, composer, status }) => (
        <>
            {/* ... */}

            {(status === "submitted" || status === "streaming") && <p>Answering...</p>}
        </>
    )}
</Chat>
```

```vue tab=Vue
<Chat :chat v-slot="{ messages, composer, status }">
    <!-- ... -->

    <p v-if="status === 'submitted' || status === 'streaming'">Answering...</p>
</Chat>
```

وبما أن الرسائل المرسلة أثناء دور جارٍ [تُوضع في الـ queue تلقائيًا](#sending-messages-from-the-browser)، فلا حاجة إلى تعطيل حقل الإدخال أثناء ردّ البوت.

تتغيّر قيمة `id` للرسالة إلى معرّف قاعدة البيانات المحفوظ عند انتهاء الدور، بينما يبقى `key` ثابتًا. اجعل `message.key` دائمًا مفتاحًا للرسائل المعروضة لئلا يعيد React أو Vue تركيبها (remount) في نهاية الدور.

يرسل Converse نص Markdown إلى المتصفح عبر الـ stream لا HTML. وأثناء وصول الرد عبر الـ stream، قد يكون نص Markdown ناقصًا مؤقتًا، كرابط غير مغلق. مرّر `message.content` إلى `renderStreamingMarkdown`، الذي يهرّب المحارف (escape) في المدخلات غير الآمنة ويُرجع HTML آمنًا لـ `dangerouslySetInnerHTML` في React أو `v-html` في Vue:

```tsx tab=React
import { renderStreamingMarkdown } from "@laravel/converse-react";

{messages.map((message) => (
    <div
        key={message.key}
        dangerouslySetInnerHTML={{ __html: renderStreamingMarkdown(message.content) }}
    />
))}
```

```vue tab=Vue
<script setup lang="ts">
import { renderStreamingMarkdown } from "@laravel/converse-vue";
</script>

<template>
    <div
        v-for="message in messages"
        :key="message.key"
        v-html="renderStreamingMarkdown(message.content)"
    />
</template>
```

<a name="scrolling-the-transcript"></a>
#### تمرير سجل المحادثة

كما في معظم واجهات (interface) محادثة الذكاء الاصطناعي، يستطيع `Chat` تمرير كل رسالة مستخدم جديدة إلى أعلى سجل المحادثة وتثبيتها هناك أثناء وصول الرد أسفلها عبر الـ stream. فيقرأ المستخدم الإجابة من سطرها الأول بدلًا من ملاحقة أسفل الشاشة.

لتفعيل هذا السلوك، أرفق `composer.container` بوصفه `ref` على عنصر سجل المحادثة القابل للتمرير، وأضف `promptAttribute` إلى كل عنصر رسالة مستخدم، وضع عنصرًا فارغًا بالنمط `composer.spacerStyle` في نهاية السجل. يوفّر هذا العنصر الفاصل مساحة كافية أسفل السجل لتمرير أحدث رسالة مستخدم إلى الأعلى.

وبما أن حاوية السجل هي التي تتمرر لا الصفحة، فإن المحادثات التي تملأ الصفحة تضع العنصر القابل للتمرير فوق نموذج الإدخال في عمود flex يملأ نافذة العرض. وتستخدم المحادثة التي يهيّئها `converse:install` هذا التخطيط بالفعل:

```tsx tab=React
import { promptAttribute } from "@laravel/converse-react";

<div className="flex h-dvh flex-col">
    <div ref={composer.container} className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
        {messages.map((message) => (
            <div key={message.key} {...(message.role === "user" ? { [promptAttribute]: "" } : {})}>
                {message.content}
            </div>
        ))}

        <div style={composer.spacerStyle} />
    </div>

    <form>{/* ... */}</form>
</div>
```

```vue tab=Vue
<script setup lang="ts">
import { promptAttribute } from "@laravel/converse-vue";
</script>

<template>
    <div class="flex h-dvh flex-col">
        <div :ref="composer.container" class="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
            <div
                v-for="message in messages"
                :key="message.key"
                v-bind="message.role === 'user' ? { [promptAttribute]: '' } : {}"
            >
                {{ message.content }}
            </div>

            <div :style="composer.spacerStyle" />
        </div>

        <form><!-- ... --></form>
    </div>
</template>
```

وداخل layout يعرض header، مثل الـ layout الخاص بالتطبيق في الـ starter kit، اضبط حجم العمود ليملأ المساحة أسفل الـ header بدلًا من نافذة العرض كلها.

افتراضيًا، يثبّت `Chat` كل رسالة مستخدم جديدة على بعد 24 بكسل أسفل أعلى العنصر القابل للتمرير. غيّر هذه المسافة بالخاصية (property) `scroll-padding-top` على العنصر القابل للتمرير. وبما أن `Chat` يقرأ هذه الخاصية عند كل رسالة جديدة، يمكن أن تستجيب المسافة لنقاط التوقف (breakpoints):

```tsx tab=React
<div ref={composer.container} className="overflow-y-auto scroll-pt-6 md:scroll-pt-12">
```

```vue tab=Vue
<div :ref="composer.container" class="overflow-y-auto scroll-pt-6 md:scroll-pt-12">
```

ويمكنك أيضًا تمرير عدد من البكسلات إلى الخاصية `anchorOffset` في `Chat`، فتتجاوز خاصية CSS:

```tsx tab=React
<Chat chat={chat} anchorOffset={48}>
```

```vue tab=Vue
<Chat :chat :anchor-offset="48">
```

سواء استخدمت `scroll-padding-top` أو `anchorOffset`، فاترك بين الرسائل فجوة لا تقل عن تلك المسافة لتبقى الرسالة السابقة خارج مجال الرؤية. ويطابق الصنف (class) المساعد `gap-6` أعلاه المسافة الافتراضية البالغة 24 بكسل.

ولتعطيل تثبيت رسائل المستخدم تمامًا، كما في محادثة جانبية مدمجة، مرّر `false` إلى الخاصية `anchorPrompts` في `Chat`.

<a name="running-web-turns"></a>
### تشغيل أدوار الويب

يُضبط الاتصال `web` في `config/converse.php`:

```php
'web' => [
    'driver' => 'web',
    'middleware' => ['web'],
    'guard' => env('CONVERSE_WEB_GUARD'),
    'guests' => env('CONVERSE_WEB_GUESTS', false),
    'transport' => env('CONVERSE_WEB_TRANSPORT', 'stream'),
],
```

افتراضيًا، يعمل Converse dispatch لكل دور ويب إلى الـ queue لديك، لذا يجب أن يكون [الـ queue worker](/docs/{{version}}/queues#running-the-queue-worker) قيد التشغيل. ويمكن أن يعمل كل دور حتى `CONVERSE_TURN_TIMEOUT` ثانية، ما لم تتجاوز ذلك لكل اتصال بالخيار `run_timeout`.

> [!WARNING]
> يجب أن تكون قيمة [`retry_after`](/docs/{{version}}/queues#job-expiration) في اتصال الـ queue لديك أكبر من هذا الـ timeout. وإلا رمى Converse استثناءً (exception) عندما يرسل المستخدم رسالة.

وعندما يستخدم تطبيقك الـ queue driver `sync`، يشغّل Converse الدور بعد إرسال استجابة (response) HTTP، فلا حاجة إلى queue worker. ولا يعمل ذلك تحت `php artisan serve`، لأن خادم (server) PHP المدمج لا يستطيع إنهاء الاستجابة مبكرًا. فاستخدم محليًا [Laravel Herd](https://herd.laravel.com) بدلًا منه. ولا يُفرض الـ timeout الخاص بالدور على الأدوار التي تعمل بعد الاستجابة.

<a name="streaming-and-polling"></a>
#### الـ streaming والاستطلاع

افتراضيًا، يقرأ المتصفح أحداث (event) كل دور عبر server-sent events، فيُبقي PHP worker مفتوحًا طوال تشغيل الدور. ولتجنب شغل الـ PHP workers أثناء الأدوار الطويلة، انتقل إلى الاستطلاع (polling) باستخدام `CONVERSE_WEB_TRANSPORT`:

```ini
CONVERSE_WEB_TRANSPORT=poll
```

مع الاستطلاع، يتحقق المتصفح من الأحداث الجديدة كل ثانيتين، أو كل `poll_interval` ثانية إذا ضُبط على الاتصال، لذا تصل الإجابات على دفعات قصيرة بدلًا من وصولها token تلو الآخر. ويمكنك أيضًا ضبط وسيلة النقل لبوت واحد في `routes/bot.php` باستخدام `poll` أو `stream`، مع تمرير فاصل زمني اختياري بالثواني:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', Assistant::class)
    ->connection('web')
    ->poll(5);
```

يقيّد Converse كل مستخدم بمتابعة stream محادثة 10 مرات في الدقيقة، لئلا يشغل زائر واحد الـ workers بإعادة فتح الـ stream مرارًا. ولا تخضع طلبات (request) الاستطلاع وطلبات اللحاق بالأحداث للـ rate limiting. ولضبط هذا الحد، عرّف [الـ rate limiter](/docs/{{version}}/routing#rate-limiting) المسمى `converse-stream` في `boot` من `AppServiceProvider`:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('converse-stream', function (Request $request) {
    return $request->boolean('follow', true)
        ? Limit::perMinute(5)->by(($request->user()?->id ?: $request->ip()).'|'.$request->route('thread'))
        : Limit::none();
});
```

يعمل الـ rate limiter لديك على كل طلب stream، لذا أرجع `Limit::none()` لطلبات اللحاق بالأحداث التي تكون فيها `follow` هي `false`.

<a name="limiting-turns"></a>
#### تحديد عدد الأدوار

بما أن كل دور قد يستدعي الـ AI provider لديك، يقيّد Converse كل مستخدم بـ 10 أدوار في الدقيقة لكل بوت عبر جميع محادثاته. وبما أن [الضيف](#allowing-guests) قد يبدأ session جديدًا لتصفير عدّاده الخاص بالـ session، يضع Converse أيضًا سقفًا قدره 30 دورًا في الدقيقة لكل بوت على جميع الضيوف الذين يشتركون في عنوان IP واحد. ولا تُحتسب الطلبات (request) المرفوضة، كالمكررة أو الرسائل المرسلة أثناء قفل المحادثة، ضمن هذا الحد. ولتخصيص الحد، عرّف [الـ rate limiter](/docs/{{version}}/routing#rate-limiting) المسمى `converse-send` في `boot` من `AppServiceProvider`:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('converse-send', function (Request $request) {
    return Limit::perMinute(30)->by(($request->user()?->id ?: $request->ip()).'|'.$request->route('bot'));
});
```

يمنح تحديد الحد بحسب المستخدم والبوت كل بوت حصة منفصلة. وإذا كان اتصالك `web` يستخدم [`guard`](#identifying-web-users) مخصصًا، فاقرأ المستخدم من ذلك الـ guard، مثل `$request->user('admin')`. وأرجع `Limit::none()` لتعطيل الـ rate limiting للأدوار. وبما أن Converse يتحقق من الحد قبل أن ينتج الدور استجابة (response)، فإن `converse-send` لا يدعم حدود `after`.

ويمكنك أيضًا إرجاع عدة حدود معًا. فمثلًا، اجمع بين حد في الدقيقة لإيقاف الدفعات المفاجئة وحد يومي يضع سقفًا لإنفاق الذكاء الاصطناعي لكل مستخدم:

```php
RateLimiter::for('converse-send', function (Request $request) {
    $key = ($request->user()?->id ?: $request->ip()).'|'.$request->route('bot');

    return [
        Limit::perMinute(10)->by($key),
        Limit::perDay(200)->by($key),
    ];
});
```

وعندما يتجاوز المستخدم الحد، يردّ Converse بالرمز `429`. تضبط المحادثة [`errorCode`](#handling-errors) على `rate_limited` وتملأ `error` بعدد الثواني الواجب انتظارها. ويعيد `Chat` تلقائيًا وضع تلك الرسالة في الـ queue مع أي رسائل أُرسلت أثناء الانتظار، ثم يرسلها عند انتهاء فترة التهدئة. تحمل `waitingUntil` الطابع الزمني للنهاية بالمللي ثانية منذ epoch، وتتناقص `waitingSeconds` كل ثانية لتتمكن من عرض عدّاد تنازلي مباشر:

```tsx tab=React
{waitingSeconds !== null && <p>Sending again in {waitingSeconds}s.</p>}
```

```vue tab=Vue
<p v-if="waitingSeconds !== null">Sending again in {{ waitingSeconds }}s.</p>
```

ويضع Converse أيضًا سقفًا قدره 3 أدوار تعمل في الوقت نفسه (concurrent) لكل مستخدم لكل بوت عبر جميع محادثاته، ويردّ بالرمز `429` ورمز الخطأ `concurrent_turn_limit` عند تجاوز هذا السقف. غيّر السقف بالخيار `concurrent_turns` في اتصالك `web` ضمن `config/converse.php`:

```php
'web' => [
    'driver' => 'web',
    // ...
    'concurrent_turns' => 5,
],
```

اضبط `concurrent_turns` على `0` للسماح بعدد غير محدود من الأدوار العاملة في الوقت نفسه. ولا تضف الـ middleware `throttle` في Laravel إلى المصفوفة `middleware` للاتصال `web`، لأنه سيقيّد أيضًا طلبات الـ stream والإلغاء وتنزيل الملفات.

<a name="paginating-messages"></a>
### الـ pagination للرسائل

في تطبيق [Inertia](https://inertiajs.com)، يحمّل `Converse::chat` أحدث 50 رسالة بوصفها scroll prop في Inertia. غيّر حجم الصفحة بالدالة `perPage`:

```php
'chat' => Converse::chat('assistant')->perPage(20),
```

ولتحميل الرسائل الأقدم أثناء تمرير المستخدم إلى الأعلى، وزّع `infiniteScrollProps` على الـ component `InfiniteScroll` في Inertia، مع تغليف الرسائل وحدها بداخله:

```tsx tab=React
import { InfiniteScroll } from "@inertiajs/react";

<Chat chat={chat}>
    {({ messages, infiniteScrollProps }) => (
        <InfiniteScroll {...infiniteScrollProps!}>
            {messages.map((message) => (
                <article key={message.key}>{message.content}</article>
            ))}
        </InfiniteScroll>
    )}
</Chat>
```

```vue tab=Vue
<script setup lang="ts">
import { InfiniteScroll } from "@inertiajs/vue3";
</script>

<template>
    <Chat :chat v-slot="{ messages, infiniteScrollProps }">
        <InfiniteScroll v-bind="infiniteScrollProps!">
            <article v-for="message in messages" :key="message.key">
                {{ message.content }}
            </article>
        </InfiniteScroll>
    </Chat>
</template>
```

وخارج Inertia، تكون `infiniteScrollProps` هي `null` ولا تتضمن الـ props الخاصة بالمحادثة سوى أحدث صفحة من الرسائل. وبما أن الكائن `ChatProps` الذي يُرجعه `Converse::chat` ينفّذ `Arrayable` و`Jsonable`، فيمكنك أيضًا تمريره إلى الـ Blade view أو إرجاعه بصيغة JSON من الـ route.

<a name="starting-new-threads"></a>
### بدء محادثات جديدة

مرّر `new: true` إلى `Converse::chat` لبدء محادثة جديدة بدلًا من استئناف أحدث محادثة للمستخدم. ولبناء زر «New conversation»، أضف route من نوع POST يضيف `new_conversation` إلى الـ session بوصفه flash data ثم يعمل redirect إلى المحادثة، ثم مرّر علامة الـ session هذه إلى `Converse::chat`:

```php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Converse\Facades\Converse;

Route::get('/chat', function (Request $request) {
    return Inertia::render('Chat', [
        'chat' => Converse::chat('assistant', new: $request->session()->has('new_conversation')),
    ]);
})->middleware('auth')->name('chat');

Route::post('/chat/new', function () {
    return to_route('chat')->with('new_conversation', true);
})->middleware('auth')->name('chat.new');
```

وبما أن القيمة المضافة بوصفها flash data تبقى طلبًا (request) واحدًا، فإن الـ redirect يفتح محادثة جديدة واحدة. وبمجرد أن يرسل المستخدم رسالة فيها، تستأنف إعادة تحميل الصفحة تلك المحادثة الجديدة.

وفي صفحات Inertia، غلّف الزر بالـ component `Form` في Inertia وأعد ضبط `chat.messages` عند الإرسال. وإلا احتفظ `InfiniteScroll` بحالة (state) التمرير بين الزيارات داخل الصفحة نفسها وعرض رسائل أقدم من المحادثة السابقة:

```tsx tab=React
import { Form } from "@inertiajs/react";

<Form action="/chat/new" method="post" options={{ reset: ["chat.messages"] }}>
    <button type="submit">New conversation</button>
</Form>
```

```vue tab=Vue
<script setup lang="ts">
import { Form } from "@inertiajs/vue3";
</script>

<template>
    <Form action="/chat/new" method="post" :options="{ reset: ['chat.messages'] }">
        <button type="submit">New conversation</button>
    </Form>
</template>
```

<a name="sending-messages-from-the-browser"></a>
### إرسال الرسائل من المتصفح

إلى جانب استخدام `composer`، يمكنك إرسال رسالة برمجيًا بالدالة `send` في المحادثة. افتراضيًا، تبقى الرسائل المرسلة أثناء تشغيل دور منتظرةً في المتصفح إلى أن ينتهي ذلك الدور. يعرض `queued` تلك الرسائل المعلّقة، وتُهمَل عند إعادة تحميل الصفحة لأنها محفوظة في ذاكرة المتصفح وحدها.

تحكّم في سلوك الرسائل المرسلة أثناء الدور بالـ prop `queue` في `Chat`:

<div class="content-list" markdown="1">

- `queue`: احتفظ بالرسالة حتى ينتهي الدور الحالي. وهذا هو الوضع الافتراضي.
- `drop`: تجاهل الرسالة.
- `interrupt`: أوقف الدور الحالي وأرسل الرسالة الجديدة.

</div>

فمثلًا، لمقاطعة ردّ جارٍ كلما أرسل المستخدم رسالة جديدة:

```tsx tab=React
<Chat chat={chat} queue="interrupt">
```

```vue tab=Vue
<Chat :chat queue="interrupt">
```

تُرجع `send` القيمة `false` عند تجاهل الرسالة. وتتوقف الأدوار المقاطَعة عند الحدث (event) التالي في الـ stream، لكن الـ AI provider لديك يظل يحاسبك على الـ tokens التي ولّدها بالفعل.

ولتمكين المستخدمين من إيقاف الرد يدويًا، استدعِ `cancel`. وتبقى أي إجابة جزئية وصلت عبر الـ stream بالفعل ظاهرة على الشاشة.

لا تقرأ محادثة الويب التحديثات من الخادم (server) إلا أثناء تشغيل دور، لذا تظهر الرسائل المرسلة من علامة تبويب أخرى أو جهاز آخر عادةً عند الإرسال التالي أو إعادة التحميل. ولجلب التحديثات أبكر، استدعِ `sync` عبر مرجع (ref) على `Chat`، مثلًا عند وصول [حدث الـ broadcast](/docs/{{version}}/broadcasting):

```tsx tab=React
import { Chat, type ChatPayload, type ChatRef } from "@laravel/converse-react";
import { useRef } from "react";

export default function ChatPage({ chat }: { chat: ChatPayload }) {
    const conversation = useRef<ChatRef>(null);

    function onThreadChanged() {
        conversation.current?.sync();
    }

    return <Chat chat={chat} ref={conversation}>{/* ... */}</Chat>;
}
```

```vue tab=Vue
<script setup lang="ts">
import { Chat, type ChatPayload } from "@laravel/converse-vue";
import { useTemplateRef } from "vue";

defineProps<{ chat: ChatPayload }>();

const conversation = useTemplateRef("conversation");

function onThreadChanged() {
    conversation.value?.sync();
}
</script>

<template>
    <Chat ref="conversation" :chat>
        <!-- ... -->
    </Chat>
</template>
```

يعمل Converse dispatch للحدثين `WebTurnAccepted` و`WebTurnFinished` عند بدء الأدوار واكتمالها. ويوفّر كلاهما `thread` و`owner`، لذا يمكنك عمل broadcast لإشارة خفيفة على الـ channel الخاص بالمالك دون إرسال أي payload، لأن `sync` تجلب الأحداث الجديدة مباشرة من الـ stream الخاص بالمحادثة:

```php
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Event;
use Laravel\Converse\Events\WebTurnAccepted;
use Laravel\Converse\Events\WebTurnFinished;

Event::listen(function (WebTurnAccepted|WebTurnFinished $event) {
    $owner = $event->owner();

    if ($owner instanceof User) {
        Broadcast::private("App.Models.User.{$owner->id}")->as('ChatUpdated')->send();
    }
});
```

استمع إلى `.ChatUpdated` عبر Laravel Echo في صفحتك واستدعِ `onThreadChanged`. وبما أن `$event->owner()` يُرجع `null` للضيوف، فإن هذا المثال يعمل broadcast للمستخدمين المسجَّل دخولهم وحدهم.

وفي `WebTurnAccepted`، يُرجع `isFirstTurn()` القيمة `true` لأول رسالة في محادثة جديدة تمامًا، وهذا مفيد عندما تريد تحديث قائمة المحادثات في الشريط الجانبي.

<a name="sending-files-from-the-browser"></a>
### إرسال الملفات من المتصفح

يستطيع المحرِّر (composer) إرفاق ملفات مع مسودة الرسالة. استدعِ `composer.addFiles` عندما يختار المستخدم ملفات أو يلصقها، و`composer.removeFile` لفصل ملف، واقرأ `composer.files` لعرض المرفقات المعلّقة. وعند إرسال محتوى المحرِّر، تُرسَل الملفات المرفقة مع المسودة:

```tsx tab=React
<form
    onSubmit={(event) => {
        event.preventDefault();
        composer.submit();
    }}
>
    <input
        type="file"
        multiple
        accept={composer.accept}
        onChange={(event) => {
            composer.addFiles(event.target.files ?? []);
            event.target.value = "";
        }}
    />

    {composer.files.map((file, index) => (
        <button
            key={`${file.name}-${index}`}
            type="button"
            onClick={() => composer.removeFile(file)}
        >
            Remove {file.name}
        </button>
    ))}

    <input
        value={composer.draft}
        onChange={(event) => composer.setDraft(event.target.value)}
    />

    <button type="submit">Send</button>
</form>
```

```vue tab=Vue
<script setup lang="ts">
function pickedFiles(event: Event): File[] {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    input.value = "";

    return files;
}
</script>

<template>
    <form @submit.prevent="composer.submit()">
        <input
            type="file"
            multiple
            :accept="composer.accept"
            @change="composer.addFiles(pickedFiles($event))"
        />

        <button
            v-for="(file, index) in composer.files"
            :key="`${file.name}-${index}`"
            type="button"
            @click="composer.removeFile(file)"
        >
            Remove {{ file.name }}
        </button>

        <input v-model="composer.draft" />

        <button type="submit">Send</button>
    </form>
</template>
```

يتيح مسح حقل إدخال الملفات بعد كل اختيار للمستخدم اختيار الملف نفسه مرة أخرى.

يوفّر `composer.accept` أنواع (type) MIME المسموح بها للسمة (attribute) `accept` في حقل إدخال الملفات. ويتحقق المحرِّر أيضًا من الملفات وفق [حدود المرفقات](#attachments) لديك عند إضافتها، لتُكتشف الملفات غير الصالحة قبل الرفع، ويسرد الملفات المرفوضة وأسباب رفضها في `composer.rejectedFiles`:

```tsx tab=React
{composer.rejectedFiles.map(({ file, reason }, index) => (
    <p key={`${file.name}-${index}`}>
        {file.name}: {reason}
    </p>
))}
```

```vue tab=Vue
<p
    v-for="({ file, reason }, index) in composer.rejectedFiles"
    :key="`${file.name}-${index}`"
>
    {{ file.name }}: {{ reason }}
</p>
```

وبما أن المتصفحات تستنتج أنواع MIME من أسماء الملفات وحدها، فإن المحرِّر يترك الملفات النصية والملفات التي لا يُبلَّغ لها عن نوع MIME تمرّ إلى الخادم (server)، حيث يفحص Converse محتوى الملف.

ويمكنك أيضًا تمرير الملفات مباشرة إلى `send`، وقد تحتوي الرسالة على ملفات دون أي نص:

```ts
send("Here is the receipt.", { files: [file] });
```

تظهر الملفات المرفقة فورًا في رسالة المستخدم بوصفها أجزاء `file`. وتحمل الخاصية (property) `url` فيها object URL للملفات المرسلة حديثًا، وكذلك signed URL للتنزيل للملفات المخزّنة. ولا يمكن الوصول إلى الـ signed URLs إلا لمالك المحادثة، وتنتهي صلاحيتها بعد يوم واحد افتراضيًا، أو بعد `url_ttl` ثانية في المصفوفة `attachments` من `config/converse.php`. وتعرض المتصفحات الصور والصوت والفيديو داخل الصفحة، وتنزّل أنواع الملفات الأخرى.

يحفظ Converse الملفات المرفوعة من المتصفح على الـ disk الخاص بالمرفقات لديك جنبًا إلى جنب مع [المرفقات الواردة من المنصات الأخرى](#attachments). وتقرؤها المعالجات عبر `$message->attachments()`، ويتلقاها [الـ agents](#ai-agents) بوصفها مرفقات للـ prompt. وبما أن الـ queue worker يكتب كل ملف بينما يقدّمه خادم الويب إلى المتصفح، فاضبط [تخزين الكائنات (object)](#database-and-cache) مثل S3 عندما يعملان على خادمين منفصلين.

ويفرض الخادم [حدود المرفقات](#attachments) لديك أيضًا، فيرفض عمليات الرفع غير الصالحة باستجابة (response) `422`. تسرد `validationErrors` أخطاء كل ملف ضمن `files.0` و`files.1` وهكذا، وأخطاء الرفع ككل مثل تجاوز عدد الملفات ضمن `files`. وبما أن الرسائل العادية وحدها يجوز أن تحمل ملفات، فإن إرفاق ملفات بـ[ردّ على طلب (request) موافقة](#approving-tools-in-the-browser) أو بأمر شرطة مائلة يفشل في التحقق (validation) من الصحة باستجابة `422` أيضًا.

يرسل المتصفح الرسائل التي تحتوي ملفات في طلبات متعددة الأجزاء (multipart). ويُسقط PHP الملفات التي تتجاوز `upload_max_filesize`، بينما يرفض كل من `post_max_size` في PHP وحد المتن في خادم الويب، مثل `client_max_body_size` في Nginx، الطلبات الكبيرة جدًا بالرمز `413`. تأكد من أن حدود الخادم هذه لا تقل عن أقصى حجم للملف والرسالة تسمح به في `config/converse.php`.

<a name="approving-tools-in-the-browser"></a>
### الموافقة على الأدوات في المتصفح

عندما يتوقف agent مؤقتًا لانتظار [الموافقة على أداة](#tool-approvals)، تصبح حالة رسالته `awaiting_approval` وتسرد `message.approvals` كل استدعاء أداة منتظر. اعرض الموافقات المعلّقة في تلك الرسالة وصِل الزرّين **Approve** و**Reject** بالدالتين `approve` و`reject`:

```tsx tab=React
<Chat chat={chat}>
    {({ messages, can, approve, reject, streaming }) =>
        messages.map((message) => (
            <article key={message.key}>
                <p>{message.content}</p>

                {can.approve &&
                    message.approvals.map((approval) => (
                        <div key={approval.id}>
                            <p>{approval.tool}</p>
                            {approval.reason && <p>{approval.reason}</p>}

                            <button disabled={streaming} onClick={() => approve(approval.id)}>
                                Approve
                            </button>

                            <button disabled={streaming} onClick={() => reject(approval.id)}>
                                Reject
                            </button>
                        </div>
                    ))}
            </article>
        ))
    }
</Chat>
```

```vue tab=Vue
<Chat :chat v-slot="{ messages, can, approve, reject, streaming }">
    <article v-for="message in messages" :key="message.key">
        <p>{{ message.content }}</p>

        <template v-if="can.approve">
            <div v-for="approval in message.approvals" :key="approval.id">
                <p>{{ approval.tool }}</p>
                <p v-if="approval.reason">{{ approval.reason }}</p>

                <button :disabled="streaming" @click="approve(approval.id)">Approve</button>
                <button :disabled="streaming" @click="reject(approval.id)">Reject</button>
            </div>
        </template>
    </article>
</Chat>
```

وبما أن بوتات المعالجات لا تتوقف أبدًا لانتظار موافقة على أداة، فإن `can.approve` تكون `false` لبوتات المعالجات.

تعرض القيمة `pendingApprovals` في المحادثة أيضًا الموافقات في أحدث رسالة منتظرة، لتتمكن من عرض طلب (request) الموافقة خارج سجل المحادثة، كما في أعلى نموذج الرسالة.

وعندما يتوقف الدور مؤقتًا عند عدة استدعاءات أدوات في وقت واحد، تجمع `approve` و`reject` كل قرار في `decisions` بمفتاح هو معرّف الموافقة، ثم ترسل القرارات كلها معًا حالما يكون لكل استدعاء أداة جواب. استخدم `decisions` لعرض العناصر التي أجاب عنها المستخدم بالفعل:

```tsx tab=React
{decisions[approval.id] && <p>Waiting for the other approvals...</p>}
```

```vue tab=Vue
<p v-if="decisions[approval.id]">Waiting for the other approvals...</p>
```

ولإرسال كل القرارات في استدعاء واحد، مرّر خريطة من معرّفات الموافقات إلى `respond`:

```ts
await respond({
    "call-1": { action: "approve" },
    "call-2": { action: "reject" },
});
```

يعمل Converse dispatch للحدث (event) `WebApprovalRequested` عندما يتوقف دور ويب لانتظار موافقة، وللحدث `WebApprovalResolved` عندما يرسل المتصفح قراراته. ويوفّر كلا الحدثين `thread` و`approvals`، ويوفّر `WebApprovalResolved` الدالة `decisionFor` لفحص القرار الخاص بموافقة محددة.

<a name="reacting-to-the-chat"></a>
### التفاعل مع المحادثة

تُستدعى دالة (function) الـ callback `onToolResult` في `Chat` فور أن يُرجع استدعاء أداة نتيجته. وعندما تعدّل أداة agent بيانات التطبيق، استخدم `onToolResult` لتحديث الـ props الخاصة بـ Inertia المتأثرة:

```tsx tab=React
<Chat chat={chat} onToolResult={() => router.reload({ only: ["todos"] })}>
```

```vue tab=Vue
<Chat :chat :on-tool-result="() => router.reload({ only: ['todos'] })">
```

تتلقى دالة الـ callback جزء استدعاء الأداة مع `toolName` و`input` و`output` و`errorText` و`state`، وقيمة الأخيرة هي `complete` أو `error` أو `denied`. وفي الأدوات التي تتطلب [موافقة](#approving-tools-in-the-browser)، تعمل `onToolResult` بعد أن يبتّ المستخدم في الموافقة.

تتلقى دالة الـ callback `onFinish` رسالة البوت في نهاية كل دور. وبما أن التوقف لانتظار الموافقة ينهي الدور الحالي أيضًا، فقد تكون `message.status` هي `awaiting_approval`:

```tsx tab=React
<Chat chat={chat} onFinish={(message) => console.log(message.content)}>
```

```vue tab=Vue
<Chat :chat :on-finish="(message) => console.log(message.content)">
```

ويُستدعى كلا الـ callbacks أيضًا للأدوار المرسلة من علامة تبويب أخرى أو جهاز آخر بمجرد أن تقرأها المحادثة، كما بعد استدعاء [`sync`](#sending-messages-from-the-browser). وإذا أعادت علامة تبويب الاتصال بعد عمل [pruning](#pruning-threads) لتلك الأحداث (event)، فإن المحادثة تلحق بالحالة (state) من سجل المحادثة المخزّن دون استدعاء أي من الـ callbacks.

وللتكاملات الأدنى مستوى، يتلقى `onEvent` كل حدث AG-UI خام أثناء وصوله عبر الـ stream.

<a name="handling-errors"></a>
### معالجة الأخطاء

عندما يفشل طلب (request)، تبقى رسالة المستخدم على الشاشة وتحمل `error` رسالة الخطأ. استدعِ `retry` لإعادة إرسال الطلب الفاشل، أو `clearError` لإخفائه. وبما أن بوتات المعالجات لا تعيد تشغيل الأدوار الفاشلة، فتحقق من `can.retry` قبل عرض زر إعادة المحاولة:

```tsx tab=React
<Chat chat={chat}>
    {({ messages, composer, error, can, retry, clearError }) => (
        <>
            {/* ... */}

            {error && (
                <div>
                    <p>{error}</p>

                    {can.retry && <button onClick={() => retry()}>Retry</button>}

                    <button onClick={() => clearError()}>Dismiss</button>
                </div>
            )}
        </>
    )}
</Chat>
```

```vue tab=Vue
<Chat :chat v-slot="{ messages, composer, error, can, retry, clearError }">
    <!-- ... -->

    <div v-if="error">
        <p>{{ error }}</p>

        <button v-if="can.retry" @click="retry()">Retry</button>

        <button @click="clearError()">Dismiss</button>
    </div>
</Chat>
```

وإلى جانب `error`، توفّر `errorCode` رمزًا مقروءًا آليًا مثل `approval_mismatch` عندما يجيب مستخدم عن موافقة لم تعد معلّقة. وعندما يرفض الخادم (server) طلبًا بالرمز `422`، كأن يتجاوز الرفع [حدود المرفقات](#attachments) لديك، تحمل `validationErrors` الأخطاء بمفتاح هو اسم الحقل. ويؤدي استدعاء `clearError` إلى إعادة ضبط القيم الثلاث كلها.

ولتنفيذ side effects كلما فشل طلب، مرّر دالة الـ callback `onError` إلى `Chat`:

```tsx tab=React
<Chat chat={chat} onError={(error) => console.error(error)}>
```

```vue tab=Vue
<Chat :chat :on-error="(error) => console.error(error)">
```

<a name="identifying-web-users"></a>
### تحديد مستخدمي الويب

افتراضيًا، يربط Converse كل محادثة ويب بالمستخدم المسجَّل دخوله عبر الـ guard الافتراضي للمصادقة (authentication) في تطبيقك. ولاستخدام guard آخر، مثل guard لوحة الإدارة، اضبط `guard` على الاتصال `web` في `config/converse.php` واحمِ الـ route الخاص بصفحة المحادثة بـ middleware مطابق مثل `auth:admin`:

```php
'guard' => 'admin',
```

وإذا كان ينبغي حصر محادثة الويب في شيء آخر غير الـ model `User`، مثل `TeamMember`، فسجّل closure بـ `Converse::resolveUsersUsing` في `boot` من `AppServiceProvider`. يتلقى الـ closure `Request` الوارد واسم اتصال الويب:

```php
use App\Models\TeamMember;
use Illuminate\Http\Request;
use Laravel\Converse\Facades\Converse;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Converse::resolveUsersUsing(function (Request $request, string $connection): ?TeamMember {
        return $request->user()?->currentTeamMember;
    });
}
```

يجب أن يُرجع محلّل المستخدمين لديك Eloquent model أو كائنًا (object) له الخاصية `id`، وينبغي ألا يُرجع إلا مشاركًا يُصرَّح للطلب (request) الحالي بالمحادثة بصفته. وبمجرد تسجيل محلّل، يتجاهل Converse الخيار `guard` في الاتصال، لذا اقرأ المستخدم من أي guard تحتاج إليه داخل الـ closure، مثل `$request->user('admin')`.

ويعمل محلّلك أيضًا أثناء [المحادثة من الطرفية](#chatting-from-the-terminal) مع `--user`. وفي تلك الحالة، يمرّر Converse اسم اتصال الطرفية (terminal) وطلبًا تُرجع الدالة `user` فيه المستخدم المحمَّل من ذلك الـ guard.

وفي الاتصال `web`، تُرجع الدالة `user` في كل حدث (event) للبوت كائن `Laravel\Converse\User` مبنيًا من مفتاح الـ model الذي حدّده المحلّل والسمة `name` فيه. ولتخصيص هذه الحقول، عرّف `toConverseUser` في الـ model `User` أو في الـ model الذي يُرجعه محلّلك:

```php
use Laravel\Converse\User as ConverseUser;

/**
 * Get the Converse representation of the user.
 */
public function toConverseUser(): ConverseUser
{
    return new ConverseUser(
        id: (string) $this->getKey(),
        name: $this->name,
        username: $this->email,
    );
}
```

<a name="allowing-guests"></a>
### السماح بالضيوف

افتراضيًا، يحظر Converse طلبات (request) محادثة الويب من الزوار الذين لم يسجّلوا الدخول. وللسماح بالضيوف في الاتصال `web`، اضبط `guests` على `true` في `config/converse.php` أو اضبط `CONVERSE_WEB_GUESTS=true` في `.env`:

```php
'guests' => true,
```

وبما أن محادثات الضيوف تشغّل الـ agent لديك لأي زائر، فإن Converse يطبّق تلقائيًا [الـ rate limiter `converse-send`](#limiting-turns) بواقع 10 أدوار في الدقيقة لكل session و30 دورًا في الدقيقة لكل عنوان IP. ويمكنك تشديد هذه الحدود في `converse-send` أو خفض `concurrent_turns` على الاتصال.

أزل الـ middleware `auth` و`verified` من الـ route الخاص بصفحة المحادثة ليتمكن الضيوف من تحميل الصفحة. يحصر Converse محادثات كل ضيف في الـ session الخاص به، وتُرجع الدالة `user` في كل حدث (event) للبوت مستخدمًا مجهولًا.

وللسماح بالضيوف في بوت واحد دون فتح الاتصال كله، استدعِ `allowGuests` في `routes/bot.php`. ولهذا الاستدعاء الأولوية على الخيار `guests` في الاتصال:

```php
use App\Ai\Agents\SalesAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('sales', SalesAgent::class)
    ->connection('web')
    ->allowGuests();
```

مرّر `false` لحظر الضيوف في بوت معيّن حتى لو كان الاتصال يسمح بهم:

```php
use App\Ai\Agents\BillingAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('billing', BillingAgent::class)
    ->connection('web')
    ->allowGuests(false);
```

وبما أن كل اتصال ويب يسجّل routes وخيارات منفصلة، يمكنك أيضًا تعريف اتصال مخصص باسم `guest` بحدود أشد، مثل عدد أقل من الأدوار العاملة في الوقت نفسه (concurrent)، بينما يبقى المستخدمون المسجَّل دخولهم على `web`:

```php
'guest' => [
    'driver' => 'web',
    'middleware' => ['web'],
    'guests' => true,
    'concurrent_turns' => 1,
],
```

سجّل بوتك على الاتصالين معًا في `routes/bot.php`، ومرّر `connection: 'guest'` إلى `Converse::chat` في الصفحات العامة:

```php
Converse::agent('sales', SalesAgent::class)
    ->connection('web', 'guest');
```

```php
'chat' => Converse::chat('sales', connection: 'guest'),
```

<a name="building-your-own-chat"></a>
### بناء محادثتك الخاصة

الـ component `Chat` هو الطريقة الموصى بها لعمل render لمحادثة الويب. وهو يغلّف خلف الكواليس الـ hook `useChat` في React والدالة المركّبة (composable) في Vue، وكلاهما يعرض حالة (state) المحادثة وإجراءاتها نفسها دون عمل render لأي شيفرة HTML. استدعِ `useChat` مباشرة عندما تريد تحكمًا كاملًا في بنية الـ component لديك، مع ربط المحرِّر و[تمرير سجل المحادثة](#scrolling-the-transcript) بنفسك:

```tsx tab=React
import { useChat, type ChatPayload } from "@laravel/converse-react";

export default function ChatPage({ chat }: { chat: ChatPayload }) {
    const { messages, send, status } = useChat(chat);

    // ...
}
```

```vue tab=Vue
<script setup lang="ts">
import { useChat, type ChatPayload } from "@laravel/converse-vue";

const props = defineProps<{ chat: ChatPayload }>();

const { messages, send, status } = useChat(() => props.chat);
</script>
```

وفي Vue، مرّر الـ payload الخاص بالمحادثة بوصفه دالة جلب (getter) ليُحدَّث سجل المحادثة تفاعليًا عند إعادة تحميل Inertia جزئيًا وعند تحميل صفحات الرسائل الأقدم. ولاستكشاف كل خيار يقبله `useChat`، راجع [ملف README الخاص بالـ React package](https://github.com/laravel/converse/tree/1.x/packages/react#readme) أو [ملف README الخاص بالـ Vue package](https://github.com/laravel/converse/tree/1.x/packages/vue#readme).

<a name="custom-drivers"></a>
## الـ drivers المخصصة

لدمج منصة محادثة أخرى، سجّل driver مخصصًا باستخدام `Converse::extend` في `boot` من `AppServiceProvider`:

```php
use App\Bots\Drivers\DiscordDriver;
use Laravel\Converse\Facades\Converse;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Converse::extend('discord', fn ($app, array $config) => new DiscordDriver($config));
}
```

ثم اضبط اتصالًا يستخدم ذلك الـ driver في `config/converse.php`:

```php
'connections' => [
    'discord' => [
        'driver' => 'discord',
        'bot_token' => env('DISCORD_BOT_TOKEN'),
    ],
],
```

وسّع الصنف `Laravel\Converse\Drivers\Driver` ونفّذ `events`، الذي يحوّل الـ payload الوارد من الـ webhook إلى أحداث (event) بوت، و`sendMessage`. ولقبول webhooks، نفّذ أيضًا `ReceivesWebhooks` وتحقق من أصالة الطلب (request) في `verify`:

```php
<?php

namespace App\Bots\Drivers;

use Illuminate\Http\Request;
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Contracts\Drivers\ReceivesWebhooks;
use Laravel\Converse\Drivers\Driver;
use Laravel\Converse\Markdown;
use Laravel\Converse\SentMessage;
use Laravel\Converse\Thread;

class DiscordDriver extends Driver implements ReceivesWebhooks
{
    /**
     * Determine if the incoming webhook is authentic.
     */
    public function verify(Request $request): bool
    {
        // ...
    }

    /**
     * Convert the webhook payload into bot events.
     */
    public function events(array $payload): iterable
    {
        // ...
    }

    /**
     * Send a message to the given thread.
     */
    public function sendMessage(Thread $thread, Card|Markdown|string $content): SentMessage
    {
        // ...
    }
}
```

وتتوفر إعدادات اتصال الـ driver في `$this->config`.

في `events`، أنتج (yield) حدث بوت واحدًا لكل رسالة واردة. أرفق معرّف رسالة المنصة بالدالة `withId` ومعرّف الحدث بالدالة `withEventId` ليتمكن Converse من إزالة تكرار webhooks المعادة، ومرّر `isSelf: true` في `User` للرسائل التي يرسلها البوت نفسه ليتجاهلها Converse:

```php
use DateTimeImmutable;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Thread;
use Laravel\Converse\User;

/**
 * Convert the webhook payload into bot events.
 */
public function events(array $payload): iterable
{
    $author = $payload['author'];

    yield Message::make(
        new Thread($this->connection(), $payload['channel_id']),
        $payload['content'],
        new User($author['id'], name: $author['username'], isSelf: $author['id'] === $this->config['bot_id']),
        new DateTimeImmutable($payload['timestamp']),
    )->withId($payload['id'])->withEventId($payload['event_id']);
}
```

نفّذ الواجهات (interface) المقابلة في `Laravel\Converse\Contracts\Drivers` لكل ميزة تدعمها منصتك. وتفعّل كل واجهة [القدرة](#capabilities) المقابلة لها، كما تفعّل `SupportsEditMessages` القدرة `Capability::EditMessage`. وتخصّص واجهتان إضافيتان سلوك webhook وسلوك الـ agent:

<div class="content-list" markdown="1">

- `SupportsCreateInlineResponses`: أرجِع استجابة (response) HTTP فورية من `createInlineResponse` لـ webhooks التي تتطلب ذلك، مثل تحدّي التحقق الذي ترسله المنصة.
- `SuppliesAgentHistory`: أخبر Converse بأن الـ agents تتلقى سجل رسائلها من مكان آخر، مثل المحادثات المخزّنة، فلا يسجّل Converse الأداة `ListMessages`.

</div>

ويمكنك أيضًا تنفيذ `ProvidesSetup` ليتمكن `php artisan converse:setup` من إعداد منصتك تفاعليًا. تتلقى الدالة `setup` فيه الكائن المساعد `Laravel\Converse\Setup` ويمكنه استخدام [Laravel Prompts](/docs/{{version}}/prompts) لجمع بيانات الاعتماد:

```php
use Laravel\Converse\Setup;

use function Laravel\Prompts\password;

/**
 * Connect the platform to the bot.
 */
public function setup(Setup $setup): void
{
    $token = password('Bot token', required: true);

    $setup->writeEnvironment([
        'bot_token' => $token,
        'webhook_secret' => $setup->webhookSecret(),
    ]);

    // Register $setup->webhookUrl() with the platform using $token...
}
```

يسأل `$setup->webhookUrl()` عن الرابط العام لتطبيقك ويُرجع رابط webhook الخاص بالبوت. ويُرجع `$setup->webhookSecret()` السر المضبوط أو يولّد سرًّا عشوائيًا جديدًا. ويكتب `$setup->writeEnvironment()` كل قيمة تغيّرت في `.env` باستخدام اسم الاتصال والمفتاح، مثل `DISCORD_BOT_TOKEN`، ويحدّث مصفوفة (array) الإعدادات وقت التشغيل (runtime)، مع أن نسخة (instance) الـ driver الحالية تحتفظ بـ `$this->config` الأصلية.

<a name="pruning-threads"></a>
## الـ pruning للمحادثات

يحتفظ Converse بالمحادثات وأحداث (event) محادثة الويب مدة `CONVERSE_STORAGE_RETENTION` يومًا، وقيمتها الافتراضية 60. وتصبح أي محادثة ليس لها subscription نشط ولا نشاط خلال هذا العدد من الأيام مؤهلة للـ pruning مع رسائلها ومرفقاتها المخزّنة. ولا يعمل Converse pruning للمحادثات المنفصلة التي يخزّنها AI SDK.

كل من `Thread` و`ThreadEvent` [Eloquent model قابل للـ pruning](/docs/{{version}}/eloquent#pruning-models). وبما أن `model:prune` لا يكتشف الـ models إلا ضمن `app/Models`، فمرّر الـ models الخاصة بـ Converse صراحةً عند جدولة الـ pruning في `routes/console.php`. وإذا كان تطبيقك لا يستخدم [محادثة الويب](#web-chat)، فمرّر `Thread::class` وحده:

```php
use Illuminate\Support\Facades\Schedule;
use Laravel\Converse\Models\Thread;
use Laravel\Converse\Models\ThreadEvent;

Schedule::command('model:prune', [
    '--model' => [ThreadEvent::class, Thread::class],
])->daily();
```

<a name="testing"></a>
## الاختبار

في الـ test suite لديك، لا تريد أن تصل البوتات إلى الـ APIs الحقيقية لـ Slack أو Telegram. استدعِ `Converse::fake()` لالتقاط الرسائل الصادرة في الذاكرة، وأرسل حدثًا (event) واردًا باستخدام `Converse::incoming()`، ثم أجرِ الـ assertions على الـ fake.

وبما أن Converse يحفظ الرسائل الواردة في قاعدة بياناتك ويشغّل الأدوار على الـ queue لديك، فاستخدم `RefreshDatabase` والـ queue driver `sync` في اختباراتك:

```php tab=Pest
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;
use Laravel\Converse\User;

test('the bot replies to a mention', function () {
    $fake = Converse::fake();

    Converse::incoming('deploy', Message::make(
        new Thread('slack', 'C0123456789'),
        'Hello @deploy',
        new User('U0000001', name: 'Jane'),
        now()->toDateTimeImmutable(),
    )->withMention());

    $fake->assertSent('Hello, Jane!');
});
```

```php tab=PHPUnit
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;
use Laravel\Converse\User;

public function test_the_bot_replies_to_a_mention(): void
{
    $fake = Converse::fake();

    Converse::incoming('deploy', Message::make(
        new Thread('slack', 'C0123456789'),
        'Hello @deploy',
        new User('U0000001', name: 'Jane'),
        now()->toDateTimeImmutable(),
    )->withMention());

    $fake->assertSent('Hello, Jane!');
}
```

يجب أن يكون البوت مسجّلًا بالفعل على اتصال الحدث. وتطابق الـ assertions الخاصة بالسلاسل النصية (string) أي رسالة مسجَّلة تحتوي النص المعطى، وتطابق البطاقات نصَّها الاحتياطي، وتطابق المرفقاتُ تعليقَها التوضيحي أو اسم ملفها عندما لا يكون لها تعليق، وتُسجَّل الرسائل المؤقتة بوصفها رسائل مرسلة. ويوفّر الـ fake هذه الـ assertions:

```php
use Laravel\Converse\Enums\Emoji;

// Assert a message was sent...
$fake->assertSent('Hello, Jane!');
$fake->assertSentCount(1);
$fake->assertNothingSent();

// Assert a message was edited or deleted...
$fake->assertEdited('approved');
$fake->assertDeleted();

// Assert a reaction was added or removed...
$fake->assertReactionAdded(Emoji::Eyes);
$fake->assertReactionRemoved(Emoji::Eyes);

// Assert an attachment or a direct message was sent...
$fake->assertAttachmentSent();
$fake->assertDirectMessageSent('slack', 'U0000001');

// Assert a typing indicator status was shown...
$fake->assertStatus('Searching the docs...');

// Assert a tool approval was requested or resolved...
$fake->assertApprovalRequested();
$fake->assertApprovalRequested('SendMessage');
$fake->assertApprovalResolved(approved: true);
```

ولمعظم الـ assertions مقابل معكوس أيضًا، منها `assertNotSent` و`assertNotEdited` و`assertNotDeleted` و`assertReactionNotAdded` و`assertAttachmentNotSent` و`assertNoApprovalRequested`.

وللـ assertions الأدق، مرّر closure إلى `assertSent` أو `assertNotSent` أو `assertEdited` أو `assertNotEdited` أو `assertAttachmentSent` أو `assertAttachmentNotSent` أو `assertDirectMessageSent`. يتلقى الـ closure محتوى الرسالة، وقد يكون سلسلة نصية أو `Markdown` أو `Card`، مع `Thread` المستهدفة:

```php
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Thread;

$fake->assertSent(function (mixed $content, Thread $thread) {
    return $content instanceof Card && $thread->channel()->id() === 'C0123456789';
});
```

ولاختبار بوت agent دون استدعاء الـ AI provider لديك، [أنشئ fake للـ agent](/docs/{{version}}/ai-sdk#testing-agents) قبل إرسال الحدث:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\BotEvents\Message;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;
use Laravel\Converse\User;

SupportAgent::fake(['Hello, Jane!']);

$fake = Converse::fake();

Converse::incoming('support', Message::make(
    new Thread('slack', 'C0123456789'),
    'Hello @support',
    new User('U0000001', name: 'Jane'),
    now()->toDateTimeImmutable(),
)->withMention());

$fake->assertSent('Hello, Jane!');
```

ولاختبار نقرة على زر، أرسل حدث `Action` إلى بوت ينفّذ معالجه `HandlesActions`، مثل `SupportBot` من [مثال الجمع بين الـ agent والمعالج](#combining-agents-and-handlers):

```php
use Laravel\Converse\BotEvents\Action;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\Thread;
use Laravel\Converse\User;

Converse::incoming('support', new Action(
    new Thread('slack', 'C0123456789'),
    'approve-refund',
    new User('U0000001', name: 'Jane'),
    value: '1042',
    messageId: '1712345678.000100',
));

$fake->assertEdited('approved');
```

وعندما تبحث أدوات الـ agent عن مستخدمين أو تنزّل مرفقات، فزوّد الـ fake ببيانات باستخدام `withUsers` و`withAttachmentContents`. وتوفّر `withUsers` و`withChannels` أيضًا الوجهات `@user` و`#channel` التي تحدّدها [الأدوار المجدولة](#scheduled-turns):

```php
use Laravel\Converse\Channel;
use Laravel\Converse\Facades\Converse;
use Laravel\Converse\User;

$fake = Converse::fake()
    ->withUsers(new User('U0000001', name: 'Jane', username: 'jane'))
    ->withChannels(new Channel('C0123456789', '#support'))
    ->withAttachmentContents('F0000001', 'Invoice contents');
```

<a name="testing-web-chats"></a>
### اختبار محادثات الويب

بما أن [محادثة الويب](#web-chat) تتلقى الرسائل عبر HTTP، فاختبرها بإرسال طلب (request) POST إلى الـ route `web` الخاص بالبوت بصفة مستخدم مصادَق عليه، ثم اقرأ الرسائل الناتجة من `Converse::chat`:

```php tab=Pest
use App\Ai\Agents\Assistant;
use App\Models\User;
use Laravel\Converse\Facades\Converse;

test('the assistant answers in the web chat', function () {
    Assistant::fake(['Hello, Jane!']);

    $this->actingAs(User::factory()->create());

    $this->postJson('/converse/assistant/web', [
        'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => 'Hello']],
    ])->assertAccepted();

    $messages = collect(Converse::chat('assistant')->toArray()['messages']);

    expect($messages->firstWhere('role', 'assistant')['content'])->toBe('Hello, Jane!');
});
```

```php tab=PHPUnit
use App\Ai\Agents\Assistant;
use App\Models\User;
use Laravel\Converse\Facades\Converse;

public function test_the_assistant_answers_in_the_web_chat(): void
{
    Assistant::fake(['Hello, Jane!']);

    $this->actingAs(User::factory()->create());

    $this->postJson('/converse/assistant/web', [
        'messages' => [['id' => 'message-1', 'role' => 'user', 'content' => 'Hello']],
    ])->assertAccepted();

    $messages = collect(Converse::chat('assistant')->toArray()['messages']);

    $this->assertSame('Hello, Jane!', $messages->firstWhere('role', 'assistant')['content']);
}
```

مع الـ queue driver `sync`، ينتهي الدور قبل أن يعود طلب HTTP.
