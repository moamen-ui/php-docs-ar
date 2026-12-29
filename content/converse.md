# Laravel Converse

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [Webhooks](#webhooks)
    - [قوائم الانتظار](#queues)
    - [حدود المعدل](#rate-limits)
    - [قاعدة البيانات والتخزين المؤقت والتخزين](#database-and-cache)
- [المنصات](#platforms)
    - [Slack](#slack)
    - [Telegram](#telegram)
    - [GitHub](#github)
    - [Microsoft Teams](#microsoft-teams)
- [تعريف البوتات](#defining-bots)
    - [المحادثة من الطرفية](#chatting-from-the-terminal)
    - [تأخير معالجة الرسائل (Debouncing)](#debouncing-messages)
    - [البرمجيات الوسيطة](#middleware)
- [وكلاء الذكاء الاصطناعي](#ai-agents)
    - [بوتات الوكلاء](#agent-bots)
    - [أدوات الوكيل](#agent-tools)
    - [الموافقة على الأدوات](#tool-approvals)
    - [الأدوار المجدولة](#scheduled-turns)
    - [إرسال موجّه نصي إلى الوكلاء](#prompting-agents)
- [المعالجات](#handlers)
    - [إنشاء المعالجات](#creating-handlers)
    - [أحداث البوت](#bot-events)
    - [ربط حسابات المنصات](#linking-platform-accounts)
    - [الاشتراكات](#subscriptions)
    - [الرسائل المجمّعة](#batched-messages)
    - [الجمع بين الوكلاء والمعالجات](#combining-agents-and-handlers)
- [المحادثات](#threads)
    - [إرسال الرسائل](#sending-messages)
    - [التعديل والحذف والتفاعل](#editing-deleting-and-reacting)
    - [مؤشرات الكتابة](#typing-indicators)
    - [البيانات الوصفية للمحادثة](#thread-metadata)
    - [سجل الرسائل](#message-history)
    - [القنوات والرسائل المباشرة](#channels-and-direct-messages)
    - [القدرات](#capabilities)
- [البطاقات](#cards)
    - [معالجة النقرات على الأزرار](#handling-button-clicks)
    - [القوائم](#menus)
    - [أزرار الروابط](#link-buttons)
    - [الحمولات الخام للمنصات](#raw-platform-payloads)
- [المرفقات](#attachments)
- [محادثة الويب](#web-chat)
    - [تصيير المحادثة](#rendering-the-chat)
    - [تشغيل أدوار الويب](#running-web-turns)
    - [تقسيم الرسائل إلى صفحات](#paginating-messages)
    - [بدء محادثات جديدة](#starting-new-threads)
    - [إرسال الرسائل من المتصفح](#sending-messages-from-the-browser)
    - [إرسال الملفات من المتصفح](#sending-files-from-the-browser)
    - [الموافقة على الأدوات في المتصفح](#approving-tools-in-the-browser)
    - [التفاعل مع المحادثة](#reacting-to-the-chat)
    - [معالجة الأخطاء](#handling-errors)
    - [تحديد مستخدمي الويب](#identifying-web-users)
    - [السماح بالضيوف](#allowing-guests)
    - [بناء محادثتك الخاصة](#building-your-own-chat)
- [المشغّلات المخصصة](#custom-drivers)
- [تقليم المحادثات](#pruning-threads)
- [الاختبار](#testing)
    - [اختبار محادثات الويب](#testing-web-chats)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Converse](https://github.com/laravel/converse) واجهة برمجية موحّدة لبناء بوتات المحادثة التي تتواصل عبر Slack وTelegram وGitHub وMicrosoft Teams وصفحات الويب في تطبيقك. تكتب البوت مرة واحدة، ويتولى Converse التعامل مع webhooks الخاصة بكل منصة ومحادثاتها (threads) وصيغ رسائلها.

فمثلًا، يمكنك بناء بوت دعم يجيب عن الأسئلة في قنوات Slack الخاصة بفريقك، ويردّ على مشكلات GitHub الجديدة (issues)، ويتحدث مع العملاء في صفحة المساعدة في تطبيقك. كما يتكامل Converse مع [Laravel AI SDK](/docs/{{version}}/ai-sdk)، فيستطيع وكيل ذكاء اصطناعي الردّ على رسائل بوتك، بينما يتولى Converse إدارة ذاكرة المحادثة ومؤشرات الكتابة و[الأدوات](#agent-tools) و[الموافقة على الأدوات](#tool-approvals).

إذا كنت تبدأ مشروع وكيل جديدًا من الصفر، فاطّلع على [Agent Kit](/docs/{{version}}/agent-kit)، الذي يأتي مع Converse وAI SDK مهيّأين مسبقًا.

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

ينشر هذا الأمر الملفين `config/converse.php` و`routes/bot.php` وتهجيرات (migrations) Converse وAI SDK. كما يولّد وكيلًا باسم `Assistant` في `app/Ai/Agents`، ويسجّله بوتًا باسم `assistant`، ويعرض عليك تشغيل تهجيرات قاعدة البيانات.

أثناء التثبيت، يسألك الأمر عمّا إذا كنت تنوي بناء محادثة ويب. إذا أجبت بنعم، فسيسجّل البوت `assistant` على الاتصال `web`، وفي تطبيق Inertia يستخدم Vue أو React سيهيّئ صفحة المحادثة الموضحة في [دليل محادثة الويب](#web-chat). وإذا أجبت بلا، فسيبقى `assistant` بلا اتصالات بأي منصة إلى أن تضيفها في `routes/bot.php`. يمكنك تخطي هذا السؤال بتمرير الخيار `--without-web`.

يستخدم الوكيل `Assistant` المزوّد الافتراضي في AI SDK، لذا أضف بيانات اعتماد مزوّدك، مثل `OPENAI_API_KEY`، إلى ملف `.env`. ولإعداد مزوّد آخر، راجع [دليل إعدادات AI SDK](/docs/{{version}}/ai-sdk#configuration).

بعد تثبيت Converse، يمكنك تجربة البوت `assistant` مباشرة من الطرفية عبر `php artisan converse:chat assistant`. وللمزيد عن خيارات المحادثة من الطرفية، راجع [المحادثة من الطرفية](#chatting-from-the-terminal).

> [!WARNING]
> يعالج Converse الرسائل الواردة من منصات المحادثة ومن محادثات الويب على قائمة الانتظار (queue) لديك، لذا لا تردّ بوتاتك إلا أثناء تشغيل [عامل قائمة الانتظار](/docs/{{version}}/queues#running-the-queue-worker).

<a name="configuration"></a>
## الإعدادات

يحتفظ Converse بإعداداته في `config/converse.php`. تقرن المصفوفة `connections` فيه كل مشغّل (driver) ببيانات اعتماد حساب واحد على منصة واحدة، وتبدأ باتصال واحد لكل منصة مدعومة:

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

وبما أن كل اتصال يمثّل حسابًا واحدًا، يمكنك تعريف عدة اتصالات تستخدم المشغّل نفسه، مثل اتصالين بـSlack لمساحتي عمل مختلفتين. وللتعرّف على خيارات الاتصال `web`، راجع [تشغيل أدوار الويب](#running-web-turns).

<a name="webhooks"></a>
### Webhooks

يستقبل كل بوت webhooks اتصالاته على هذا الرابط:

```text
{APP_URL}/converse/{bot}/{connection}
```

فمثلًا، يستقبل بوت باسم `support` webhooks الخاصة بـSlack على المسار `/converse/support/slack`. يتحقق Converse من كل webhook واردة ويؤكّد استلامها فورًا، ثم يعالج الحدث على قائمة الانتظار لديك.

لا يقبل البوت webhooks إلا للاتصالات [المسجّلة عليه](#defining-bots) في `routes/bot.php`. ويُرجع Converse رمز الحالة `404` لأي webhook تُرسل إلى اتصال غير مسجّل، ومنها طلب التحقق الذي ترسله المنصة. سجّل البوت على اتصاله قبل إعداد المنصة.

<a name="queues"></a>
### قوائم الانتظار

يستخدم Converse اتصال قائمة الانتظار الافتراضي في تطبيقك واسمها الافتراضي، ما لم تتجاوزهما بالمتغيرين `CONVERSE_QUEUE_CONNECTION` و`CONVERSE_QUEUE_NAME`:

```ini
CONVERSE_QUEUE_CONNECTION=redis
CONVERSE_QUEUE_NAME=converse
```

تنتهي مهلة المهام المُدرجة في قائمة الانتظار التي تردّ على رسائل بوتاتك بعد 60 ثانية افتراضيًا. وإذا كان وكلاؤك يستدعون عدة أدوات بطيئة، فارفع هذا الحد باستخدام `CONVERSE_TURN_TIMEOUT`، مع إبقاء قيمة [`retry_after`](/docs/{{version}}/queues#job-expiration) في اتصال قائمة الانتظار لديك أعلى من المهلة:

```ini
CONVERSE_TURN_TIMEOUT=180
```

تنطبق هذه المهلة أيضًا على أدوار محادثة الويب، كما هو موضح في [تشغيل أدوار الويب](#running-web-turns).

<a name="rate-limits"></a>
### حدود المعدل

عندما تطبّق Slack أو Telegram أو GitHub أو Microsoft Teams تحديد المعدل (rate limiting) على طلب API، ينتظر Converse المدة التي تطلبها المنصة قبل إعادة المحاولة. وفي حالة الانتظار القصير، وهو 5 ثوانٍ كحد أقصى افتراضيًا، يوقف Converse المهمة مؤقتًا ويعيد محاولة الطلب ضمن المهمة نفسها. يمكنك ضبط هذا الحد بإضافة `rate_limit_wait` إلى المصفوفة `turns` في `config/converse.php`:

```php
'turns' => [
    // ...
    'rate_limit_wait' => 10,
],
```

وفي حالة الانتظار الأطول، يعيد Converse المهمة إلى [قائمة الانتظار](#queues) لتعمل من جديد بعد انقضاء الانتظار، ويعيد إليها كذلك الإجراءات والتفاعلات والأوامر التي طُبّق عليها تحديد المعدل. تحصل كل مهمة على 3 محاولات افتراضيًا، ويمكنك تغييرها عبر `max_attempts` في المصفوفة `turns`. وعند استنفاد المحاولات، يُسقط Converse الدور دون إرسال رسالة فشل. وبما أن مشغّلات قوائم الانتظار `sync` و`deferred` و`background` لا تستطيع تأجيل المهام، فإن المهمة التي طُبّق عليها تحديد المعدل تفشل فورًا على هذه المشغّلات، ويعيد Converse معالجة رسائلها عند وصول الرسالة التالية.

يعمل المعالج (handler) الذي تُعاد محاولته من البداية، لذا يعيد إرسال أي رسائل كان قد أرسلها قبل بلوغ حد المعدل. وفي بوت الوكيل، يخزّن Converse الرد المكتمل مؤقتًا ويرسله في المحاولة التالية دون إعادة استدعاء الوكيل، ما لم تصل رسالة جديدة في هذه الأثناء.

وخارج الدور، كما في مهامك المُدرجة في قائمة الانتظار، يرمي الطلب الذي طُبّق عليه تحديد المعدل الاستثناء `RateLimitedException`. استدعِ التابع `retryAfter` فيه للحصول على عدد الثواني الواجب انتظارها:

```php
use Laravel\Converse\Exceptions\RateLimitedException;

try {
    $thread->send('Your deployment finished.');
} catch (RateLimitedException $exception) {
    $this->release($exception->retryAfter());
}
```

<a name="database-and-cache"></a>
### قاعدة البيانات والتخزين المؤقت والتخزين

يخزّن Converse المحادثات والرسائل في اتصال قاعدة البيانات الافتراضي في تطبيقك، ويستخدم مخزن ذاكرة التخزين المؤقت الافتراضي لديك لقفل كل محادثة أثناء ردّ البوت عليها. ويجب أن يدعم مخزن ذاكرة التخزين المؤقت [الأقفال الذرّية](/docs/{{version}}/cache#atomic-locks)، وإذا شغّلت عمّال قائمة الانتظار على عدة خوادم فيجب أن يشترك جميعهم في مخزن ذاكرة التخزين المؤقت نفسه. اضبط `CONVERSE_DB_CONNECTION` و`CONVERSE_CACHE_STORE` لاختيار اتصال قاعدة بيانات أو مخزن ذاكرة تخزين مؤقت مختلف:

```ini
CONVERSE_DB_CONNECTION=pgsql
CONVERSE_CACHE_STORE=redis
```

يحفظ Converse [الملفات التي يرسلها المستخدمون](#attachments) على قرص نظام الملفات الافتراضي في تطبيقك. وبما أن عامل قائمة الانتظار يخزّن كل ملف أثناء معالجة الرسالة، وقد يقدّمه خادم الويب لاحقًا إلى المتصفح، فيجب أن تستطيع كلتا العمليتين الوصول إلى القرص نفسه. وعندما يعمل عمّال قائمة الانتظار على خوادم منفصلة عن خادم الويب، كما في [Laravel Cloud](https://cloud.laravel.com)، خزّن المرفقات في تخزين كائنات مثل حاوية S3.

<a name="platforms"></a>
## المنصات

يأتي Converse مع مشغّلات لـSlack وTelegram وGitHub وMicrosoft Teams. تتطلب كل منصة بيانات اعتماد خاصة بها، وترسل webhooks إلى رابط HTTPS عام، مثل نطاق [Laravel Cloud](https://cloud.laravel.com) الخاص بك أو نفق (tunnel) من [Laravel Herd](https://herd.laravel.com) أو [Expose](https://expose.dev) أو [Ngrok](https://ngrok.com/).

شغّل أمر Artisan المسمى `converse:setup` لربط منصة وكتابة بيانات اعتمادها في ملف `.env` المحلي. وإذا كان رابط webhook يشير إلى بيئة منشورة، فانسخ تلك المتغيرات إلى بيئة الإنتاج أيضًا. يمكنك إعادة تشغيل `converse:setup` كلما تغيّر رابطك، ومرّر الخيار `--bot` عندما تشترك عدة بوتات في اتصال واحد.

<a name="slack"></a>
### Slack

أسرع طريقة لربط بوت Slack هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `slack`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup slack
```

ينشئ الأمر تطبيق Slack (Slack App) باستخدام رمز إعدادات التطبيق (app configuration token) الذي يمكنك توليده ضمن **Your App Configuration Tokens** في [api.slack.com/apps](https://api.slack.com/apps). لا يحفظ Converse هذا الرمز. وبعد أن تثبّت التطبيق وتلصق رمز البوت (bot token) الخاص به، يكتب الأمر `SLACK_BOT_TOKEN` و`SLACK_WEBHOOK_SECRET` في `.env` ويوجّه التطبيق إلى رابط webhook الخاص بك، فتتحقق منه Slack على الفور.

<a name="configuring-slack-manually"></a>
#### إعداد Slack يدويًا

إذا فضّلت إنشاء تطبيق Slack بنفسك، فتأكد أولًا من أن تطبيقك متاح على رابط HTTPS عام ومن أن بوتك [مسجّل على الاتصال `slack`](#webhooks)، لأن Slack ترسل طلب تحقق بمجرد إنشاء التطبيق. وأثناء التطوير محليًا، اكشف تطبيقك للإنترنت عبر نفق مثل [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) أو [Expose](https://expose.dev) أو [Ngrok](https://ngrok.com/).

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

ثبّت تطبيق Slack في مساحة عملك، ثم انسخ «Bot User OAuth Token» من **Install App** و«Signing Secret» من **Basic Information** إلى متغيرات البيئة لديك:

```ini
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_WEBHOOK_SECRET=your-signing-secret
```

أعد نشر تطبيقك، ثم اضغط **Click here to verify** في التحذير الظاهر في صفحة **App Manifest**. ستعيد Slack إرسال تحدّي التحقق، ويؤكد Converse نقطة النهاية.

بعد ذلك، ادعُ البوت إلى كل قناة ينبغي أن يقرأها بإرسال `/invite @support` في كل قناة. أما الرسائل المباشرة فيستقبلها البوت دون دعوة. أعد تثبيت تطبيق Slack في مساحة عملك كلما غيّرت نطاقاته (scopes).

لا يردّ بوتك على أمر الشرطة المائلة `/support` الوارد في البيان إلا إذا كان [معالجه](#creating-handlers) ينفّذ `HandlesCommands`، لأن بوتات الوكلاء لا تردّ على أوامر الشرطة المائلة من تلقاء نفسها. وإذا كنت لا تحتاج إلى أوامر الشرطة المائلة، فاحذف الكتلة `slash_commands` من البيان.

<a name="telegram"></a>
### Telegram

أسرع طريقة لربط بوت Telegram هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `telegram`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup telegram
```

يرشدك الأمر خطوة بخطوة إلى إنشاء البوت عبر [@BotFather](https://t.me/botfather)، ويكتب `TELEGRAM_BOT_TOKEN` و`TELEGRAM_BOT_USERNAME` و`TELEGRAM_WEBHOOK_SECRET` في `.env`، ويسجّل رابط webhook الخاص ببوتك لدى Telegram.

<a name="configuring-telegram-manually"></a>
#### إعداد Telegram يدويًا

إذا فضّلت إعداد البوت بنفسك، فأرسل `/newbot` إلى [@BotFather](https://t.me/botfather). أضف إلى `.env` رمز البوت واسم مستخدمه دون الرمز `@` وسرًّا عشوائيًا لـwebhook. تسمح Telegram بالحروف والأرقام والشرطات السفلية والواصلات في السر:

```ini
TELEGRAM_BOT_TOKEN=123456789:your-bot-token
TELEGRAM_BOT_USERNAME=support_bot
TELEGRAM_WEBHOOK_SECRET=your-random-secret
```

بعد ذلك، سجّل لدى Telegram رابط webhook الخاص بالبوت وسرّه، مع استبدال رمز البوت ورابط webhook والسر بقيمك:

```shell
curl -X POST "https://api.telegram.org/bot<your-bot-token>/setWebhook" \
    -d "url=https://example.com/converse/support/telegram" \
    -d "secret_token=<your-webhook-secret>" \
    -d "allowed_updates=[\"message\",\"edited_message\",\"channel_post\",\"edited_channel_post\",\"callback_query\",\"message_reaction\"]"
```

افتراضيًا، يقصر وضع الخصوصية (privacy mode) في Telegram البوت على رسائل المجموعات الموجّهة إليه مباشرة، مثل الأوامر والردود على البوت. ولاستقبال كل رسالة في مجموعة، أرسل `/setprivacy` إلى BotFather واختر «Disable»، ثم أزل البوت من كل مجموعة وأضفه إليها مجددًا. كما لا تسلّم Telegram أحداث التفاعلات (reactions) إلا إلى البوتات المشرفة على المجموعة.

في Telegram، تُعدّ كل محادثة قناة. وفي المجموعة التي فُعّلت فيها المواضيع (topics)، يكون كل موضوع محادثة مستقلة. وفيما عدا ذلك، تكون المحادثة كلها محادثة (thread) واحدة.

<a name="github"></a>
### GitHub

في GitHub، المستودع قناة، وكل مشكلة (issue) أو طلب دمج (pull request) محادثة، وكل تعليق رسالة. ينشر بوتك التعليقات بصفته تطبيق GitHub (GitHub App).

أسرع طريقة لربط بوت GitHub هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `github`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup github
```

يفتح الأمر صفحة GitHub مملوءة مسبقًا بالصلاحيات والأحداث ورابط webhook التي يحتاج إليها بوتك. وبعد أن تؤكد على GitHub، يكتب الأمر `GITHUB_APP_ID` و`GITHUB_PRIVATE_KEY` و`GITHUB_WEBHOOK_SECRET` و`GITHUB_CLIENT_ID` و`GITHUB_CLIENT_SECRET` في `.env` ويطبع رابطًا لتثبيت التطبيق.

<a name="configuring-github-manually"></a>
#### إعداد GitHub يدويًا

إذا فضّلت إنشاء تطبيق GitHub بنفسك، فافتح **Settings > Developer settings > GitHub Apps** لمستخدمك أو مؤسستك، واضغط **New GitHub App**، ثم اضبط هذه الإعدادات:

<div class="content-list" markdown="1">

- **Webhook URL**: [رابط webhook](#webhooks) الخاص ببوتك، مثل `https://example.com/converse/support/github`.
- **Webhook secret**: سلسلة نصية عشوائية يستخدمها Converse للتحقق من كل webhook.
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

وللمستودعات المستضافة على GitHub Enterprise Server، أضف الخيار `base_url` برابط API الخاص بنسختك إلى الاتصال `github` في `config/converse.php`:

```php
'github' => [
    'driver' => 'github',
    // ...
    'base_url' => 'https://github.example.com/api/v3',
],
```

<a name="github-platform-differences"></a>
#### الاختلافات في منصة GitHub

متن المشكلة أو طلب الدمج هو أول رسالة في محادثته. أما التعليقات على تبويب **Files changed** في طلب الدمج فتشكّل كل منها محادثة منفصلة، فيظهر ردّ بوتك تحت تعليق المراجعة الذي يجيب عنه. ويعدّ Converse كلًّا من `@{slug}` و`@{slug}[bot]` إشارة (mention) إلى البوت، حيث `{slug}` هو الاسم المختصر (slug) لتطبيق GitHub الخاص بك.

تصيّر GitHub التعليقات بصيغة GitHub Flavored Markdown. ينشر Converse السلاسل النصية العادية نصًا حرفيًا، فتُهرَّب محارف Markdown ولا ترسل إشارات `@` إشعارًا لأحد. ولتنسيق تعليق أو الإشارة إلى مستخدم، أرسل [نسخة من `Markdown`](#sending-messages). كما يصيّر Converse [البطاقات](#cards) بصيغة Markdown، فيحوّل أزرار الروابط إلى روابط، ويحوّل بقية عناصر التحكم إلى تسميات غامقة.

وبما أن GitHub لا تدعم الأزرار التفاعلية، فإن طلبات [الموافقة على الأدوات](#tool-approvals) تطلب من المستخدم الردّ بكلمة مثل `approve` أو `reject`. ويجوز أن يتضمن الرد إشارة إلى البوت، كما في `@support approve`.

وفي GitHub، يُرجع التابع `id` الخاص بـ[مستخدم](#bot-events) الحدث اسم دخول المؤلف على GitHub، مثل `taylorotwell`.

يمكن لبوتك إضافة التفاعلات الثمانية التي تدعمها GitHub وإزالتها، وهي تقابل حالات التعداد `Emoji` التالية: `ThumbsUp` و`ThumbsDown` و`Laugh` و`Thinking` و`Heart` و`Party` و`Rocket` و`Eyes`. لا تسلّم GitHub أحداث التفاعلات إلى بوتك، ومع أن بوتك يستطيع تعديل متن مشكلة أو طلب دمج، فإنه لا يستطيع حذفه. وللاطلاع على الميزات الأخرى التي تدعمها GitHub، راجع جدول [القدرات](#capabilities).

<a name="microsoft-teams"></a>
### Microsoft Teams

في Microsoft Teams، المحادثة الشخصية مع بوتك رسالة مباشرة، والمحادثة الجماعية قناة ذات محادثة (thread) واحدة. أما في قناة Teams، فيشكّل كل منشور وردوده محادثة، ولذلك يجيب بوتك في سلسلة الردود التي أُشير إليه فيها.

أسرع طريقة لربط بوت Teams هي `converse:setup`. تأكد أولًا من [تسجيل بوتك على الاتصال `teams`](#webhooks)، ثم شغّل:

```shell
php artisan converse:setup teams
```

ستحتاج إلى حساب Microsoft 365 يسمح برفع تطبيقات Teams المخصصة. لا يستطيع الأمر ضبط نقطة نهاية الرسائل (messaging endpoint) للبوت نيابةً عنك، لذا يعرض رابط webhook الخاص بك ويرشدك إلى إنشاء البوت في [Teams Developer Portal](https://dev.teams.microsoft.com/bots). وبعد أن تلصق معرّف البوت وسر العميل ومعرّف المستأجر (tenant ID)، يتحقق الأمر منها عبر Microsoft Entra ويكتب `TEAMS_CLIENT_ID` و`TEAMS_CLIENT_SECRET` و`TEAMS_TENANT_ID` في `.env`.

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

افتراضيًا، لا ترسل Teams إلى بوتك إلا رسائل القنوات والمحادثات الجماعية التي تشير إليه. يزيل Converse الإشارة إلى البوت نفسه من نص الرسالة، ويحوّل الإشارات إلى الأشخاص الآخرين إلى `@Name`.

وفي Teams، يُرجع التابع `id` الخاص بـ[مستخدم](#bot-events) الحدث معرّف كائن الشخص في Microsoft Entra، أو معرّف مستخدمه في Teams عندما لا ترسل Teams المعرّف الأول. وينشر Converse السلاسل النصية العادية نصًا عاديًا. ولتنسيق رسالة أو الإشارة إلى مستخدم، أرسل [نسخة من `Markdown`](#sending-messages).

يصيّر Converse [البطاقات](#cards) بصيغة Adaptive Cards، فتعمل الأزرار والقوائم و[الموافقة على الأدوات](#tool-approvals) كما تعمل في Slack. ولا تستطيع بوتات Teams إضافة تفاعلات أو إرسال رسائل مؤقتة (ephemeral)، ولا ينزّل Converse الملفات التي يرسلها المستخدمون على Teams. وللاطلاع على الميزات الأخرى التي تدعمها Teams، راجع جدول [القدرات](#capabilities).

<a name="github-installation-tokens"></a>
#### رموز تثبيت GitHub

أحيانًا ينبغي أن يتصرف عميل GitHub آخر، مثل خادم MCP الخاص بـGitHub، بصفته بوتك. وبدلًا من توقيع رمز تطبيق GitHub بنفسك، يمكنك أن تطلب من مشغّل GitHub رمز وصول للتثبيت (installation access token) باستخدام التابع `installationToken`. وبما أن `Converse::connection` قد يُرجع أي مشغّل، فتحقق من أنه `GithubDriver` قبل استدعائه:

```php
use Laravel\Converse\Drivers\Github\GithubDriver;
use Laravel\Converse\Facades\Converse;

$github = Converse::connection('github');

if ($github instanceof GithubDriver) {
    $token = $github->installationToken('laravel/converse');
}
```

افتراضيًا، لا يصل الرمز إلا إلى المستودع الذي تسمّيه، ما يجعل تمريره إلى أدوات الوكيل آمنًا. وإذا كان العميل يحتاج إلى كل مستودع يخدمه تثبيت تطبيق GitHub لديك، فاضبط الوسيط `scoped` على `false`. عندها يُرجع Converse الرمز نفسه الذي يستخدمه في طلباته الخاصة إلى GitHub:

```php
$token = $github->installationToken('laravel/converse', scoped: false);
```

تنتهي صلاحية رموز تثبيت GitHub بعد ساعة. يخزّن Converse كل رمز مؤقتًا ويستبدله قبل انتهاء صلاحيته، لذا ينبغي أن تستدعي `installationToken` في كل مرة تحتاج فيها إلى رمز بدلًا من تخزين القيمة بنفسك.

<a name="defining-bots"></a>
## تعريف البوتات

تسجّل البوتات في `routes/bot.php` عبر الواجهة الساكنة (facade) `Converse`. وقد سجّل تشغيل `converse:install` البوت `assistant` هناك بالفعل:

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

لكل بوت اسم، واتصال واحد أو أكثر من [الاتصالات](#configuration)، ووكيل ذكاء اصطناعي أو معالج (handler) يجيب عن الرسائل الواردة:

<div class="content-list" markdown="1">

- **بوت الوكيل (agent bot)** يجيب عن الرسائل عبر [وكيل ذكاء اصطناعي](#ai-agents)، ويُسجَّل بالتابع `Converse::agent`. اختر بوت الوكيل للمحادثات المفتوحة، مثل الإجابة عن أسئلة الدعم.
- **بوت المعالج (handler bot)** يجيب عن الرسائل عبر صنف [معالج](#handlers) بلغة PHP تكتبه أنت، ويُسجَّل بالتابع `Converse::bot`. اختر بوت المعالج للأوامر وسير العمل المتوقعة، مثل تشغيل عملية نشر عندما يكتب أحدهم `/deploy`.

</div>

ويمكن لبوت الوكيل أن يقترن أيضًا بمعالج لأحداث محددة مثل أوامر الشرطة المائلة. وللتعرّف على كيفية عملهما معًا، راجع [الجمع بين الوكلاء والمعالجات](#combining-agents-and-handlers).

ولّد وكيلًا بالأمر `php artisan make:bot SupportAgent --agent`، أو معالجًا بالأمر `php artisan make:bot DeployBot`. وللتعرّف على كيفية تخصيص كل صنف، راجع [بوتات الوكلاء](#agent-bots) و[إنشاء المعالجات](#creating-handlers). سجّلها في `routes/bot.php` باستخدام `connection` لاسم اتصال واحد أو أكثر، أو `connections` لمصفوفة من الأسماء:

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

أثناء بناء بوت، يمكنك التحدث معه محليًا في الطرفية باستخدام `converse:chat`:

```shell
php artisan converse:chat support
```

وللتحدث بصفة أحد مستخدمي تطبيقك، مرّر معرّف المستخدم إلى `--user`. يحمّل Converse المستخدم عبر الحارس (guard) المضبوط على الاتصال `web` للبوت، أو الحارس الافتراضي في تطبيقك، ثم يمرّره عبر [محلّل المستخدمين](#identifying-web-users) إن كنت قد عرّفت واحدًا. ويُرجع التابع `user` في كل حدث للبوت ذلك المستخدم، ويتلقاه بوت الوكيل في [`$participant`](#agent-bots)، كما في الاتصال `web`:

```shell
php artisan converse:chat support --user=1
```

تعمل المحادثة من الطرفية بصورة متزامنة (synchronous) في الصدفة (shell) لديك، فلا تحتاج إلى منصة محادثة ولا إلى نشر ولا إلى عامل قائمة انتظار. وفي بوتات الوكلاء، تطبع أيضًا كل استدعاء أداة يجريه الوكيل.

يصل كل سطر تكتبه بوصفه رسالة مباشرة. وإذا كان المعالج ينفّذ `HandlesMentions` دون أن ينفّذ `HandlesDirectMessages` أو `HandlesMessages`، فإن Converse يسلّم رسائل الطرفية إلى `handleMention`، ولذلك يجيب عنها المعالج الذي يولّده `make:bot` دون إعداد مسبق.

تصل الأسطر التي تبدأ بـ`/` بوصفها أوامر شرطة مائلة، باستثناء الأوامر المضمّنة في محادثة الطرفية، ويمكنك عرضها بكتابة `/help`. اكتب `exit` أو اضغط Escape لمغادرة المحادثة. يطبع الأمر معرّف المحادثة لتتمكن من استئناف المحادثة لاحقًا بالخيار `--thread`. وعند استئناف محادثة مستخدم، مرّر معرّف `--user` نفسه الذي بدأت به.

يمكنك حذف اسم البوت عندما يعرّف تطبيقك بوتًا واحدًا فقط. ويمكنك أيضًا تمرير رسالة وسيطًا ثانيًا لإرسال موجّه نصي (prompt) واحد وطباعة الرد ثم الخروج:

```shell
php artisan converse:chat support "Where is my order?"
```

<a name="debouncing-messages"></a>
### تأخير معالجة الرسائل (Debouncing)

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
### البرمجيات الوسيطة

تتيح لك البرمجيات الوسيطة (middleware) فحص أحداث البوت الواردة أو تحويلها أو إسقاطها قبل أن يعالجها بوتك. ولّد صنف برمجية وسيطة في `app/Bots/Middleware` بالأمر `make:bot-middleware`:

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

أرفق البرمجيات الوسيطة ببوت في `routes/bot.php` باستخدام `middleware`، الذي يقبل أسماء الأصناف والدوال المغلقة (closures) ونسخ البرمجيات الوسيطة:

```php
use App\Ai\Agents\SupportAgent;
use App\Bots\Middleware\EnsureUserIsEmployee;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->middleware(EnsureUserIsEmployee::class);
```

فمثلًا، لقصر البوت على الرسائل المباشرة، مرّر دالة مغلقة تُسقط كل حدث آخر:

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

عندما [يجمّع](#batched-messages) Converse الرسائل التي تصل أثناء دور جارٍ في الدور التالي، تعمل برمجيتك الوسيطة مرة واحدة لكل رسالة في الدفعة. والرسالة التي تُسقطها برمجيتك الوسيطة تُستبعد من الدور، وتقود الدورَ أحدثُ رسالة اجتازتها.

وتعمل البرمجيات الوسيطة أيضًا في الأدوار [المجدولة](#scheduled-turns) و[التي يبدؤها موجّه نصي](#prompting-agents)، وفيها يكون المستخدم مجهولًا، لذا ستُسقطها `EnsureUserIsEmployee` أعلاه. تحقق من `$event->isScheduled()` إن أردت السماح بمرور تلك الأدوار.

<a name="ai-agents"></a>
## وكلاء الذكاء الاصطناعي

يمكن لأي وكيل مبني بـ[Laravel AI SDK](/docs/{{version}}/ai-sdk) أن يجيب عن رسائل البوت. يثبّت Converse حزمة AI SDK بوصفها تبعية، وينشر `converse:install` التهجيرات التي يحتاج إليها الوكلاء لتخزين سجل المحادثة.

<a name="agent-bots"></a>
### بوتات الوكلاء

ينبغي أن يستخدم الوكيل الذي يجيب عن رسائل البوت السمة (trait) المسماة [`RemembersConversations`](/docs/{{version}}/ai-sdk#remembering-conversations) في AI SDK ليحتفظ بالرسائل السابقة من كل محادثة في سجل محادثته. يولّد تشغيل `make:bot` مع `--agent` وكيلًا يستخدم هذه السمة بالفعل، أو يمكنك توليد وكيل بالأمر `make:agent` من AI SDK وإضافة السمة بنفسك:

```shell
php artisan make:bot SupportAgent --agent
```

بعد تسجيله بالتابع `Converse::agent`، يجيب الوكيل عن الإشارات والرسائل المباشرة والرسائل في المحادثات المشترَك فيها، ويعرض Converse مؤشر كتابة أثناء عمله. وبخلاف بوت المعالج، لا ينتظر بوت الوكيل انتهاء دور جارٍ: فإذا وصلت رسالة جديدة أثناء الدور، يوقف Converse الدور الحالي ويبدأ دورًا جديدًا بكل الرسائل المنتظرة. ولا يلغي إيقاف الدور عملًا نفّذته أداة بالفعل.

في Slack وTelegram و`converse:chat`، لا تجيب بوتات الوكلاء عن أوامر الشرطة المائلة. ولمعالجة أوامر الشرطة المائلة، [اقرن الوكيل بمعالج](#combining-agents-and-handlers) ينفّذ `HandlesCommands`. وفي الاتصال `web`، لا تُعامَل الرسالة التي تبدأ بـ`/` أمرَ شرطة مائلة إلا إذا كان معالج البوت ينفّذ `HandlesCommands`. وإلا وصلت إلى الوكيل رسالةً عادية.

افتراضيًا، يشترك بوت الوكيل في كل محادثة يُشار إليه فيها، فلا تحتاج الردود اللاحقة إلى إشارة أخرى. استدعِ `unsubscribeFromMentions` في `routes/bot.php` لاشتراط الإشارة في كل رسالة:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->unsubscribeFromMentions();
```

إذا احتجت إلى اختيار الوكيل الذي يتولى الدور وقت التشغيل، فمرّر دالة مغلقة إلى `Converse::agent`. يمرّر Converse إلى الدالة المغلقة المحادثة الحالية `Thread`:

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

ويمكن لدالتك المغلقة أيضًا أن تعرّف المعامل `$message` لتتلقى أحدث `BotEvent`، مثلًا لتمرير المرسل إلى وكيلك. وفي الأدوار المجدولة و[التي يبدؤها موجّه نصي](#prompting-agents)، يكون ذلك المستخدم مجهولًا:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Contracts\BotEvent;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', fn (BotEvent $message) => new SupportAgent($message->user()))
    ->connection('slack');
```

وفي [الاتصال `web`](#web-chat)، أو عند [المحادثة من الطرفية](#chatting-from-the-terminal) مع `--user`، يمكن لدالتك المغلقة أن تعرّف أيضًا المعامل `$participant` لتتلقى مالك المحادثة. وهو في العادة المستخدم المصادَق عليه في تطبيقك، فيمكنك تمريره إلى وكيلك وأدواته لحصر الاستعلامات في سجلاته الخاصة:

```php
use App\Ai\Agents\Assistant;
use App\Models\User;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', fn (?User $participant) => new Assistant($participant))
    ->connection('web');
```

> [!WARNING]
> تعمل أدوار الويب على قائمة الانتظار، حيث لا يوجد مستخدم مصادَق عليه، لذا يُرجع `auth()->user()` القيمة `null` داخل وكيلك وأدواته. مرّر `$participant` إلى وكيلك بدلًا من ذلك. وتكون قيمة `$participant` هي `null` للـ[ضيوف](#allowing-guests) وفي الاتصالات الأخرى، إلا إذا حادثت البوت من الطرفية بالخيار `--user`.

<a name="agent-tools"></a>
### أدوات الوكيل

يمنح Converse كل بوت وكيل أدوات مضمّنة للتفاعل مع المحادثة الحالية. وبهذه الأدوات يستطيع الوكيل قراءة سجل المحادثة، والبحث عن المستخدمين والقنوات، وتنزيل المرفقات، وإضافة التفاعلات وإزالتها، وإدارة الاشتراكات في المحادثات. وتُجمَّع الأدوات بحسب القدرة:

<div class="overflow-auto">

| المجموعة | الأدوات | مفعّلة افتراضيًا |
| --- | --- | --- |
| `threadContext` | `ListMessages`, `ListUsers`, `GetUser`, `GetChannel`, `DownloadAttachment` | نعم |
| `reactions` | `AddReaction`, `RemoveReaction` | نعم |
| `subscriptions` | `Subscribe`, `Unsubscribe` | نعم |
| `messaging` | `SendMessage`, `EditMessage`, `DeleteMessage`, `UpdateStatus` | لا |
| `cards` | `SendCard`, `EditCard` | لا |

</div>

لا يسجّل Converse إلا الأدوات المدعومة في المحادثة الحالية. فمثلًا، لا تُسجَّل أدوات التفاعلات إلا عندما تدعم المنصة [التفاعلات](#capabilities)، ولا تُسجَّل `ListUsers` و`GetChannel` و`Subscribe` و`Unsubscribe` في الرسائل المباشرة. وبما أن محادثة الويب لها مستخدم واحد ولا قناة لها، فلا يتلقى الوكلاء على الاتصال `web` أيًّا من الأدوات الافتراضية.

ولتعطيل أدوات افتراضية محددة لبوت وكيل، استدعِ `withoutTools` في `routes/bot.php`:

```php
use App\Ai\Agents\SupportAgent;
use Laravel\Converse\Ai\Tools\Subscribe;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->connection('slack')
    ->withoutTools([Subscribe::class]);
```

المجموعتان `messaging` و`cards` معطّلتان افتراضيًا. ولتفعيلهما، أرجعهما من التابع `tools` في وكيلك باستخدام `Converse::tools()`:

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

تتيح أدوات `cards` للوكيل إرسال [بطاقات](#cards) تفاعلية بأزرار. والنقر على أحد هذه الأزرار يبدأ دورًا جديدًا للوكيل. ولمعالجة النقرات على الأزرار بشيفرة PHP الخاصة بك بدلًا من ذلك، [اقرن الوكيل بمعالج](#combining-agents-and-handlers) ينفّذ [`HandlesActions`](#handling-button-clicks). ويظل Converse يعالج أزرار الموافقة على الأدوات تلقائيًا.

وفي Slack، يمكنك أيضًا إرجاع `SendEphemeralMessage` من التابع `tools` في وكيلك لإرسال رد لا يراه إلا المستخدم الذي بدأ الدور. وبخلاف الأدوات المجمّعة، فإن `SendEphemeralMessage` [تتطلب موافقة](#tool-approvals) افتراضيًا. استدعِ `withoutApproval` إذا كان ينبغي للوكيل إرسال رسائل مؤقتة دون أن يسأل:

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

تعمل [أدوات AI SDK](/docs/{{version}}/ai-sdk#tools) الخاصة بك إلى جانب أدوات Converse. ولتسجيل أداة مخصصة بشرط يعتمد على المحادثة، أضف التابع `shouldRegister` إلى الأداة. يمرّر Converse إليه المحادثة الحالية `Thread`، ويحقن أي تبعيات أخرى محدَّدة الأنواع (type-hinted) من [حاوية الخدمات](/docs/{{version}}/container)، ولا يسجّل الأداة إلا إذا أرجع التابع `true`:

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

لا يستدعي Converse التابع `shouldRegister` إلا عندما يجيب بوت عن رسالة في محادثة. وإذا أرسلت موجّهًا نصيًا إلى الوكيل مباشرة، كما في `(new SupportAgent)->prompt('...')`، فإن أداتك المخصصة تُسجَّل دائمًا، بينما تكون المجموعات التي يُرجعها `Converse::tools()` فارغة لأنها تتطلب محادثة نشطة.

<a name="using-the-current-thread-in-tools"></a>
#### استخدام المحادثة الحالية في الأدوات

يمكن لأدواتك المخصصة أيضًا أن تتعامل مع المحادثة الحالية، كأن ترسل بطاقة. استخرج `Laravel\Converse\ThreadContext` من [حاوية الخدمات](/docs/{{version}}/container) واستدعِ التابع `thread` فيه، وهو يُرجع `null` عندما ترسل موجّهًا نصيًا إلى الوكيل مباشرة خارج أي بوت:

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

كلما استدعى بوت وكيل أداة [تتطلب موافقة](/docs/{{version}}/ai-sdk#human-tool-approval)، أوقف Converse الدور مؤقتًا وأرسل بطاقة فيها الزران **Approve** و**Reject**. وعندما يستجيب المستخدم، يستأنف Converse الدور. وتعمل أدواتك التي تتطلب موافقة تلقائيًا دون أي إعداد إضافي.

> [!NOTE]
> تتطلب الموافقة على الأدوات وكيلًا يستخدم السمة (trait) `RemembersConversations`.

لا تتطلب مجموعات الأدوات المضمّنة في Converse موافقة افتراضيًا. ولاشتراط الموافقة على أدوات محددة، مرّر أسماء أصنافها إلى `requireApproval` في مجموعة الأدوات:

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

يشترط استدعاء `requireApproval` دون وسائط الموافقة على كل أداة في تلك المجموعة تدعم ذلك. أما أدوات `threadContext` والأداة `UpdateStatus` فلا تتطلب موافقة أبدًا.

لا يستطيع الردّ على طلب الموافقة إلا المستخدم الذي بدأت رسالته الدور. وفي الأدوار [المجدولة](#scheduled-turns) و[التي يبدؤها موجّه نصي](#prompting-agents)، حيث لم يبدأ الدور أي مستخدم، يستطيع أي شخص في المحادثة الردّ.

يمكن للمستخدمين الردّ بالنقر على زر أو بالرد بكلمة واحدة مثل `yes` أو `approve` أو `no` أو `reject`. وفي المنصات التي لا توجد فيها أزرار، مثل [GitHub](#github-platform-differences)، يكون الردّ بنص هو الخيار الوحيد.

تعرض بطاقة الموافقة جميع وسائط الأداة كاملة. وإذا كانت الوسائط أكبر من أن تعرضها المنصة، يرفض Converse تشغيل الأداة ويُعلم المستخدم في المحادثة بأن الطلب أكبر من أن تمكن مراجعته.

وفي منصات المحادثة، تنتهي صلاحية الموافقات المعلّقة بعد ساعة واحدة افتراضيًا. ولتغيير هذه المدة، أضف `approval_ttl` بالثواني إلى المصفوفة `turns` في `config/converse.php`:

```php
'turns' => [
    // ...
    'approval_ttl' => 7200,
],
```

يطلق Converse [الحدثين](/docs/{{version}}/events) `ApprovalRequested` و`ApprovalResolved` في منصات المحادثة عند طلب الموافقات والبتّ فيها. سجّل مستمعين في التابع `boot` من `AppServiceProvider` لتدقيق كل قرار أو تسجيله:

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

وفي الاتصال `web`، يصيّر المتصفح طلبات الموافقة ويرسلها بدلًا من ذلك، ويطلق Converse الحدثين `WebApprovalRequested` و`WebApprovalResolved`. ولمعالجة الموافقات في واجهتك الأمامية، راجع [الموافقة على الأدوات في المتصفح](#approving-tools-in-the-browser).

<a name="scheduled-turns"></a>
### الأدوار المجدولة

يمكن لبوت وكيل أن يعمل وفق جدول عبر [مجدول المهام](/docs/{{version}}/scheduling) في Laravel. في `routes/bot.php`، استدعِ `schedule` مع موجّه نصي واسم اختياري للجدول، واستدعِ `in` لاختيار الوجهة، ثم سلسِل أيًّا من [توابع التكرار في المجدول](/docs/{{version}}/scheduling#schedule-frequency-options):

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

يسمّي الوسيط الثاني الاختياري الجدول لتتمكن من تشغيله بالأمر `converse:schedule:run`. وبما أن الاسم الافتراضي هو اسم البوت، فأعطِ كل جدول اسمًا فريدًا عندما يعرّف البوت أكثر من جدول.

يقبل التابع `in` معرّف قناة أو اسمها مثل `#general`، وفي Slack يقبل أيضًا اسم مستخدم مثل `@taylor` لإرسال رسالة مباشرة. ويمكنك تكرار `in` في السلسلة عدة مرات لاستهداف عدة وجهات، بعد استدعاء `connection`.

وإذا قرر الوكيل أنه لا يوجد ما يُبلَّغ عنه، كأن يُطلب منه نشر عمليات النشر الفاشلة ولا تفشل أي عملية، فلا يرسل Converse أي رسالة. وعندما ينشر الوكيل رسالة، يستطيع المستخدمون الردّ في تلك المحادثة دون الإشارة إلى البوت.

تستخدم الجداول المنطقة الزمنية لتطبيقك افتراضيًا. اضبط `CONVERSE_SCHEDULES_TIMEZONE` في `.env` لتغيير القيمة الافتراضية لكل الجداول، أو سلسِل `timezone` على جدول واحد:

```php
->weekdays()
->dailyAt('09:00')
->timezone('Europe/Lisbon');
```

ولتعطيل كل الأدوار المجدولة، كما في جهازك المحلي، اضبط `CONVERSE_SCHEDULES_ENABLED=false` في `.env`.

اعرض كل جدول مسجّل بالأمر `converse:schedule:list`، أو أرسل جدولًا فورًا إلى قائمة الانتظار بالأمر `converse:schedule:run`:

```shell
php artisan converse:schedule:list

php artisan converse:schedule:run support daily-summary
```

> [!NOTE]
> تتطلب الأدوار المجدولة [مجدولًا](/docs/{{version}}/scheduling#running-the-scheduler) قيد التشغيل وعامل قائمة انتظار معًا.

<a name="prompting-agents"></a>
### إرسال موجّه نصي إلى الوكلاء

عندما ينبغي أن يؤدي حدث في تطبيقك إلى بدء دور للوكيل، مثل فشل عملية نشر داخل مستمع حدث أو مهمة مُدرجة في قائمة الانتظار، فاستدعِ `prompt` على محادثة تحصل عليها من بوت الوكيل. وكما في الأدوار المجدولة، يعمل الدور الذي يبدؤه موجّه نصي على قائمة الانتظار:

```php
use Laravel\Converse\Facades\Converse;

Converse::bot('support')
    ->thread('slack', '#deployments')
    ->prompt("Deployment {$deployment->id} failed. Find out why and tell the team.");
```

مرّر الوسيط `key` لجعل الموجّه النصي مُتماثل الأثر (idempotent). يتجاهل Converse أي موجّه نصي لاحق بالمفتاح نفسه في المحادثة نفسها، فيمنع مهمة أعيدت محاولتها من إطلاق أدوار مكررة:

```php
->prompt('Summarize the incident.', key: "incident-{$incident->id}");
```

وبخلاف رسالة المستخدم الواردة، ينتظر الدور الذي يبدؤه موجّه نصي انتهاء أي دور نشط في المحادثة بدلًا من مقاطعته. وكما في الأدوار المجدولة، لا ينشر Converse شيئًا إذا قرر الوكيل أنه لا يوجد ما يُبلَّغ عنه.

<a name="handlers"></a>
## المعالجات

تجيب بوتات المعالجات عن الرسائل بشيفرة PHP الخاصة بك بدلًا من وكيل ذكاء اصطناعي. فمثلًا، قد يشغّل بوت معالج عملية نشر عندما يكتب أحدهم `/deploy`، أو ينشر بطاقة تفاعلية عندما يحتاج طلب إلى مراجعة.

<a name="creating-handlers"></a>
### إنشاء المعالجات

ولّد معالجًا جديدًا في `app/Bots` باستخدام أمر Artisan المسمى `make:bot`:

```shell
php artisan make:bot DeployBot
```

يستخرج Converse المعالجات من [حاوية الخدمات](/docs/{{version}}/container)، ولذلك يمكنك تحديد أنواع أي تبعيات في الدالة البانية (constructor). ونفّذ العقد (contract) الخاص بكل نوع من الأحداث ينبغي أن يتلقاه معالجك:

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

يوفّر Converse عقود المعالجات هذه في `Laravel\Converse\Contracts`، مرتبة بحسب ترتيب فحص Converse لها:

<div class="overflow-auto">

| العقد | التابع | ما يتلقاه |
| --- | --- | --- |
| `HandlesDirectMessages` | `handleDirectMessage` | الرسائل المرسلة مباشرة إلى البوت. |
| `HandlesSubscribedMessages` | `handleSubscribedMessage` | الرسائل في [المحادثات المشترَك فيها](#subscriptions). |
| `HandlesMentions` | `handleMention` | الرسائل التي تشير إلى البوت. |
| `HandlesMessages` | `handleMessage` | أي رسالة أخرى. |
| `HandlesMessageUpdates` | `handleMessageUpdate` | الرسائل المعدّلة. |
| `HandlesMessageDeletions` | `handleMessageDeletion` | الرسائل المحذوفة. |
| `HandlesCommands` | `handleCommand` | أوامر الشرطة المائلة. |
| `HandlesActions` | `handleAction` | النقرات على الأزرار والاختيارات من القوائم. |
| `HandlesReactions` | `handleReaction` | تفاعلات الرموز التعبيرية (emoji). |
| `HandlesFallback` | `handleFallback` | أي حدث لا يعالجه أي تابع آخر. |

</div>

لا يستدعي Converse إلا أول تابع مطابق في هذا الجدول، حتى لو طابقت الرسالة عدة عقود، ويتجاهل دائمًا الأحداث التي يطلقها بوتك نفسه.

لا ينفّذ المعالج الذي يولّده `make:bot` سوى `HandlesMentions`. وفي [المحادثة من الطرفية](#chatting-from-the-terminal) و[محادثة الويب](#web-chat)، حيث تكون كل رسالة رسالة مباشرة، يوجّه Converse تلك الرسائل إلى `handleMention` ليعمل المعالج المولَّد دون إعداد مسبق.

<a name="bot-events"></a>
### أحداث البوت

يتلقى كل تابع في المعالج حدثًا من `Laravel\Converse\BotEvents`، مثل الحدث `Message` الذي يُمرَّر إلى `handleMention`. ويوفّر كل حدث التابع `thread` الذي يُرجع [`Thread`](#threads) الخاص بالحدث:

<div class="overflow-auto">

| الحدث | التوابع |
| --- | --- |
| `Message` | `id`, `text`, `user`, `sentAt`, `isMention`, `isDirectMessage`, `isEdited`, `isScheduled`, `attachments`, `batch`, `others`, `addReaction`, `removeReaction` |
| `Command` | `name`, `text`, `user` |
| `Action` | `actionId`, `value`, `messageId`, `user` |
| `Reaction` | `emoji`, `is`, `isAdded`, `messageId`, `user` |
| `MessageUpdated` | `message` |
| `MessageDeleted` | `messageId`, `deletedAt` |

</div>

يُرجع التابع `user` في الحدث نسخة من `Laravel\Converse\User` تحوي التوابع `id` و`name` و`username` و`isBot` و`isAnonymous`. ويُرجع `name` و`username` القيمة `null` عندما لا توفّرهما المنصة، ويُرجع `isAnonymous` القيمة `true` للضيوف وللأدوار المجدولة.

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

وبما أن كل منصة تسمّي الرموز التعبيرية بطريقة مختلفة، فقارن التفاعلات بحالات التعداد `Emoji` باستخدام `is`:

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

تعيّن كل منصة معرّف مستخدم خاصًا بها، مثل `U0123456789` في Slack، لذا يكون للشخص نفسه معرّف مختلف في كل منصة. يستطيع Converse ربط كل حساب على منصة بأحد مستخدمي تطبيقك. أولًا، انشر التهجير الذي يخزّن عمليات الربط ثم شغّله:

```shell
php artisan vendor:publish --tag=converse-account-migrations

php artisan migrate
```

يخزّن التهجير مستخدم التطبيق في عمود `morphs`. وإذا كانت مفاتيح مستخدميك من نوع UUID أو ULID، فغيّره إلى `uuidMorphs` أو `ulidMorphs` في التهجير المنشور قبل تنفيذه.

وبمجرد ربط حساب على منصة، يُرجع التابع `account` في [حدث البوت](#bot-events) مستخدم التطبيق الذي يملكه، أو `null` إذا لم يربط أحد الحساب بعد:

```php
public function handleMessage(Message $message): void
{
    $user = $message->account();

    // ...
}
```

وبما أن الدالة المغلقة لبوت الوكيل تقبل [`$participant`](#agent-bots) الخاص بمحادثة الويب و`$message` الوارد معًا، فيمكن لتعريف بوت واحد أن يحدّد مستخدم التطبيق عبر كل الاتصالات:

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

للرد على من ربطوا حساباتهم فقط، أضف [البرمجية الوسيطة](#middleware) `RequireLinkedAccount` إلى بوتك:

```php
use Laravel\Converse\Accounts\RequireLinkedAccount;

Converse::agent('support', SupportAgent::class)
    ->connection('slack', 'telegram', 'github')
    ->middleware(RequireLinkedAccount::class);
```

تُسقط البرمجية الوسيطة أحداث الأشخاص الذين لم يربطوا حسابًا، وترسل إليهم رابطًا بدلًا من ذلك. ومن يفتح الرابط يصبح مالك الحساب على المنصة، لذا لا ترسل البرمجية الوسيطة الرابط إلا حيث يراه المرسل وحده: في الرسالة المباشرة التي كتب منها المستخدم، أو رسالةً مؤقتة في Slack، أو رسالةً مباشرة في Telegram. وعندما لا يستطيع البوت مراسلة مستخدم Telegram أولًا، فإنه يطلب منه أن يرسل إليه رسالة مباشرة. وإلى أن يربط المستخدم حسابه، يواصل البوت عرض الرابط نفسه. أما أحداث البوتات الأخرى وقنوات Telegram فلا يمكن ربطها، لذا تُسقطها البرمجية الوسيطة دون إرسال رابط. ولا تنطبق البرمجية الوسيطة على محادثة الويب ولا على الطرفية، حيث تحدد [إعدادات حارس الاتصال والضيوف](#web-chat) من يحق له المحادثة، ويُرجع التابع `account` القيمة `null` فيهما.

يفتح الرابط صفحة تأكيد في تطبيقك، خلف البرمجيتين الوسيطتين `web` و`auth`. وكما في [Laravel Fortify](/docs/{{version}}/fortify)، لا يأتي Converse بهذه الصفحة، لذا ينبغي أن تخبره بكيفية تصييرها باستخدام التابع `linkAccountView`، وعادةً في التابع `boot` في `AppServiceProvider` بتطبيقك. تتلقى الدالة المغلقة كائن `PendingLink` يصف الحساب على المنصة:

```php
use Laravel\Converse\Accounts\PendingLink;
use Laravel\Converse\Facades\Converse;

Converse::linkAccountView(fn (PendingLink $link) => view('accounts.link', [
    'platform' => $link->platform(),
    'handle' => $link->user()->username() ?? $link->user()->id(),
    'action' => $link->url(),
]));
```

ينبغي أن تطلب الصفحة من المستخدم المسجَّل دخوله التأكيد، وأن ترسل طلب `POST` إلى `url` الخاص بالرابط. فقد يرسل أحدهم إلى مستخدم رابطه الخاص ويطلب منه فتحه، وسيتيح التأكيد حينئذٍ لحساب المحادثة الخاص بذلك الشخص أن يتصرف بصفة المستخدم. لذا ينبغي أن تذكر الصفحة اسم المنصة ومعرّف الحساب (handle)، وتطلب من المستخدم المتابعة فقط إذا كان هو من طلب الرابط من البوت. وقد تُزوَّر الأسماء المعروضة، فاعرض المعرّف لا الاسم:

```blade
<form method="POST" action="{{ $action }}">
    @csrf

    <p>Connect the {{ $platform }} account <strong>{{ $handle }}</strong> to your account?</p>

    <p>Only continue if you asked the bot for this link yourself.</p>

    <button type="submit">Connect</button>
</form>
```

بعد أن يؤكد المستخدم، يربط Converse الحساب ويطلق الحدث `Laravel\Converse\Events\AccountLinked` ويعيد توجيه المتصفح إلى `/`، مع إضافة اسم الاتصال إلى الجلسة بوصفه بيانات ومضة (flash) باسم `converse.linked`. ثم يخبر البوت المستخدم بأن الحساب متصل، ويجيب عن الرسالة التي أرسلها المستخدم قبل الربط، فلا يحتاج إلى إرسالها مجددًا. ويمكنك تغيير مسار إعادة التوجيه والبرمجية الوسيطة التي تحمي هذه المسارات وعدد الثواني التي يبقى فيها الرابط صالحًا في القسم `accounts` من ملف الإعدادات `config/converse.php`.

وفي GitHub، كل تعليق عام، لذا ينشر البوت بدلًا من ذلك رابطًا يسجّل دخول المستخدم عبر GitHub. وتسجيل الدخول يثبت من يملك حساب GitHub، فلا يستطيع غريب يفتح الرابط إلا ربط حسابه هو. ولدعم ذلك، أضف معرّف العميل (client ID) وسر العميل (client secret) الخاصين بتطبيق GitHub إلى ملف `.env`، وأضف `https://example.com/converse/accounts/github/callback` بوصفه رابط ردّ النداء (callback URL) للتطبيق. ويفعل الأمر `converse:setup` الأمرين لك عند إنشاء التطبيق. أما إذا كان التطبيق موجودًا مسبقًا، فولّد سر عميل وأضف رابط ردّ النداء في إعدادات التطبيق على GitHub، وإذا كنت قد نشرت ملف الإعدادات `config/converse.php` فأضف الخيارين `client_id` و`client_secret` إلى اتصاله `github`:

```ini
GITHUB_CLIENT_ID=Iv1.0123456789abcdef
GITHUB_CLIENT_SECRET=your-client-secret
```

قد تتغير أسماء الدخول في GitHub، وقد يحصل مستخدم جديد لاحقًا على اسم دخول تخلّى عنه شخص آخر. ولهذا السبب يربط Converse كل حساب GitHub بمعرّفه الرقمي، الذي يقرؤه من webhook كل تعليق، فلا ينتقل الربط مع اسم الدخول إلى مالك جديد.

<a name="linking-accounts-from-your-application"></a>
#### ربط الحسابات من تطبيقك

يمكن للمستخدمين أيضًا بدء الربط من تطبيقك، كما في صفحة الإعدادات. ينشئ التابع `linkCode` رمزًا قصير العمر للمستخدم والاتصال المحدَّدين:

```php
use Laravel\Converse\Facades\Converse;

$code = Converse::linkCode($request->user(), 'telegram');

$code->code(); // link-...
$code->url();  // https://t.me/your_bot?start=link-...
```

وعندما يرسل المستخدم الرمز إلى بوتك في رسالة مباشرة، يربط Converse حسابه على المنصة بمستخدمك ويردّ بأن الحساب متصل. ومن يرسل الرمز أولًا يُربط حسابه، لذا ينبغي أن تعرضه للمستخدم المسجَّل دخوله وحده. ويعمل كل رمز مرة واحدة فقط، ويتوقف عن العمل فورًا الرمز الذي يُنشر في قناة أو مجموعة يستطيع البوت قراءتها. ولا ينقل الرمز أبدًا حسابًا على منصة مربوطًا بالفعل بمستخدم آخر، لذا على ذلك المستخدم إلغاء الربط أولًا. وفي Telegram، يُرجع التابع `url` رابطًا يفتح محادثة مع بوتك ويرسل الرمز نيابةً عن المستخدم. وفي GitHub، يُرجع الرابط الذي يسجّل دخول المستخدم عبر GitHub. وفي Slack، يُرجع `url` القيمة `null`، لذا ينبغي أن تعرض الرمز وتطلب من المستخدم إرساله إلى بوتك في رسالة مباشرة.

ولربط حساب أو البحث عنه أو إلغاء ربطه بنفسك، استخدم التوابع `linkAccount` و`linkedAccount` و`unlinkAccount`. وتُخزَّن كل عملية ربط في صورة النموذج `Laravel\Converse\Models\LinkedAccount`، لذا يمكنك إضافة علاقة إلى نموذج `User` لديك لعرض الحسابات المربوطة بالمستخدم أو إزالتها:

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
### الاشتراكات

استدعِ `subscribe` على محادثة عندما ينبغي أن يتلقى معالجك كل رسالة لاحقة فيها دون الحاجة إلى إشارة أخرى. يوجّه Converse الرسائل اللاحقة في المحادثات المشترَك فيها إلى `handleSubscribedMessage`:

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

استدعِ `unsubscribe` لإيقاف الاستماع إلى المحادثة، أو `isSubscribed` للتحقق من اشتراك البوت فيها حاليًا.

<a name="batched-messages"></a>
### الرسائل المجمّعة

تنتظر الرسائل التي تصل أثناء دور جارٍ لبوت معالج، أو أثناء [التأخير (debouncing)](#debouncing-messages)، حتى الدور التالي، ويمرّر Converse أحدث رسالة إلى معالجك. استدعِ `batch` للمرور على كل رسالة في الدور من الأقدم إلى الأحدث:

```php
foreach ($message->batch() as $turnMessage) {
    // ...
}
```

استدعِ `others` للحصول على الرسائل نفسها باستثناء أحدث رسالة.

<a name="combining-agents-and-handlers"></a>
### الجمع بين الوكلاء والمعالجات

أحيانًا تريد أن يتولى وكيل ذكاء اصطناعي المحادثة المفتوحة بينما تتولى شيفرة PHP الخاصة بك أحداثًا محددة مثل أوامر الشرطة المائلة أو النقرات على الأزرار. مرّر صنف معالج إلى `handler` في بوت الوكيل لديك في `routes/bot.php`:

```php
use App\Ai\Agents\SupportAgent;
use App\Bots\SupportBot;
use Laravel\Converse\Facades\Converse;

Converse::agent('support', SupportAgent::class)
    ->handler(SupportBot::class)
    ->connection('slack');
```

يتلقى معالجك كل نوع من الأحداث تغطيه العقود التي ينفّذها. ويواصل الوكيل تلقي كل ما تبقّى من الإشارات والرسائل المباشرة والرسائل في المحادثات المشترَك فيها والمحادثات التي بدأها البوت، والنقرات على الأزرار، والأدوار [المجدولة](#scheduled-turns) أو [التي يبدؤها موجّه نصي](#prompting-agents). وإذا كان معالجك ينفّذ `HandlesFallback`، فلا يتلقى `handleFallback` إلا الأحداث التي لا يتولاها المعالج ولا الوكيل.

وتذكّر أن `HandlesMessages` تلتقط كل رسالة لم يتولَّها عقد معالج آخر، بما فيها الإشارات والرسائل المباشرة. فإذا كان معالجك ينفّذ `HandlesMessages`، فلن يجيب الوكيل إلا عن النقرات على الأزرار والأدوار المجدولة أو التي يبدؤها موجّه نصي.

<a name="threads"></a>
## المحادثات

يمثّل `Laravel\Converse\Thread` محادثة (thread) واحدة على منصة، مثل سلسلة ردود في Slack أو مشكلة (issue) في GitHub. وداخل أداة ذكاء اصطناعي، يمكنك الوصول إلى المحادثة النشطة عبر [سياق المحادثة](#using-the-current-thread-in-tools).

وللنشر خارج الدور، كما في مهمة مُدرجة في قائمة الانتظار، استخرج محادثة بالتابع `thread` على أي بوت. مرّر اسم الاتصال ومعرّف القناة أو اسمها ومعرّف المحادثة اختياريًا. وبدون معرّف المحادثة، ينشر Converse مباشرة في القناة، وهو ما لا تدعمه GitHub:

```php
use Laravel\Converse\Facades\Converse;

$channel = Converse::bot('support')->thread('slack', '#support');

$thread = Converse::bot('support')->thread('slack', '#support', '1712345678.000100');

$issue = Converse::bot('support')->thread('github', 'laravel/converse', '42');
```

يُرجع `Converse::bot` أي بوت مسجّل، سواء كان بوت وكيل أو بوت معالج. وكما في `in` في [الأدوار المجدولة](#scheduled-turns)، يحوّل `thread` أسماء القنوات مثل `#support` إلى معرّفاتها على المنصة.

وللردّ على محادثة لاحقًا، كما عند اكتمال مهمة طويلة التشغيل، خزّن قيم `connection` و`channel()->id()` و`id` الخاصة بالمحادثة ومرّرها مجددًا إلى `thread`:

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

استدعِ `send` بسلسلة نصية أو نسخة من `Markdown` أو [بطاقة](#cards). وهو يُرجع نسخة من `SentMessage`:

```php
use Laravel\Converse\Markdown;

$thread->send('Deployment complete.');

$thread->send(Markdown::make('**Deployed**. See the [release notes](https://example.com).'));
```

وللإشارة إلى مستخدم، أدرج `$thread->mention($user)` داخل رسالة `Markdown`:

```php
$thread->send(Markdown::make('Reviewed by '.$thread->mention($message->user())));
```

استدعِ `sendEphemeral` لإرسال رسالة لا يراها إلا المستخدم الذي أطلق الحدث. وفي المنصات التي لا تدعم الرسائل المؤقتة، يرسل Converse إلى المستخدم رسالة مباشرة بدلًا من ذلك، وداخل الرسالة المباشرة يرسل ردًّا عاديًا. وخارج الدور، مرّر المستلم وسيطًا ثانيًا:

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

وإلى جانب حالات التعداد `Emoji`، تقبل توابع التفاعل رمزًا تعبيريًا أو اسمًا مختصرًا له مثل `'👀'` أو `'eyes'`. وتحدّد كل منصة التفاعلات التي تستطيع البوتات استخدامها. وتعمل `ThumbsUp` و`ThumbsDown` و`Heart` و`Party` و`Eyes` في Slack وTelegram وGitHub جميعها.

> [!NOTE]
> تسمح Telegram بتفاعل واحد لكل رسالة من بوتك، لذا تؤدي إضافة تفاعل جديد إلى استبدال السابق.

<a name="typing-indicators"></a>
### مؤشرات الكتابة

استدعِ `updateStatus` لعرض مؤشر الكتابة في المنصة، و`clearStatus` لإخفائه. وتعرض Slack و`converse:chat` أيضًا نص الحالة الذي تمرّره، وقيمته الافتراضية «is thinking...» عند حذفه. ولا تعرض Slack نص الحالة إلا داخل المحادثات، وتتجاهل Telegram وTeams النص، وفي المنصات التي لا تدعم مؤشرات الكتابة مثل GitHub لا يفعل التابعان شيئًا:

```php
$thread->updateStatus('Searching the docs...');

$thread->clearStatus();
```

<a name="thread-metadata"></a>
### البيانات الوصفية للمحادثة

يمكن لكل محادثة أن تحفظ بيانات وصفية على هيئة أزواج مفتاح وقيمة في قاعدة بياناتك ليحتفظ بوتك بالحالة عبر الأدوار:

```php
$thread->putMeta('step', 'awaiting-order-number');

$step = $thread->meta('step', 'start');

$thread->forgetMeta('step');
```

مرّر قيمة افتراضية وسيطًا ثانيًا إلى `meta` عندما قد لا يكون المفتاح موجودًا بعد.

<a name="message-history"></a>
### سجل الرسائل

استدعِ `messages` لاسترجاع ما يصل إلى 500 رسالة من المحادثة، الأحدث أولًا. ومرّر معرّف أقدم رسالة قرأتها بوصفه `cursor` للرجوع إلى صفحات أقدم. وفي المنصات التي لا توفر واجهة API للسجل، مثل Telegram وTeams، يُرجع Converse بدلًا من ذلك الرسائل المخزنة في قاعدة بياناتك لتلك المحادثة:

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
### القنوات والرسائل المباشرة

للنشر في القناة الأم بدلًا من الرد داخل المحادثة، استدعِ `forChannel`، وهو يُرجع `Thread` يستهدف القناة نفسها. وبما أن كل تعليق في GitHub يقع على مشكلة (issue) أو طلب دمج (pull request)، فإن محادثات القناة غير متاحة في GitHub:

```php
$thread->forChannel()->send('Deployment v2.0 is live.');
```

استدعِ `channel` للحصول على نسخة من `Channel` تحوي التوابع `id` و`name` و`memberCount` و`isDirectMessage`. وأي حقل لا توفره المنصة تكون قيمته `null`.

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

تدعم كل منصة مجموعة مختلفة من الميزات. يرمي Converse الاستثناء `UnsupportedCapabilityException` إذا عدّلت أو حذفت أو تفاعلت أو أرسلت مرفقًا أو أرسلت رسالة مؤقتة أو فتحت رسالة مباشرة في منصة لا تدعم ذلك. تحقق من الدعم مسبقًا باستخدام `supports` وتعداد `Capability`:

```php
use Laravel\Converse\Enums\Capability;

if ($thread->supports(Capability::EditMessage)) {
    $sent->edit('Updated.');
}
```

يبيّن هذا الجدول المنصات التي تدعم حالات التعداد `Capability` الأكثر شيوعًا:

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

البطاقات رسائل منظّمة يصيّرها كل مشغّل بصيغته الأصلية. فتتلقى Slack كتل Block Kit، وتتلقى Telegram نصًا منسّقًا مع لوحة مفاتيح مضمّنة (inline keyboard)، وتتلقى GitHub صيغة GitHub Flavored Markdown، وتتلقى Microsoft Teams بطاقات Adaptive Cards. وفي الاتصال `web`، لا تصيّر البطاقات سوى نصها الاحتياطي دون أزرار أو قوائم:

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
| `Table` | ترويسات وصفوف وتعليق توضيحي اختياري. |
| `Section` | مجموعة من العناصر. |
| `Divider` | فاصل. |
| `Link` | رابط. |
| `Actions` | صف من عناصر التحكم. |
| `Button` | زر يرسل إجراءً (action) إلى بوتك. |
| `LinkButton` | زر يفتح رابط URL. |
| `Select` و`RadioSelect` | قائمة خيارات. |

</div>

البطاقات وعناصرها غير قابلة للتغيير (immutable). فالتوابع مثل `withLabel` و`primary` تُرجع نسخة جديدة، لذا سلسِلها أو أسنِد النسخة المُرجَعة إلى متغير.

يرمي Converse الاستثناء `InvalidCardException` عندما تتجاوز البطاقة حدود المنصة، كأن يزيد عدد عناصر التحكم في صف `Actions` على 25 أو يزيد عدد الخيارات في `Select` على 100.

<a name="handling-button-clicks"></a>
### معالجة النقرات على الأزرار

عندما ينقر المستخدم على `Button`، يمرّر Converse حدث `Action` إلى التابع `handleAction` في معالجك، شريطة أن ينفّذ معالجك `HandlesActions`. استدعِ `actionId` لقراءة معرّف الزر و`value` لقراءة قيمته. وفي العادة ستعدّل البطاقة بعد معالجة النقرة كي لا يُنقر على الأزرار مرة أخرى:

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

ولإعادة توجيه النقرات إلى تطبيق آخر بدلًا من معالجتها في بوتك، استدعِ `withCallbackUrl` مع رابط HTTPS عام. يرسل Converse كل نقرة بطلب POST من مهمة في قائمة الانتظار، وإضافة `once` إلى السلسلة تجعله يسلّم النقرة الأولى فقط:

```php
use Laravel\Converse\Cards\Button;

Button::make('approve-refund')
    ->withLabel('Approve')
    ->withCallbackUrl('https://example.com/webhooks/refunds')
    ->once();
```

يرسل كل طلب ردّ نداء (callback) متنًا بصيغة JSON يحوي `type` و`actionId` و`value` و`user` و`threadId` و`messageId` و`deliveryId`. وتبقى القيمة `deliveryId`، التي تظهر أيضًا في الترويسة `Converse-Delivery`، ثابتة عبر إعادات المحاولة، لتتمكن من إزالة التكرار في عمليات التسليم.

يخزّن Converse أزرار ردّ النداء مؤقتًا لمدة 30 يومًا. وبعد أول نقرة على زر `once`، أو بعد انتهاء صلاحية الزر، تعود النقرات إلى بوتك بوصفها أحداث `Action` عادية، لذا ينبغي أن يتجاهل `handleAction` معرّفات الإجراءات التي لا يتوقعها.

يوقّع Converse كل طلب ردّ نداء باستخدام `CONVERSE_CALLBACKS_SIGNING_SECRET`، ويجب ضبطه على سر عشوائي مخصص. ويرمي إرسال زر ردّ نداء دون هذا السر الاستثناء `InvalidActionCallbackException`. وإذا كان التطبيق المستقبِل يستخدم Converse أيضًا، فأرفق البرمجية الوسيطة `converse.signed` بنقطة النهاية. تردّ `converse.signed` بالرمز `403` عندما يكون التوقيع غير صالح، أو يبعد الطابع الزمني أكثر من خمس دقائق، أو يُعاد استخدام قيمة nonce. عرّف المسار في `routes/api.php`، أو استثنِه من الحماية من CSRF، لأن Converse لا يرسل رمز CSRF:

```php
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/refunds', function () {
    // ...
})->middleware('converse.signed');
```

مرّر عددًا من الثواني بوصفه معاملًا للبرمجية الوسيطة لتضييق نافذة الطابع الزمني أو توسيعها:

```php
->middleware('converse.signed:60');
```

وإذا كان التطبيق المستقبِل لا يستخدم Converse، فخزّن السر المشترك في قيمة إعدادات مثل `services.converse.signing_secret` وتحقق من `Converse-Signature` بنفسك. تحوي الترويسة `v1=` متبوعةً بتجزئة HMAC SHA-256 لكل من `Converse-Timestamp` و`Converse-Nonce` ومتن الطلب الخام، موصولةً بنقاط. ارفض الطلبات التي يكون `Converse-Timestamp` فيها قديمًا جدًا:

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

يرسل العنصران `Select` و`RadioSelect` أيضًا حدث `Action` عندما يختار المستخدم خيارًا. يُرجع `actionId` معرّف القائمة، ويُرجع `value` قيمة الخيار المحدَّد:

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

تصيّر Slack العنصر `Select` قائمةً منسدلة، و`RadioSelect` أزرار اختيار (radio). وتصيّر Telegram كل خيار زرًّا، وتصيّر Teams العنصر `Select` قائمةً منسدلة و`RadioSelect` أزرار اختيار مع زر إرسال، وتصيّر GitHub الخيارات نصًا.

<a name="link-buttons"></a>
### أزرار الروابط

استخدم `LinkButton` عندما ينبغي أن يفتح الزر رابط URL مباشرة في متصفح المستخدم بدلًا من إرسال حدث `Action` إلى بوتك:

```php
use Laravel\Converse\Cards\LinkButton;

LinkButton::make('View the order', 'https://example.com/orders/1042');
```

<a name="raw-platform-payloads"></a>
### الحمولات الخام للمنصات

عندما تحتاج إلى تنسيق خاص بمنصة يتجاوز ما توفره `Card`، مرّر اسم المشغّل والحمولة الخام (payload) إلى `withRaw`. وتظل المنصات الأخرى تصيّر البطاقة القياسية:

```php
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Cards\Text;

Card::make('Release notes')
    ->withChildren(Text::make('Version 2.0 has shipped.'))
    ->withRaw('slack', ['blocks' => [
        ['type' => 'section', 'text' => ['type' => 'mrkdwn', 'text' => '*Version 2.0* has shipped.']],
    ]]);
```

وفي GitHub، ضع نص Markdown الخاص بالتعليق في المفتاح `body` من الحمولة الخام:

```php
->withRaw('github', ['body' => "> [!TIP]\n> **Version 2.0** has shipped."]);
```

وفي Microsoft Teams، مرّر بطاقة Adaptive Card نفسها بوصفها الحمولة الخام:

```php
->withRaw('teams', [
    'type' => 'AdaptiveCard',
    'version' => '1.5',
    'body' => [['type' => 'TextBlock', 'text' => '**Version 2.0** has shipped.', 'wrap' => true]],
]);
```

<a name="attachments"></a>
## المرفقات

قبل تمرير الرسالة إلى بوتك، ينزّل Converse كل ملف مرفق ويخزّنه على قرص المرفقات الذي ضبطته. اقرأ الملفات المخزّنة بالتابع `$message->attachments()`:

```php
foreach ($message->attachments() as $attachment) {
    $name = $attachment->name();
    $mimeType = $attachment->mimeType();
    $contents = $attachment->contents();

    $attachment->store('exports/'.$name);
}
```

افتراضيًا، يقبل Converse حتى 5 ملفات لكل رسالة، بحجم أقصى 10 ميغابايت للملف الواحد، ويقتصر على الصور وملفات PDF والنصوص العادية وملفات CSV. ويتحقق Converse من نوع MIME لكل ملف من محتواه لا من اسمه. اضبط هذه الحدود ضمن `attachments` في `config/converse.php`، حيث تقبل `mime_types` محارف بديلة (wildcards) مثل `image/*`. وتنطبق الحدود نفسها على عمليات الرفع في [الاتصال `web`](#web-chat)، الذي يرفض الرسائل التي تتجاوزها باستجابة `422`.

لا تُخزَّن الملفات التي تفشل في هذه الفحوص. افحص الملفات المتخطّاة بالتابع `unavailableAttachments` واقرأ سبب رفض كل منها بالتابع `unavailable`:

```php
foreach ($message->unavailableAttachments() as $attachment) {
    $message->thread()->send(
        "I skipped {$attachment->name()}: {$attachment->unavailable()}."
    );
}
```

لا ترسل GitHub المرفقات إلى البوتات، لذا يُرجع `attachments` دائمًا مجموعة فارغة في GitHub.

> [!WARNING]
> بما أن المستخدمين هم من يرفعون هذه الملفات، يرفض Converse تخزينها على قرص عام. وعندما يعمل عمّال قائمة الانتظار على خوادم منفصلة عن خادم الويب، استخدم [تخزين الكائنات](#database-and-cache) مثل S3 لتتمكن العمليتان من الوصول إلى الملفات.

ولإرسال ملف من بوتك، مرّر نسخة من `Attachment` وتعليقًا توضيحيًا اختياريًا إلى `sendAttachment`:

```php
use Laravel\Converse\Attachment;

$thread->sendAttachment(Attachment::fromStorage('reports/summary.pdf'), "This month's summary.");

$thread->sendAttachment(Attachment::fromPath(storage_path('app/exports/orders.csv')));

$thread->sendAttachment(Attachment::fromContents($csv, 'export.csv', 'text/csv'));
```

<a name="web-chat"></a>
## محادثة الويب

يستطيع Converse أيضًا تشغيل محادثة داخل صفحات الويب في تطبيقك مباشرةً. تقرن محادثة الويب بوتًا مسجّلًا على الاتصال `web` بالمكوّن `Chat` من `@laravel/converse-react` أو `@laravel/converse-vue`.

إذا أجبت بنعم عن سؤال محادثة الويب أثناء `converse:install`، فسيهيّئ لك كل شيء: يسجّل `assistant` على الاتصال `web`، وينشر تهجير محادثة الويب، وينشر صفحة المحادثة ومكوناتها، ويضيف مسارات `/chat`، ويعرض عليك تثبيت حزمة الواجهة الأمامية وبنائها.

ينشر المثبّت صفحة المحادثة في `resources/js/pages` ومكوناتها في `resources/js/components/converse`، حيث يمكنك تخصيصها بحرية. ولا تستبدل إعادة تشغيل `converse:install` الملفات المنشورة أبدًا ما لم تمرّر `--force`.

<a name="rendering-the-chat"></a>
### تصيير المحادثة

لإعداد محادثة الويب يدويًا، ابدأ بنشر تهجير محادثة الويب وتشغيله، وهو ينشئ الجداول التي تخزّن كل دور ويب وأحداثه:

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

يجب أن يستخدم أي وكيل على الاتصال `web` السمة (trait) `RemembersConversations` من AI SDK، لأن Converse يقرأ سجل الرسائل المعروض في المتصفح من المحادثة المخزّنة للوكيل.

وتعمل بوتات المعالجات على الاتصال `web` أيضًا. فكل رسالة ويب تصل بوصفها رسالة مباشرة، والمعالج الذي لا ينفّذ `HandlesDirectMessages` ولا `HandlesMessages` يتلقاها في `handleMention`.

يسجّل الاتصال `web` مسارات لإرسال الرسائل وبث الأحداث وتنزيل المرفقات وإلغاء الأدوار. وتطبّق هذه المسارات كل برمجية وسيطة مدرجة ضمن `middleware` في `config/converse.php`، وقيمتها الافتراضية `['web']`. وتعمل [البرمجيات الوسيطة للبوت](#middleware) على أدوار الويب أيضًا.

بعد ذلك، مرّر خصائص المحادثة (props) إلى صفحة Inertia باستخدام `Converse::chat`. وتتضمن هذه الخصائص أحدث محادثة للمستخدم المصادَق عليه مع البوت وروابط نقاط نهاية البوت. احمِ مسار الصفحة بالبرمجية الوسيطة `auth` ليملك المحادثةَ مستخدمٌ مسجَّل الدخول. وما لم [تسمح بالضيوف](#allowing-guests)، فإن استدعاء `Converse::chat` دون مستخدم مصادَق عليه يرمي `AuthenticationException` وتردّ مسارات البوت بالرمز `401`:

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

ثبّت حزمة الواجهة الأمامية لإطار العمل الذي تستخدمه:

```shell tab=React
npm install @laravel/converse-react
```

```shell tab=Vue
npm install @laravel/converse-vue
```

وأخيرًا، صيّر المكوّن `Chat` بالخاصية `chat` من صفحتك. تعرض خاصية التصيير (render prop) أو الفتحة (slot) فيه `messages` المحادثة، و`composer` لمسودة المستخدم، و`isAwaitingContent`. يرسل استدعاء `composer.submit` المسودة ويمسحها، بينما يفرغها `composer.clear` دون إرسال. ويُرجع `isAwaitingContent` القيمة `true` عندما يبدأ الرد دون أي محتوى بعد، لتتمكن من عرض مؤشر «Thinking...»:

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

تحوي الخاصية `content` في كل رسالة نصها الكامل. وعندما يتضمن الدور استدعاءات أدوات أو استدلالًا (reasoning)، فصيّر `message.parts` بدلًا من ذلك لعرض كل جزء بترتيب وصوله. وبخلاف `isAwaitingContent`، يُرجع `isAwaitingNextPart` القيمة `true` أيضًا بعد انتهاء استدعاء أداة بينما يجهّز النموذج جزأه التالي، فيمكنك إبقاء مؤشر «Thinking...» ظاهرًا أسفل الأجزاء إلى أن يُستأنف الرد.

أما الأدوات التي يشغّلها مزوّد الذكاء الاصطناعي نفسه، مثل `WebSearch` أو `WebFetch`، فتظهر بوصفها جزءًا واحدًا من النوع `provider-tool` لكل استدعاء. تحمل `toolName` اسم الأداة، وتنتقل `state` من `running` إلى `complete` أو `error`، وتحمل `data` أحدث تفاصيل المزوّد مثل استعلام البحث.

تسرد المصفوفة `citations` في كل رسالة كل مصدر مُستشهَد به مرة واحدة. ويوفّر كل عنصر فيها `title` و`url` و`host`، مثل `laravel.com`، لتتمكن من عرض الاستشهادات أسفل الرد.

ولتمرير كل رسالة مستخدم جديدة إلى أعلى سجل المحادثة أثناء تدفق الرد، راجع [تمرير سجل المحادثة](#scrolling-the-transcript).

تتتبع القيمة `status` في المحادثة الحالة الراهنة: `ready` أو `submitted` أو `streaming` أو `resuming` أو `error`. فمثلًا، اعرض رسالة حالة عندما تكون `status` هي `submitted` أو `streaming`:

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

وبما أن الرسائل المرسلة أثناء دور جارٍ [تُدرج في قائمة الانتظار تلقائيًا](#sending-messages-from-the-browser)، فلا حاجة إلى تعطيل حقل الإدخال أثناء ردّ البوت.

تتغيّر قيمة `id` للرسالة إلى معرّف قاعدة البيانات المحفوظ عند انتهاء الدور، بينما يبقى `key` ثابتًا. اجعل `message.key` دائمًا مفتاحًا للرسائل المصيَّرة لئلا يعيد React أو Vue تركيبها (remount) في نهاية الدور.

يبثّ Converse نص Markdown إلى المتصفح لا HTML. وأثناء تدفق الرد، قد يكون نص Markdown ناقصًا مؤقتًا، كرابط غير مغلق. مرّر `message.content` إلى `renderStreamingMarkdown`، الذي يهرّب المحارف (escape) في المدخلات غير الآمنة ويُرجع HTML آمنًا لـ`dangerouslySetInnerHTML` في React أو `v-html` في Vue:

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

كما في معظم واجهات محادثة الذكاء الاصطناعي، يستطيع `Chat` تمرير كل رسالة مستخدم جديدة إلى أعلى سجل المحادثة وتثبيتها هناك أثناء تدفق الرد أسفلها. فيقرأ المستخدم الإجابة من سطرها الأول بدلًا من ملاحقة أسفل الشاشة.

لتفعيل هذا السلوك، أرفق `composer.container` بوصفه `ref` على عنصر سجل المحادثة القابل للتمرير، وأضف `promptAttribute` إلى كل عنصر رسالة مستخدم، وضع عنصرًا فارغًا بالنمط `composer.spacerStyle` في نهاية السجل. يوفّر هذا العنصر الفاصل مساحة كافية أسفل السجل لتمرير أحدث رسالة مستخدم إلى الأعلى.

وبما أن حاوية السجل هي التي تتمرر لا الصفحة، فإن المحادثات التي تملأ الصفحة تضع الحاوية القابلة للتمرير فوق نموذج الإدخال في عمود flex يملأ نافذة العرض. وتستخدم المحادثة التي يهيّئها `converse:install` هذا التخطيط بالفعل:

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

وداخل تخطيط يصيّر ترويسة، مثل تخطيط التطبيق في حزمة البداية (starter kit)، اضبط حجم العمود ليملأ المساحة أسفل الترويسة بدلًا من نافذة العرض كلها.

افتراضيًا، يثبّت `Chat` كل رسالة مستخدم جديدة على بعد 24 بكسل أسفل أعلى الحاوية القابلة للتمرير. غيّر هذه المسافة بالخاصية `scroll-padding-top` على العنصر القابل للتمرير. وبما أن `Chat` يقرأ هذه الخاصية عند كل رسالة جديدة، يمكن أن تستجيب المسافة لنقاط التوقف (breakpoints):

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

سواء استخدمت `scroll-padding-top` أو `anchorOffset`، فاترك بين الرسائل فجوة لا تقل عن تلك المسافة لتبقى الرسالة السابقة خارج مجال الرؤية. ويطابق الصنف المساعد `gap-6` أعلاه المسافة الافتراضية البالغة 24 بكسل.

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

افتراضيًا، يرسل Converse كل دور ويب إلى قائمة الانتظار لديك، لذا يجب أن يكون [عامل قائمة الانتظار](/docs/{{version}}/queues#running-the-queue-worker) قيد التشغيل. ويمكن أن يعمل كل دور حتى `CONVERSE_TURN_TIMEOUT` ثانية، ما لم تتجاوز ذلك لكل اتصال بالخيار `run_timeout`.

> [!WARNING]
> يجب أن تكون قيمة [`retry_after`](/docs/{{version}}/queues#job-expiration) في اتصال قائمة الانتظار لديك أكبر من هذه المهلة. وإلا رمى Converse استثناءً عندما يرسل المستخدم رسالة.

وعندما يستخدم تطبيقك مشغّل قائمة الانتظار `sync`، يشغّل Converse الدور بعد إرسال استجابة HTTP، فلا حاجة إلى عامل قائمة انتظار. ولا يعمل ذلك تحت `php artisan serve`، لأن خادم PHP المدمج لا يستطيع إنهاء الاستجابة مبكرًا. فاستخدم محليًا [Laravel Herd](https://herd.laravel.com) بدلًا منه. ولا تُفرض مهلة الدور على الأدوار التي تعمل بعد الاستجابة.

<a name="streaming-and-polling"></a>
#### البث والاستطلاع

افتراضيًا، يقرأ المتصفح أحداث كل دور عبر دفق أحداث يرسلها الخادم (server-sent events)، فيُبقي عامل PHP مفتوحًا طوال تشغيل الدور. ولتجنب شغل عمّال PHP أثناء الأدوار الطويلة، انتقل إلى الاستطلاع (polling) باستخدام `CONVERSE_WEB_TRANSPORT`:

```ini
CONVERSE_WEB_TRANSPORT=poll
```

مع الاستطلاع، يتحقق المتصفح من الأحداث الجديدة كل ثانيتين، أو كل `poll_interval` ثانية إذا ضُبط على الاتصال، لذا تصل الإجابات على دفعات قصيرة بدلًا من وصولها رمزًا برمز (token by token). ويمكنك أيضًا ضبط وسيلة النقل لبوت واحد في `routes/bot.php` باستخدام `poll` أو `stream`، مع تمرير فاصل زمني اختياري بالثواني:

```php
use App\Ai\Agents\Assistant;
use Laravel\Converse\Facades\Converse;

Converse::agent('assistant', Assistant::class)
    ->connection('web')
    ->poll(5);
```

يقيّد Converse كل مستخدم بمتابعة دفق محادثة 10 مرات في الدقيقة، لئلا يشغل زائر واحد العمّال بإعادة فتح الدفق مرارًا. ولا يُطبَّق تحديد المعدل على طلبات الاستطلاع وطلبات اللحاق بالأحداث. ولضبط هذا الحد، عرّف [محدِّد المعدل](/docs/{{version}}/routing#rate-limiting) المسمى `converse-stream` في التابع `boot` من `AppServiceProvider`:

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

يعمل محدِّدك على كل طلب دفق، لذا أرجع `Limit::none()` لطلبات اللحاق بالأحداث التي تكون فيها `follow` هي `false`.

<a name="limiting-turns"></a>
#### تحديد عدد الأدوار

بما أن كل دور قد يستدعي مزوّد الذكاء الاصطناعي لديك، يقيّد Converse كل مستخدم بـ 10 أدوار في الدقيقة لكل بوت عبر جميع محادثاته. وبما أن [الضيف](#allowing-guests) قد يبدأ جلسة جديدة لتصفير عدّاده الخاص بالجلسة، يضع Converse أيضًا سقفًا قدره 30 دورًا في الدقيقة لكل بوت على جميع الضيوف الذين يشتركون في عنوان IP واحد. ولا تُحتسب الطلبات المرفوضة، كالمكررة أو الرسائل المرسلة أثناء قفل المحادثة، ضمن هذا الحد. ولتخصيص الحد، عرّف [محدِّد المعدل](/docs/{{version}}/routing#rate-limiting) المسمى `converse-send` في التابع `boot` من `AppServiceProvider`:

```php
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('converse-send', function (Request $request) {
    return Limit::perMinute(30)->by(($request->user()?->id ?: $request->ip()).'|'.$request->route('bot'));
});
```

يمنح تحديد الحد بحسب المستخدم والبوت كل بوت حصة منفصلة. وإذا كان اتصالك `web` يستخدم [`guard`](#identifying-web-users) مخصصًا، فاقرأ المستخدم من ذلك الحارس، مثل `$request->user('admin')`. وأرجع `Limit::none()` لتعطيل تحديد معدل الأدوار. وبما أن Converse يتحقق من الحد قبل أن ينتج الدور استجابة، فإن `converse-send` لا يدعم حدود `after`.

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

وعندما يتجاوز المستخدم الحد، يردّ Converse بالرمز `429`. تضبط المحادثة [`errorCode`](#handling-errors) على `rate_limited` وتملأ `error` بعدد الثواني الواجب انتظارها. ويعيد `Chat` تلقائيًا إدراج تلك الرسالة في قائمة الانتظار مع أي رسائل أُرسلت أثناء الانتظار، ثم يرسلها عند انتهاء فترة التهدئة. تحمل `waitingUntil` الطابع الزمني للنهاية بالمللي ثانية منذ epoch، وتتناقص `waitingSeconds` كل ثانية لتتمكن من عرض عدّاد تنازلي مباشر:

```tsx tab=React
{waitingSeconds !== null && <p>Sending again in {waitingSeconds}s.</p>}
```

```vue tab=Vue
<p v-if="waitingSeconds !== null">Sending again in {{ waitingSeconds }}s.</p>
```

ويضع Converse أيضًا سقفًا قدره 3 أدوار تعمل بالتزامن (concurrently) لكل مستخدم لكل بوت عبر جميع محادثاته، ويردّ بالرمز `429` ورمز الخطأ `concurrent_turn_limit` عند تجاوز هذا السقف. غيّر السقف بالخيار `concurrent_turns` في اتصالك `web` ضمن `config/converse.php`:

```php
'web' => [
    'driver' => 'web',
    // ...
    'concurrent_turns' => 5,
],
```

اضبط `concurrent_turns` على `0` للسماح بعدد غير محدود من الأدوار العاملة بالتزامن. ولا تضف البرمجية الوسيطة `throttle` في Laravel إلى المصفوفة `middleware` للاتصال `web`، لأنها ستقيّد أيضًا طلبات الدفق والإلغاء وتنزيل الملفات.

<a name="paginating-messages"></a>
### تقسيم الرسائل إلى صفحات

في تطبيق [Inertia](https://inertiajs.com)، يحمّل `Converse::chat` أحدث 50 رسالة بوصفها خاصية تمرير (scroll prop) في Inertia. غيّر حجم الصفحة بالتابع `perPage`:

```php
'chat' => Converse::chat('assistant')->perPage(20),
```

ولتحميل الرسائل الأقدم أثناء تمرير المستخدم إلى الأعلى، وزّع `infiniteScrollProps` على مكوّن `InfiniteScroll` في Inertia، مع تغليف الرسائل وحدها بداخله:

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

وخارج Inertia، تكون `infiniteScrollProps` هي `null` ولا تتضمن خصائص المحادثة سوى أحدث صفحة من الرسائل. وبما أن الكائن `ChatProps` الذي يُرجعه `Converse::chat` ينفّذ `Arrayable` و`Jsonable`، فيمكنك أيضًا تمريره إلى عرض Blade أو إرجاعه بصيغة JSON من مسار.

<a name="starting-new-threads"></a>
### بدء محادثات جديدة

مرّر `new: true` إلى `Converse::chat` لبدء محادثة جديدة بدلًا من استئناف أحدث محادثة للمستخدم. ولبناء زر «New conversation»، أضف مسار POST يضيف `new_conversation` إلى الجلسة بوصفه بيانات ومضة (flash) ثم يعيد التوجيه إلى المحادثة، ثم مرّر علامة الجلسة هذه إلى `Converse::chat`:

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

وبما أن القيمة المضافة بوصفها بيانات ومضة تبقى طلبًا واحدًا، فإن إعادة التوجيه تفتح محادثة جديدة واحدة. وبمجرد أن يرسل المستخدم رسالة فيها، تستأنف إعادة تحميل الصفحة تلك المحادثة الجديدة.

وفي صفحات Inertia، غلّف الزر بمكوّن `Form` في Inertia وأعد ضبط `chat.messages` عند الإرسال. وإلا احتفظ `InfiniteScroll` بحالة التمرير بين الزيارات داخل الصفحة نفسها وعرض رسائل أقدم من المحادثة السابقة:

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

تحكّم في سلوك الرسائل المرسلة أثناء الدور بالخاصية `queue` في `Chat`:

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

تُرجع `send` القيمة `false` عند تجاهل الرسالة. وتتوقف الأدوار المقاطَعة عند الحدث المتدفق التالي، لكن مزوّد الذكاء الاصطناعي لديك يظل يحاسبك على الرموز (tokens) التي ولّدها بالفعل.

ولتمكين المستخدمين من إيقاف الرد يدويًا، استدعِ `cancel`. وتبقى أي إجابة جزئية تدفقت بالفعل ظاهرة على الشاشة.

لا تقرأ محادثة الويب التحديثات من الخادم إلا أثناء تشغيل دور، لذا تظهر الرسائل المرسلة من علامة تبويب أخرى أو جهاز آخر عادةً عند الإرسال التالي أو إعادة التحميل. ولجلب التحديثات أبكر، استدعِ `sync` عبر مرجع (ref) على `Chat`، مثلًا عند وصول [حدث بث](/docs/{{version}}/broadcasting):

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

يطلق Converse الحدثين `WebTurnAccepted` و`WebTurnFinished` عند بدء الأدوار واكتمالها. ويوفّر كلاهما `thread` و`owner`، لذا يمكنك بث إشارة خفيفة على القناة الخاصة بالمالك دون إرسال أي حمولة، لأن `sync` تجلب الأحداث الجديدة مباشرة من دفق المحادثة:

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

استمع إلى `.ChatUpdated` عبر Laravel Echo في صفحتك واستدعِ `onThreadChanged`. وبما أن `$event->owner()` يُرجع `null` للضيوف، فإن هذا المثال يبث للمستخدمين المسجَّل دخولهم وحدهم.

وفي `WebTurnAccepted`، يُرجع `isFirstTurn()` القيمة `true` لأول رسالة في محادثة جديدة تمامًا، وهذا مفيد عندما تريد تحديث قائمة المحادثات في الشريط الجانبي.

<a name="sending-files-from-the-browser"></a>
### إرسال الملفات من المتصفح

يستطيع المحرِّر (composer) إرفاق ملفات مع مسودة الرسالة. استدعِ `composer.addFiles` عندما يختار المستخدم ملفات أو يلصقها، و`composer.removeFile` لفصل ملف، واقرأ `composer.files` لتصيير المرفقات المعلّقة. وعند إرسال محتوى المحرِّر، تُرسَل الملفات المرفقة مع المسودة:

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

يوفّر `composer.accept` أنواع MIME المسموح بها للسمة `accept` في حقل إدخال الملفات. ويتحقق المحرِّر أيضًا من الملفات وفق [حدود المرفقات](#attachments) لديك عند إضافتها، لتُكتشف الملفات غير الصالحة قبل الرفع، ويسرد الملفات المرفوضة وأسباب رفضها في `composer.rejectedFiles`:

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

وبما أن المتصفحات تستنتج أنواع MIME من أسماء الملفات وحدها، فإن المحرِّر يترك الملفات النصية والملفات التي لا يُبلَّغ لها عن نوع MIME تمرّ إلى الخادم، حيث يفحص Converse محتوى الملف.

ويمكنك أيضًا تمرير الملفات مباشرة إلى `send`، وقد تحتوي الرسالة على ملفات دون أي نص:

```ts
send("Here is the receipt.", { files: [file] });
```

تظهر الملفات المرفقة فورًا في رسالة المستخدم بوصفها أجزاء `file`. وتحمل الخاصية `url` فيها رابط كائن في المتصفح (object URL) للملفات المرسلة حديثًا، ورابط تنزيل موقّعًا للملفات المخزّنة. ولا يمكن الوصول إلى الروابط الموقّعة إلا لمالك المحادثة، وتنتهي صلاحيتها بعد يوم واحد افتراضيًا، أو بعد `url_ttl` ثانية في المصفوفة `attachments` من `config/converse.php`. وتعرض المتصفحات الصور والصوت والفيديو داخل الصفحة، وتنزّل أنواع الملفات الأخرى.

يحفظ Converse الملفات المرفوعة من المتصفح على قرص المرفقات لديك جنبًا إلى جنب مع [المرفقات الواردة من المنصات الأخرى](#attachments). وتقرؤها المعالجات عبر `$message->attachments()`، ويتلقاها [الوكلاء](#ai-agents) بوصفها مرفقات للموجّه النصي. وبما أن عامل قائمة الانتظار يكتب كل ملف بينما يقدّمه خادم الويب إلى المتصفح، فاضبط [تخزين الكائنات](#database-and-cache) مثل S3 عندما يعملان على خادمين منفصلين.

ويفرض الخادم [حدود المرفقات](#attachments) لديك أيضًا، فيرفض عمليات الرفع غير الصالحة باستجابة `422`. تسرد `validationErrors` أخطاء كل ملف ضمن `files.0` و`files.1` وهكذا، وأخطاء الرفع ككل مثل تجاوز عدد الملفات ضمن `files`. وبما أن الرسائل العادية وحدها يجوز أن تحمل ملفات، فإن إرفاق ملفات بـ[ردّ على طلب موافقة](#approving-tools-in-the-browser) أو بأمر شرطة مائلة يفشل في التحقق من الصحة باستجابة `422` أيضًا.

يرسل المتصفح الرسائل التي تحتوي ملفات في طلبات متعددة الأجزاء (multipart). ويُسقط PHP الملفات التي تتجاوز `upload_max_filesize`، بينما يرفض كل من `post_max_size` في PHP وحد المتن في خادم الويب، مثل `client_max_body_size` في Nginx، الطلبات الكبيرة جدًا بالرمز `413`. تأكد من أن حدود الخادم هذه لا تقل عن أقصى حجم للملف والرسالة تسمح به في `config/converse.php`.

<a name="approving-tools-in-the-browser"></a>
### الموافقة على الأدوات في المتصفح

عندما يتوقف وكيل مؤقتًا لانتظار [الموافقة على أداة](#tool-approvals)، تصبح حالة رسالته `awaiting_approval` وتسرد `message.approvals` كل استدعاء أداة منتظر. صيّر الموافقات المعلّقة في تلك الرسالة وصِل الزرّين **Approve** و**Reject** بالدالتين `approve` و`reject`:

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

تعرض القيمة `pendingApprovals` في المحادثة أيضًا الموافقات في أحدث رسالة منتظرة، لتتمكن من تصيير طلب الموافقة خارج سجل المحادثة، كما في أعلى نموذج الرسالة.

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

يطلق Converse الحدث `WebApprovalRequested` عندما يتوقف دور ويب لانتظار موافقة، والحدث `WebApprovalResolved` عندما يرسل المتصفح قراراته. ويوفّر كلا الحدثين `thread` و`approvals`، ويوفّر `WebApprovalResolved` التابع `decisionFor` لفحص القرار الخاص بموافقة محددة.

<a name="reacting-to-the-chat"></a>
### التفاعل مع المحادثة

تُستدعى دالة رد النداء (callback) `onToolResult` في `Chat` فور أن يُرجع استدعاء أداة نتيجته. وعندما تعدّل أداة وكيل بيانات التطبيق، استخدم `onToolResult` لتحديث خصائص Inertia المتأثرة:

```tsx tab=React
<Chat chat={chat} onToolResult={() => router.reload({ only: ["todos"] })}>
```

```vue tab=Vue
<Chat :chat :on-tool-result="() => router.reload({ only: ['todos'] })">
```

تتلقى دالة رد النداء جزء استدعاء الأداة مع `toolName` و`input` و`output` و`errorText` و`state`، وقيمة الأخيرة هي `complete` أو `error` أو `denied`. وفي الأدوات التي تتطلب [موافقة](#approving-tools-in-the-browser)، تعمل `onToolResult` بعد أن يبتّ المستخدم في الموافقة.

تتلقى دالة رد النداء `onFinish` رسالة البوت في نهاية كل دور. وبما أن التوقف لانتظار الموافقة ينهي الدور الحالي أيضًا، فقد تكون `message.status` هي `awaiting_approval`:

```tsx tab=React
<Chat chat={chat} onFinish={(message) => console.log(message.content)}>
```

```vue tab=Vue
<Chat :chat :on-finish="(message) => console.log(message.content)">
```

وتُستدعى دالتا رد النداء كلتاهما أيضًا للأدوار المرسلة من علامة تبويب أخرى أو جهاز آخر بمجرد أن تقرأها المحادثة، كما بعد استدعاء [`sync`](#sending-messages-from-the-browser). وإذا أعادت علامة تبويب الاتصال بعد [تقليم](#pruning-threads) تلك الأحداث، فإن المحادثة تلحق بالحالة من سجل المحادثة المخزّن دون استدعاء أي من الدالتين.

وللتكاملات الأدنى مستوى، يتلقى `onEvent` كل حدث AG-UI خام أثناء تدفقه.

<a name="handling-errors"></a>
### معالجة الأخطاء

عندما يفشل طلب، تبقى رسالة المستخدم على الشاشة وتحمل `error` رسالة الخطأ. استدعِ `retry` لإعادة إرسال الطلب الفاشل، أو `clearError` لإخفائه. وبما أن بوتات المعالجات لا تعيد تشغيل الأدوار الفاشلة، فتحقق من `can.retry` قبل تصيير زر إعادة المحاولة:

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

وإلى جانب `error`، توفّر `errorCode` رمزًا مقروءًا آليًا مثل `approval_mismatch` عندما يجيب مستخدم عن موافقة لم تعد معلّقة. وعندما يرفض الخادم طلبًا بالرمز `422`، كأن يتجاوز الرفع [حدود المرفقات](#attachments) لديك، تحمل `validationErrors` الأخطاء بمفتاح هو اسم الحقل. ويؤدي استدعاء `clearError` إلى إعادة ضبط القيم الثلاث كلها.

ولتنفيذ آثار جانبية كلما فشل طلب، مرّر دالة رد النداء `onError` إلى `Chat`:

```tsx tab=React
<Chat chat={chat} onError={(error) => console.error(error)}>
```

```vue tab=Vue
<Chat :chat :on-error="(error) => console.error(error)">
```

<a name="identifying-web-users"></a>
### تحديد مستخدمي الويب

افتراضيًا، يربط Converse كل محادثة ويب بالمستخدم المسجَّل دخوله عبر حارس المصادقة الافتراضي في تطبيقك. ولاستخدام حارس آخر، مثل حارس لوحة الإدارة، اضبط `guard` على الاتصال `web` في `config/converse.php` واحمِ مسار صفحة المحادثة ببرمجية وسيطة مطابقة مثل `auth:admin`:

```php
'guard' => 'admin',
```

وإذا كان ينبغي حصر محادثة الويب في شيء آخر غير نموذج `User`، مثل `TeamMember`، فسجّل دالة مغلقة بالتابع `Converse::resolveUsersUsing` في التابع `boot` من `AppServiceProvider`. تتلقى الدالة المغلقة `Request` الوارد واسم اتصال الويب:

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

يجب أن يُرجع محلّل المستخدمين لديك نموذج Eloquent أو كائنًا له الخاصية `id`، وينبغي ألا يُرجع إلا مشاركًا يُصرَّح للطلب الحالي بالمحادثة بصفته. وبمجرد تسجيل محلّل، يتجاهل Converse الخيار `guard` في الاتصال، لذا اقرأ المستخدم من أي حارس تحتاج إليه داخل الدالة المغلقة، مثل `$request->user('admin')`.

ويعمل محلّلك أيضًا أثناء [المحادثة من الطرفية](#chatting-from-the-terminal) مع `--user`. وفي تلك الحالة، يمرّر Converse اسم اتصال الطرفية وطلبًا يُرجع التابع `user` فيه المستخدم المحمَّل من ذلك الحارس.

وفي الاتصال `web`، يُرجع التابع `user` في كل حدث للبوت كائن `Laravel\Converse\User` مبنيًا من مفتاح النموذج الذي حدّده المحلّل والسمة `name` فيه. ولتخصيص هذه الحقول، عرّف `toConverseUser` في نموذج `User` أو في النموذج الذي يُرجعه محلّلك:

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

افتراضيًا، يحظر Converse طلبات محادثة الويب من الزوار الذين لم يسجّلوا الدخول. وللسماح بالضيوف في الاتصال `web`، اضبط `guests` على `true` في `config/converse.php` أو اضبط `CONVERSE_WEB_GUESTS=true` في `.env`:

```php
'guests' => true,
```

وبما أن محادثات الضيوف تشغّل وكيلك لأي زائر، فإن Converse يطبّق تلقائيًا [محدِّد المعدل `converse-send`](#limiting-turns) بواقع 10 أدوار في الدقيقة لكل جلسة و30 دورًا في الدقيقة لكل عنوان IP. ويمكنك تشديد هذه الحدود في `converse-send` أو خفض `concurrent_turns` على الاتصال.

أزل البرمجيتين الوسيطتين `auth` و`verified` من مسار صفحة المحادثة ليتمكن الضيوف من تحميل الصفحة. يحصر Converse محادثات كل ضيف في جلسته، ويُرجع التابع `user` في كل حدث للبوت مستخدمًا مجهولًا.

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

وبما أن كل اتصال ويب يسجّل مسارات وخيارات منفصلة، يمكنك أيضًا تعريف اتصال مخصص باسم `guest` بحدود أشد، مثل عدد أقل من الأدوار العاملة بالتزامن، بينما يبقى المستخدمون المسجَّل دخولهم على `web`:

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

المكوّن `Chat` هو الطريقة الموصى بها لتصيير محادثة الويب. وهو يغلّف خلف الكواليس الخطاف (hook) `useChat` في React والدالة المركّبة (composable) في Vue، وكلاهما يعرض حالة المحادثة وإجراءاتها نفسها دون تصيير أي شيفرة HTML. استدعِ `useChat` مباشرة عندما تريد تحكمًا كاملًا في بنية مكوّنك، مع ربط المحرِّر و[تمرير سجل المحادثة](#scrolling-the-transcript) بنفسك:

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

وفي Vue، مرّر حمولة المحادثة بوصفها دالة جلب (getter) ليُحدَّث سجل المحادثة تفاعليًا عند إعادة تحميل Inertia جزئيًا وعند تحميل صفحات الرسائل الأقدم. ولاستكشاف كل خيار يقبله `useChat`، راجع [ملف README لحزمة React](https://github.com/laravel/converse/tree/1.x/packages/react#readme) أو [ملف README لحزمة Vue](https://github.com/laravel/converse/tree/1.x/packages/vue#readme).

<a name="custom-drivers"></a>
## المشغّلات المخصصة

لدمج منصة محادثة أخرى، سجّل مشغّلًا مخصصًا بالتابع `Converse::extend` في التابع `boot` من `AppServiceProvider`:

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

ثم اضبط اتصالًا يستخدم ذلك المشغّل في `config/converse.php`:

```php
'connections' => [
    'discord' => [
        'driver' => 'discord',
        'bot_token' => env('DISCORD_BOT_TOKEN'),
    ],
],
```

وسّع الصنف `Laravel\Converse\Drivers\Driver` ونفّذ `events`، الذي يحوّل حمولة webhook الواردة إلى أحداث بوت، و`sendMessage`. ولقبول webhooks، نفّذ أيضًا `ReceivesWebhooks` وتحقق من أصالة الطلب في `verify`:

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

وتتوفر إعدادات اتصال المشغّل في `$this->config`.

في `events`، أنتج (yield) حدث بوت واحدًا لكل رسالة واردة. أرفق معرّف رسالة المنصة بالتابع `withId` ومعرّف الحدث بالتابع `withEventId` ليتمكن Converse من إزالة تكرار webhooks المعادة، ومرّر `isSelf: true` في `User` للرسائل التي يرسلها البوت نفسه ليتجاهلها Converse:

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

نفّذ الواجهات (interfaces) المقابلة في `Laravel\Converse\Contracts\Drivers` لكل ميزة تدعمها منصتك. وتفعّل كل واجهة [القدرة](#capabilities) المقابلة لها، كما تفعّل `SupportsEditMessages` القدرة `Capability::EditMessage`. وتخصّص واجهتان إضافيتان سلوك webhook وسلوك الوكيل:

<div class="content-list" markdown="1">

- `SupportsCreateInlineResponses`: أرجِع استجابة HTTP فورية من `createInlineResponse` لـwebhooks التي تتطلب ذلك، مثل تحدّي التحقق الذي ترسله المنصة.
- `SuppliesAgentHistory`: أخبر Converse بأن الوكلاء يتلقون سجل رسائلهم من مكان آخر، مثل المحادثات المخزّنة، فلا يسجّل Converse الأداة `ListMessages`.

</div>

ويمكنك أيضًا تنفيذ `ProvidesSetup` ليتمكن `php artisan converse:setup` من إعداد منصتك تفاعليًا. يتلقى التابع `setup` فيه الكائن المساعد `Laravel\Converse\Setup` ويمكنه استخدام [Laravel Prompts](/docs/{{version}}/prompts) لجمع بيانات الاعتماد:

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

يسأل `$setup->webhookUrl()` عن الرابط العام لتطبيقك ويُرجع رابط webhook الخاص بالبوت. ويُرجع `$setup->webhookSecret()` السر المضبوط أو يولّد سرًّا عشوائيًا جديدًا. ويكتب `$setup->writeEnvironment()` كل قيمة تغيّرت في `.env` باستخدام اسم الاتصال والمفتاح، مثل `DISCORD_BOT_TOKEN`، ويحدّث مصفوفة الإعدادات وقت التشغيل، مع أن نسخة المشغّل الحالية تحتفظ بـ`$this->config` الأصلية.

<a name="pruning-threads"></a>
## تقليم المحادثات

يحتفظ Converse بالمحادثات وأحداث محادثة الويب مدة `CONVERSE_STORAGE_RETENTION` يومًا، وقيمتها الافتراضية 60. وتصبح أي محادثة ليس لها اشتراك نشط ولا نشاط خلال هذا العدد من الأيام مؤهلة للتقليم (pruning) مع رسائلها ومرفقاتها المخزّنة. ولا يقلّم Converse المحادثات المنفصلة التي يخزّنها AI SDK.

كل من `Thread` و`ThreadEvent` [نموذج Eloquent قابل للتقليم](/docs/{{version}}/eloquent#pruning-models). وبما أن `model:prune` لا يكتشف النماذج إلا ضمن `app/Models`، فمرّر نماذج Converse صراحةً عند جدولة التقليم في `routes/console.php`. وإذا كان تطبيقك لا يستخدم [محادثة الويب](#web-chat)، فمرّر `Thread::class` وحده:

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

في مجموعة الاختبارات لديك، لا تريد أن تصل البوتات إلى واجهات Slack أو Telegram الحقيقية. استدعِ `Converse::fake()` لالتقاط الرسائل الصادرة في الذاكرة، وأرسل حدثًا واردًا بالتابع `Converse::incoming()`، ثم أجرِ التأكيدات (assertions) على البديل الوهمي (fake).

وبما أن Converse يحفظ الرسائل الواردة في قاعدة بياناتك ويشغّل الأدوار على قائمة الانتظار لديك، فاستخدم `RefreshDatabase` ومشغّل قائمة الانتظار `sync` في اختباراتك:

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

يجب أن يكون البوت مسجّلًا بالفعل على اتصال الحدث. وتطابق تأكيدات السلاسل النصية أي رسالة مسجَّلة تحتوي النص المعطى، وتطابق البطاقات نصَّها الاحتياطي، وتطابق المرفقاتُ تعليقَها التوضيحي أو اسم ملفها عندما لا يكون لها تعليق، وتُسجَّل الرسائل المؤقتة بوصفها رسائل مرسلة. ويوفّر البديل الوهمي هذه التأكيدات:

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

ولمعظم التأكيدات مقابل معكوس أيضًا، منها `assertNotSent` و`assertNotEdited` و`assertNotDeleted` و`assertReactionNotAdded` و`assertAttachmentNotSent` و`assertNoApprovalRequested`.

وللتأكيدات الأدق، مرّر دالة مغلقة إلى `assertSent` أو `assertNotSent` أو `assertEdited` أو `assertNotEdited` أو `assertAttachmentSent` أو `assertAttachmentNotSent` أو `assertDirectMessageSent`. تتلقى الدالة المغلقة محتوى الرسالة، وقد يكون سلسلة نصية أو `Markdown` أو `Card`، مع `Thread` المستهدفة:

```php
use Laravel\Converse\Cards\Card;
use Laravel\Converse\Thread;

$fake->assertSent(function (mixed $content, Thread $thread) {
    return $content instanceof Card && $thread->channel()->id() === 'C0123456789';
});
```

ولاختبار بوت وكيل دون استدعاء مزوّد الذكاء الاصطناعي لديك، [أنشئ بديلًا وهميًا للوكيل](/docs/{{version}}/ai-sdk#testing-agents) قبل إرسال الحدث:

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

ولاختبار نقرة على زر، أرسل حدث `Action` إلى بوت ينفّذ معالجه `HandlesActions`، مثل `SupportBot` من [مثال الجمع بين الوكيل والمعالج](#combining-agents-and-handlers):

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

وعندما تبحث أدوات الوكيل عن مستخدمين أو تنزّل مرفقات، فزوّد البديل الوهمي ببيانات باستخدام `withUsers` و`withAttachmentContents`. وتوفّر `withUsers` و`withChannels` أيضًا الوجهات `@user` و`#channel` التي تحدّدها [الأدوار المجدولة](#scheduled-turns):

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

بما أن [محادثة الويب](#web-chat) تتلقى الرسائل عبر HTTP، فاختبرها بإرسال طلب POST إلى مسار `web` الخاص بالبوت بصفة مستخدم مصادَق عليه، ثم اقرأ الرسائل الناتجة من `Converse::chat`:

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

مع مشغّل قائمة الانتظار `sync`، ينتهي الدور قبل أن يعود طلب HTTP.
