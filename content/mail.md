# البريد

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للمشغّل / وسيلة النقل](#driver-prerequisites)
    - [إعدادات التبديل عند الفشل (Failover)](#failover-configuration)
    - [إعدادات التوزيع الدوري (Round Robin)](#round-robin-configuration)
- [إنشاء أصناف البريد (Mailables)](#generating-mailables)
- [كتابة أصناف البريد](#writing-mailables)
    - [تحديد المرسِل](#configuring-the-sender)
    - [تحديد العرض (View)](#configuring-the-view)
    - [بيانات العرض](#view-data)
    - [المرفقات](#attachments)
    - [المرفقات المضمَّنة](#inline-attachments)
    - [الكائنات القابلة للإرفاق](#attachable-objects)
    - [الترويسات](#headers)
    - [الوسوم والبيانات الوصفية](#tags-and-metadata)
    - [تخصيص رسالة Symfony](#customizing-the-symfony-message)
- [أصناف البريد بصيغة Markdown](#markdown-mailables)
    - [إنشاء أصناف بريد بصيغة Markdown](#generating-markdown-mailables)
    - [كتابة رسائل Markdown](#writing-markdown-messages)
    - [تخصيص المكوّنات](#customizing-the-components)
- [إرسال البريد](#sending-mail)
    - [وضع البريد في قائمة الانتظار](#queueing-mail)
- [تصيير أصناف البريد](#rendering-mailables)
    - [معاينة أصناف البريد في المتصفح](#previewing-mailables-in-the-browser)
- [ترجمة أصناف البريد](#localizing-mailables)
- [الاختبار](#testing-mailables)
    - [اختبار محتوى أصناف البريد](#testing-mailable-content)
    - [اختبار إرسال أصناف البريد](#testing-mailable-sending)
- [البريد والتطوير المحلي](#mail-and-local-development)
- [الأحداث](#events)
- [وسائل النقل المخصصة](#custom-transports)
    - [وسائل نقل Symfony الإضافية](#additional-symfony-transports)

<a name="introduction"></a>
## مقدمة

ليس من الضروري أن يكون إرسال البريد الإلكتروني معقدًا. يوفّر Laravel واجهة برمجية نظيفة وبسيطة للبريد الإلكتروني، مبنية على مكوّن [Symfony Mailer](https://symfony.com/doc/current/mailer.html) الشائع. ويوفّر Laravel وSymfony Mailer مشغّلات (drivers) لإرسال البريد عبر SMTP وCloudflare وMailgun وPostmark وResend وAmazon SES و`sendmail`، مما يتيح لك البدء سريعًا في إرسال البريد عبر خدمة محلية أو سحابية من اختيارك.

<a name="configuration"></a>
### الإعدادات

يمكن ضبط خدمات البريد الإلكتروني في Laravel عبر ملف الإعدادات `config/mail.php` الخاص بتطبيقك. ويمكن لكل مرسِل بريد (mailer) مضبوط في هذا الملف أن يكون له إعداداته الخاصة، بل ووسيلة نقل (transport) خاصة به أيضًا، مما يتيح لتطبيقك استخدام خدمات بريد مختلفة لإرسال رسائل معينة. فعلى سبيل المثال، قد يستخدم تطبيقك Postmark لإرسال الرسائل التعاملية (transactional)، بينما يستخدم Amazon SES لإرسال الرسائل الجماعية.

ستجد في ملف إعدادات `mail` مصفوفة الإعدادات `mailers`. تحتوي هذه المصفوفة على مدخل إعدادات نموذجي لكل من مشغّلات / وسائل نقل البريد الرئيسية التي يدعمها Laravel، بينما تحدد قيمة الإعدادات `default` مرسِل البريد الذي سيُستخدم افتراضيًا عندما يحتاج تطبيقك إلى إرسال رسالة بريد.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للمشغّل / وسيلة النقل

غالبًا ما تكون المشغّلات المعتمدة على واجهات API، مثل Mailgun وPostmark وResend، أبسط وأسرع من إرسال البريد عبر خوادم SMTP. وننصح باستخدام أحد هذه المشغّلات كلما أمكن.

<a name="cloudflare-driver"></a>
#### مشغّل Cloudflare

لاستخدام مشغّل Cloudflare، ثبّت عميل HTTP الخاص بـSymfony عبر Composer:

```shell
composer require symfony/http-client
```

بعد ذلك ستحتاج إلى إجراء تغييرين في ملف الإعدادات `config/mail.php` الخاص بتطبيقك. أولًا، اضبط مرسِل البريد الافتراضي على `cloudflare`:

```php
'default' => env('MAIL_MAILER', 'cloudflare'),
```

ثانيًا، أضف مصفوفة الإعدادات التالية إلى مصفوفة `mailers`:

```php
'cloudflare' => [
    'transport' => 'cloudflare',
],
```

بعد ضبط مرسِل البريد الافتراضي لتطبيقك، أضف الخيارات التالية إلى ملف الإعدادات `config/services.php`:

```php
'cloudflare' => [
    'account_id' => env('CLOUDFLARE_ACCOUNT_ID'),
    'key' => env('CLOUDFLARE_KEY'),
],
```

<a name="mailgun-driver"></a>
#### مشغّل Mailgun

لاستخدام مشغّل Mailgun، ثبّت وسيلة نقل Mailgun Mailer الخاصة بـSymfony عبر Composer:

```shell
composer require symfony/mailgun-mailer symfony/http-client
```

بعد ذلك ستحتاج إلى إجراء تغييرين في ملف الإعدادات `config/mail.php` الخاص بتطبيقك. أولًا، اضبط مرسِل البريد الافتراضي على `mailgun`:

```php
'default' => env('MAIL_MAILER', 'mailgun'),
```

ثانيًا، أضف مصفوفة الإعدادات التالية إلى مصفوفة `mailers`:

```php
'mailgun' => [
    'transport' => 'mailgun',
    // 'client' => [
    //     'timeout' => 5,
    // ],
],
```

بعد ضبط مرسِل البريد الافتراضي لتطبيقك، أضف الخيارات التالية إلى ملف الإعدادات `config/services.php`:

```php
'mailgun' => [
    'domain' => env('MAILGUN_DOMAIN'),
    'secret' => env('MAILGUN_SECRET'),
    'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
    'scheme' => 'https',
],
```

إذا كنت لا تستخدم [منطقة Mailgun](https://documentation.mailgun.com/docs/mailgun/api-reference/api-overview#mailgun-regions) الخاصة بالولايات المتحدة، فيمكنك تعريف نقطة النهاية الخاصة بمنطقتك في ملف الإعدادات `services`:

```php
'mailgun' => [
    'domain' => env('MAILGUN_DOMAIN'),
    'secret' => env('MAILGUN_SECRET'),
    'endpoint' => env('MAILGUN_ENDPOINT', 'api.eu.mailgun.net'),
    'scheme' => 'https',
],
```

<a name="postmark-driver"></a>
#### مشغّل Postmark

لاستخدام مشغّل [Postmark](https://postmarkapp.com/)، ثبّت وسيلة نقل Postmark Mailer الخاصة بـSymfony عبر Composer:

```shell
composer require symfony/postmark-mailer symfony/http-client
```

بعد ذلك، اضبط الخيار `default` في ملف الإعدادات `config/mail.php` الخاص بتطبيقك على `postmark`. وبعد ضبط مرسِل البريد الافتراضي لتطبيقك، تأكد من أن ملف الإعدادات `config/services.php` يحتوي على الخيارات التالية:

```php
'postmark' => [
    'key' => env('POSTMARK_API_KEY'),
],
```

إذا أردت تحديد مجرى الرسائل (message stream) في Postmark الذي ينبغي أن يستخدمه مرسِل بريد معين، فيمكنك إضافة خيار الإعدادات `message_stream_id` إلى مصفوفة إعدادات ذلك المرسِل. ويمكنك العثور على هذه المصفوفة في ملف الإعدادات `config/mail.php` الخاص بتطبيقك:

```php
'postmark' => [
    'transport' => 'postmark',
    'message_stream_id' => env('POSTMARK_MESSAGE_STREAM_ID'),
    // 'client' => [
    //     'timeout' => 5,
    // ],
],
```

وبهذه الطريقة يمكنك أيضًا إعداد عدة مرسِلات بريد Postmark بمجاري رسائل مختلفة.

<a name="resend-driver"></a>
#### مشغّل Resend

لاستخدام مشغّل [Resend](https://resend.com/)، ثبّت حزمة PHP SDK الخاصة بـResend عبر Composer:

```shell
composer require resend/resend-php
```

بعد ذلك، اضبط الخيار `default` في ملف الإعدادات `config/mail.php` الخاص بتطبيقك على `resend`. وبعد ضبط مرسِل البريد الافتراضي لتطبيقك، تأكد من أن ملف الإعدادات `config/services.php` يحتوي على الخيارات التالية:

```php
'resend' => [
    'key' => env('RESEND_API_KEY'),
],
```

<a name="ses-driver"></a>
#### مشغّل SES

لاستخدام مشغّل Amazon SES يجب أولًا تثبيت Amazon AWS SDK for PHP. ويمكنك تثبيت هذه المكتبة عبر مدير الحزم Composer:

```shell
composer require aws/aws-sdk-php
```

بعد ذلك، اضبط الخيار `default` في ملف الإعدادات `config/mail.php` على `ses`، وتحقق من أن ملف الإعدادات `config/services.php` يحتوي على الخيارات التالية:

```php
'ses' => [
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
],
```

لاستخدام [بيانات الاعتماد المؤقتة](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html) في AWS عبر رمز جلسة (session token)، يمكنك إضافة المفتاح `token` إلى إعدادات SES في تطبيقك:

```php
'ses' => [
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'token' => env('AWS_SESSION_TOKEN'),
],
```

وللتعامل مع [ميزات إدارة الاشتراكات](https://docs.aws.amazon.com/ses/latest/dg/sending-email-subscription-management.html) في SES، يمكنك إرجاع الترويسة `X-Ses-List-Management-Options` ضمن المصفوفة التي يُرجعها التابع [headers](#headers) في رسالة البريد:

```php
/**
 * Get the message headers.
 */
public function headers(): Headers
{
    return new Headers(
        text: [
            'X-Ses-List-Management-Options' => 'contactListName=MyContactList;topicName=MyTopic',
        ],
    );
}
```

ولإرسال بريد عبر [مستأجر (tenant)](https://docs.aws.amazon.com/ses/latest/dg/tenants.html) في SES، يمكنك إرجاع الترويسة `X-Ses-Tenant-Name` من التابع `headers`. وسيمرّر Laravel قيمة الترويسة إلى SES على هيئة الخيار `TenantName` عند إرسال الرسالة:

```php
public function headers(): Headers
{
    return new Headers(
        text: [
            'X-Ses-Tenant-Name' => 'tenant-id',
        ],
    );
}
```

وإذا أردت تعريف [خيارات إضافية](https://docs.aws.amazon.com/aws-sdk-php/v3/api/api-sesv2-2019-09-27.html#sendemail) ينبغي أن يمرّرها Laravel إلى التابع `SendEmail` في AWS SDK عند إرسال البريد، فيمكنك تعريف مصفوفة `options` ضمن إعدادات `ses`:

```php
'ses' => [
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'options' => [
        'ConfigurationSetName' => 'MyConfigurationSet',
        'EmailTags' => [
            ['Name' => 'foo', 'Value' => 'bar'],
        ],
    ],
],
```

<a name="failover-configuration"></a>
### إعدادات التبديل عند الفشل (Failover)

أحيانًا قد تتعطل خدمة خارجية ضبطتها لإرسال بريد تطبيقك. وفي هذه الحالات قد يكون من المفيد تعريف إعداد توصيل بريد احتياطي واحد أو أكثر يُستخدم عند تعطل مشغّل التوصيل الأساسي.

ولتحقيق ذلك، عرّف في ملف إعدادات `mail` الخاص بتطبيقك مرسِل بريد يستخدم وسيلة النقل `failover`. ينبغي أن تحتوي مصفوفة إعدادات مرسِل البريد `failover` على مصفوفة `mailers` تحدد الترتيب الذي تُختار به مرسِلات البريد المضبوطة للتوصيل:

```php
'mailers' => [
    'failover' => [
        'transport' => 'failover',
        'mailers' => [
            'postmark',
            'mailgun',
            'sendmail',
        ],
        'retry_after' => 60,
    ],

    // ...
],
```

وبعد ضبط مرسِل بريد يستخدم وسيلة النقل `failover`، ستحتاج إلى تعيينه مرسِل البريد الافتراضي في ملف `.env` الخاص بتطبيقك للاستفادة من ميزة التبديل عند الفشل:

```ini
MAIL_MAILER=failover
```

<a name="round-robin-configuration"></a>
### إعدادات التوزيع الدوري (Round Robin)

تتيح لك وسيلة النقل `roundrobin` توزيع عبء إرسال البريد على عدة مرسِلات. وللبدء، عرّف في ملف إعدادات `mail` الخاص بتطبيقك مرسِل بريد يستخدم وسيلة النقل `roundrobin`. ينبغي أن تحتوي مصفوفة إعدادات مرسِل البريد `roundrobin` على مصفوفة `mailers` تحدد مرسِلات البريد المضبوطة التي ينبغي استخدامها في التوصيل:

```php
'mailers' => [
    'roundrobin' => [
        'transport' => 'roundrobin',
        'mailers' => [
            'ses',
            'postmark',
        ],
        'retry_after' => 60,
    ],

    // ...
],
```

وبعد تعريف مرسِل التوزيع الدوري، اضبطه مرسِل البريد الافتراضي لتطبيقك بتحديد اسمه قيمةً للمفتاح `default` في ملف إعدادات `mail`:

```php
'default' => env('MAIL_MAILER', 'roundrobin'),
```

تختار وسيلة النقل الدورية مرسِل بريد عشوائيًا من قائمة المرسِلات المضبوطة، ثم تنتقل إلى المرسِل المتاح التالي مع كل رسالة لاحقة. وعلى عكس وسيلة النقل `failover` التي تساعد على تحقيق *[التوافر العالي (high availability)](https://en.wikipedia.org/wiki/High_availability)*، توفّر وسيلة النقل `roundrobin` *[موازنة الأحمال (load balancing)](https://en.wikipedia.org/wiki/Load_balancing_(computing))*.

<a name="generating-mailables"></a>
## إنشاء أصناف البريد (Mailables)

عند بناء تطبيقات Laravel، يُمثَّل كل نوع من الرسائل التي يرسلها تطبيقك بصنف «بريد» (mailable). تُخزَّن هذه الأصناف في المجلد `app/Mail`. لا تقلق إن لم تجد هذا المجلد في تطبيقك، فسيُنشأ لك عند إنشاء أول صنف بريد باستخدام أمر Artisan المسمى `make:mail`:

```shell
php artisan make:mail OrderShipped
```

<a name="writing-mailables"></a>
## كتابة أصناف البريد

بعد إنشاء صنف البريد، افتحه لنستكشف محتوياته. يُضبط صنف البريد عبر عدة توابع، منها `envelope` و`content` و`attachments`.

يُرجع التابع `envelope` كائنًا من النوع `Illuminate\Mail\Mailables\Envelope` يحدد موضوع الرسالة، وأحيانًا مستلميها. ويُرجع التابع `content` كائنًا من النوع `Illuminate\Mail\Mailables\Content` يحدد [قالب Blade](/docs/{{version}}/blade) الذي سيُستخدم لتوليد محتوى الرسالة.

<a name="configuring-the-sender"></a>
### تحديد المرسِل

<a name="using-the-envelope"></a>
#### استخدام الغلاف (Envelope)

لنبدأ باستكشاف تحديد مرسِل الرسالة، أي الجهة التي سيصل البريد «منها». هناك طريقتان لتحديد المرسِل. الأولى أن تحدد عنوان «from» في غلاف رسالتك:

```php
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Envelope;

/**
 * Get the message envelope.
 */
public function envelope(): Envelope
{
    return new Envelope(
        from: new Address('jeffrey@example.com', 'Jeffrey Way'),
        subject: 'Order Shipped',
    );
}
```

وإن أردت، يمكنك أيضًا تحديد عنوان `replyTo`:

```php
return new Envelope(
    from: new Address('jeffrey@example.com', 'Jeffrey Way'),
    replyTo: [
        new Address('taylor@example.com', 'Taylor Otwell'),
    ],
    subject: 'Order Shipped',
);
```

<a name="using-a-global-from-address"></a>
#### استخدام عنوان `from` عام

ومع ذلك، إذا كان تطبيقك يستخدم عنوان «from» نفسه في جميع رسائله، فقد تصبح إضافته إلى كل صنف بريد تنشئه أمرًا مرهقًا. وبدلًا من ذلك، يمكنك تحديد عنوان «from» عام في ملف الإعدادات `config/mail.php`. وسيُستخدم هذا العنوان إذا لم يُحدَّد عنوان «from» آخر داخل صنف البريد:

```php
'from' => [
    'address' => env('MAIL_FROM_ADDRESS', 'hello@example.com'),
    'name' => env('MAIL_FROM_NAME', 'Example'),
],
```

كما يمكنك تعريف عنوان «reply_to» عام في ملف الإعدادات `config/mail.php`:

```php
'reply_to' => [
    'address' => 'example@example.com',
    'name' => 'App Name',
],
```

<a name="configuring-the-view"></a>
### تحديد العرض (View)

داخل التابع `content` في صنف البريد، يمكنك تعريف `view`، أي القالب الذي ينبغي استخدامه عند تصيير محتوى الرسالة. ولأن كل رسالة تستخدم عادةً [قالب Blade](/docs/{{version}}/blade) لتصيير محتواها، فإنك تحظى بكامل قوة محرك قوالب Blade وسهولته عند بناء HTML الخاص برسالتك:

```php
/**
 * Get the message content definition.
 */
public function content(): Content
{
    return new Content(
        view: 'mail.orders.shipped',
    );
}
```

> [!NOTE]
> قد ترغب في إنشاء مجلد `resources/views/mail` لاحتواء جميع قوالب رسائلك؛ لكنك حرّ في وضعها في أي مكان تشاء داخل المجلد `resources/views`.

<a name="plain-text-emails"></a>
#### رسائل النص العادي

إذا أردت تعريف نسخة نصية عادية من رسالتك، فيمكنك تحديد قالب النص العادي عند إنشاء تعريف `Content` للرسالة. وكما هو الحال مع المعامل `view`، ينبغي أن يكون المعامل `text` اسم قالب سيُستخدم لتصيير محتوى الرسالة. ويمكنك تعريف نسخة HTML ونسخة نص عادي للرسالة معًا:

```php
/**
 * Get the message content definition.
 */
public function content(): Content
{
    return new Content(
        view: 'mail.orders.shipped',
        text: 'mail.orders.shipped-text'
    );
}
```

ولمزيد من الوضوح، يمكن استخدام المعامل `html` اسمًا مستعارًا للمعامل `view`:

```php
return new Content(
    html: 'mail.orders.shipped',
    text: 'mail.orders.shipped-text'
);
```

<a name="view-data"></a>
### بيانات العرض

<a name="via-public-properties"></a>
#### عبر الخصائص العامة

ستحتاج عادةً إلى تمرير بعض البيانات إلى العرض لتستخدمها عند تصيير HTML الرسالة. وهناك طريقتان لإتاحة البيانات للعرض. الأولى أن أي خاصية عامة (public) معرَّفة في صنف البريد ستُتاح تلقائيًا للعرض. فعلى سبيل المثال، يمكنك تمرير البيانات إلى الدالة البانية (constructor) لصنف البريد، ثم إسناد هذه البيانات إلى خصائص عامة معرَّفة في الصنف:

```php
<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Queue\SerializesModels;

class OrderShipped extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(
        public Order $order,
    ) {}

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'mail.orders.shipped',
        );
    }
}
```

وبمجرد إسناد البيانات إلى خاصية عامة، ستكون متاحة تلقائيًا في العرض، فيمكنك الوصول إليها كما تصل إلى أي بيانات أخرى في قوالب Blade:

```blade
<div>
    Price: {{ $order->price }}
</div>
```

<a name="via-the-with-parameter"></a>
#### عبر المعامل `with`:

إذا أردت تخصيص تنسيق بيانات رسالتك قبل إرسالها إلى القالب، فيمكنك تمرير بياناتك يدويًا إلى العرض عبر المعامل `with` في تعريف `Content`. وستظل تمرّر البيانات عادةً عبر الدالة البانية لصنف البريد؛ لكن ينبغي أن تسندها إلى خصائص `protected` أو `private` حتى لا تُتاح تلقائيًا للقالب:

```php
<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Queue\SerializesModels;

class OrderShipped extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(
        protected Order $order,
    ) {}

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'mail.orders.shipped',
            with: [
                'orderName' => $this->order->name,
                'orderPrice' => $this->order->price,
            ],
        );
    }
}
```

وبمجرد تمرير البيانات عبر المعامل `with`، ستكون متاحة تلقائيًا في العرض، فيمكنك الوصول إليها كما تصل إلى أي بيانات أخرى في قوالب Blade:

```blade
<div>
    Price: {{ $orderPrice }}
</div>
```

<a name="attachments"></a>
### المرفقات

لإضافة مرفقات إلى رسالة، أضفها إلى المصفوفة التي يُرجعها التابع `attachments` في الرسالة. أولًا، يمكنك إضافة مرفق بتمرير مسار ملف إلى التابع `fromPath` الذي يوفّره الصنف `Attachment`:

```php
use Illuminate\Mail\Mailables\Attachment;

/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromPath('/path/to/file'),
    ];
}
```

وعند إرفاق ملفات بالرسالة، يمكنك أيضًا تحديد اسم العرض و/أو نوع MIME للمرفق باستخدام التابعين `as` و`withMime`:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromPath('/path/to/file')
            ->as('name.pdf')
            ->withMime('application/pdf'),
    ];
}
```

<a name="attaching-files-from-disk"></a>
#### إرفاق ملفات من قرص

إذا كنت قد خزّنت ملفًا على أحد [أقراص نظام الملفات](/docs/{{version}}/filesystem) لديك، فيمكنك إرفاقه بالرسالة باستخدام التابع `fromStorage`:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromStorage('/path/to/file'),
    ];
}
```

وبالطبع يمكنك أيضًا تحديد اسم المرفق ونوع MIME الخاص به:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromStorage('/path/to/file')
            ->as('name.pdf')
            ->withMime('application/pdf'),
    ];
}
```

ويمكن استخدام التابع `fromStorageDisk` إذا احتجت إلى تحديد قرص تخزين غير القرص الافتراضي:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromStorageDisk('s3', '/path/to/file')
            ->as('name.pdf')
            ->withMime('application/pdf'),
    ];
}
```

<a name="raw-data-attachments"></a>
#### مرفقات البيانات الخام

يمكن استخدام التابع `fromData` لإرفاق سلسلة بايتات خام على هيئة مرفق. فمثلًا، قد تستخدم هذا التابع إذا ولّدت ملف PDF في الذاكرة وأردت إرفاقه بالرسالة دون كتابته على القرص. يقبل التابع `fromData` دالة مغلقة (closure) تُرجع بايتات البيانات الخام، إضافةً إلى الاسم الذي ينبغي أن يُسند إلى المرفق:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [
        Attachment::fromData(fn () => $this->pdf, 'Report.pdf')
            ->withMime('application/pdf'),
    ];
}
```

<a name="inline-attachments"></a>
### المرفقات المضمَّنة

عادةً ما يكون تضمين الصور داخل الرسائل مرهقًا؛ لكن Laravel يوفّر طريقة مريحة لإرفاق الصور برسائلك. لتضمين صورة، استخدم التابع `embed` على المتغير `$message` داخل قالب رسالتك. يتيح Laravel المتغير `$message` تلقائيًا لجميع قوالب رسائلك، فلا داعي لتمريره يدويًا:

```blade
<body>
    Here is an image:

    <img src="{{ $message->embed($pathToImage) }}">
</body>
```

> [!WARNING]
> المتغير `$message` غير متاح في قوالب رسائل النص العادي، لأن رسائل النص العادي لا تستخدم المرفقات المضمَّنة.

<a name="embedding-raw-data-attachments"></a>
#### تضمين مرفقات البيانات الخام

إذا كانت لديك سلسلة بيانات صورة خام وتريد تضمينها في قالب رسالة، فيمكنك استدعاء التابع `embedData` على المتغير `$message`. وعند استدعاء التابع `embedData`، ستحتاج إلى توفير اسم ملف يُسند إلى الصورة المضمَّنة:

```blade
<body>
    Here is an image from raw data:

    <img src="{{ $message->embedData($data, 'example-image.jpg') }}">
</body>
```

<a name="attachable-objects"></a>
### الكائنات القابلة للإرفاق

غالبًا ما يكفي إرفاق الملفات بالرسائل عبر مسارات نصية بسيطة، لكن الكيانات القابلة للإرفاق في تطبيقك تُمثَّل في كثير من الحالات بأصناف. فمثلًا، إذا كان تطبيقك يرفق صورة برسالة، فقد يكون لديه أيضًا نموذج `Photo` يمثّل تلك الصورة. وفي هذه الحالة، أليس من المريح أن تمرّر النموذج `Photo` ببساطة إلى التابع `attach`؟ هذا ما تتيحه الكائنات القابلة للإرفاق.

للبدء، نفّذ الواجهة `Illuminate\Contracts\Mail\Attachable` في الكائن الذي سيكون قابلًا للإرفاق بالرسائل. تفرض هذه الواجهة على صنفك تعريف تابع `toMailAttachment` يُرجع نسخة من `Illuminate\Mail\Attachment`:

```php
<?php

namespace App\Models;

use Illuminate\Contracts\Mail\Attachable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Mail\Attachment;

class Photo extends Model implements Attachable
{
    /**
     * Get the attachable representation of the model.
     */
    public function toMailAttachment(): Attachment
    {
        return Attachment::fromPath('/path/to/file');
    }
}
```

وبعد تعريف الكائن القابل للإرفاق، يمكنك إرجاع نسخة منه من التابع `attachments` عند بناء رسالة البريد:

```php
/**
 * Get the attachments for the message.
 *
 * @return array<int, \Illuminate\Mail\Mailables\Attachment>
 */
public function attachments(): array
{
    return [$this->photo];
}
```

وبالطبع، قد تُخزَّن بيانات المرفقات على خدمة تخزين ملفات بعيدة مثل Amazon S3. لذلك يتيح لك Laravel أيضًا إنشاء نسخ مرفقات من بيانات مخزّنة على أحد [أقراص نظام الملفات](/docs/{{version}}/filesystem) في تطبيقك:

```php
// Create an attachment from a file on your default disk...
return Attachment::fromStorage($this->path);

// Create an attachment from a file on a specific disk...
return Attachment::fromStorageDisk('backblaze', $this->path);
```

إضافةً إلى ذلك، يمكنك إنشاء نسخ مرفقات من بيانات موجودة لديك في الذاكرة. ولتحقيق ذلك، مرّر دالة مغلقة إلى التابع `fromData`. ينبغي أن تُرجع الدالة المغلقة البيانات الخام التي تمثّل المرفق:

```php
return Attachment::fromData(fn () => $this->content, 'Photo Name');
```

ويوفّر Laravel أيضًا توابع إضافية يمكنك استخدامها لتخصيص مرفقاتك. فمثلًا، يمكنك استخدام التابعين `as` و`withMime` لتخصيص اسم الملف ونوع MIME الخاص به:

```php
return Attachment::fromPath('/path/to/file')
    ->as('Photo Name')
    ->withMime('image/jpeg');
```

<a name="headers"></a>
### الترويسات

قد تحتاج أحيانًا إلى إرفاق ترويسات إضافية بالرسالة الصادرة. فمثلًا، قد تحتاج إلى ضبط `Message-Id` مخصص أو أي ترويسات نصية أخرى.

ولتحقيق ذلك، عرّف التابع `headers` في صنف البريد. ينبغي أن يُرجع التابع `headers` نسخة من `Illuminate\Mail\Mailables\Headers`. يقبل هذا الصنف المعاملات `messageId` و`references` و`text`. وبالطبع يمكنك توفير المعاملات التي تحتاج إليها رسالتك فقط:

```php
use Illuminate\Mail\Mailables\Headers;

/**
 * Get the message headers.
 */
public function headers(): Headers
{
    return new Headers(
        messageId: 'custom-message-id@example.com',
        references: ['previous-message@example.com'],
        text: [
            'X-Custom-Header' => 'Custom Value',
        ],
    );
}
```

<a name="tags-and-metadata"></a>
### الوسوم والبيانات الوصفية

يدعم بعض مزوّدي البريد الإلكتروني من الأطراف الثالثة، مثل Mailgun وPostmark، «وسوم» (tags) و«بيانات وصفية» (metadata) للرسائل، ويمكن استخدامها لتجميع الرسائل التي يرسلها تطبيقك وتتبعها. يمكنك إضافة الوسوم والبيانات الوصفية إلى رسالة بريد عبر تعريف `Envelope`:

```php
use Illuminate\Mail\Mailables\Envelope;

/**
 * Get the message envelope.
 *
 * @return \Illuminate\Mail\Mailables\Envelope
 */
public function envelope(): Envelope
{
    return new Envelope(
        subject: 'Order Shipped',
        tags: ['shipment'],
        metadata: [
            'order_id' => $this->order->id,
        ],
    );
}
```

إذا كان تطبيقك يستخدم مشغّل Mailgun، فيمكنك الرجوع إلى توثيق Mailgun لمزيد من المعلومات عن [الوسوم](https://documentation.mailgun.com/docs/mailgun/user-manual/tracking-messages/#tags) و[البيانات الوصفية](https://documentation.mailgun.com/docs/mailgun/user-manual/sending-messages/#attaching-metadata-to-messages). وبالمثل يمكن الرجوع إلى توثيق Postmark لمزيد من المعلومات عن دعمه لـ[الوسوم](https://postmarkapp.com/blog/tags-support-for-smtp) و[البيانات الوصفية](https://postmarkapp.com/support/article/1125-custom-metadata-faq).

وإذا كان تطبيقك يستخدم Amazon SES لإرسال الرسائل، فينبغي أن تستخدم التابع `metadata` لإرفاق [«وسوم» SES](https://docs.aws.amazon.com/ses/latest/APIReference/API_MessageTag.html) بالرسالة.

<a name="customizing-the-symfony-message"></a>
### تخصيص رسالة Symfony

تعتمد إمكانات البريد في Laravel على Symfony Mailer. ويتيح لك Laravel تسجيل دوال رد نداء (callbacks) مخصصة تُستدعى وتُمرَّر إليها نسخة رسالة Symfony قبل إرسال الرسالة. وهذا يمنحك فرصة لتخصيص الرسالة تخصيصًا عميقًا قبل إرسالها. ولتحقيق ذلك، عرّف المعامل `using` في تعريف `Envelope`:

```php
use Illuminate\Mail\Mailables\Envelope;
use Symfony\Component\Mime\Email;

/**
 * Get the message envelope.
 */
public function envelope(): Envelope
{
    return new Envelope(
        subject: 'Order Shipped',
        using: [
            function (Email $message) {
                // ...
            },
        ]
    );
}
```

<a name="markdown-mailables"></a>
## أصناف البريد بصيغة Markdown

تتيح لك رسائل البريد المكتوبة بصيغة Markdown الاستفادة من القوالب والمكوّنات الجاهزة الخاصة بـ[إشعارات البريد](/docs/{{version}}/notifications#mail-notifications) في أصناف البريد لديك. ولأن الرسائل تُكتب بصيغة Markdown، يستطيع Laravel تصيير قوالب HTML جميلة ومتجاوبة لها، مع توليد نسخة نصية عادية مقابلة لها تلقائيًا.

<a name="generating-markdown-mailables"></a>
### إنشاء أصناف بريد بصيغة Markdown

لإنشاء صنف بريد مع قالب Markdown مقابل له، يمكنك استخدام الخيار `--markdown` مع أمر Artisan المسمى `make:mail`:

```shell
php artisan make:mail OrderShipped --markdown=mail.orders.shipped
```

ثم، عند ضبط تعريف `Content` لصنف البريد داخل التابع `content`، استخدم المعامل `markdown` بدلًا من المعامل `view`:

```php
use Illuminate\Mail\Mailables\Content;

/**
 * Get the message content definition.
 */
public function content(): Content
{
    return new Content(
        markdown: 'mail.orders.shipped',
        with: [
            'url' => $this->orderUrl,
        ],
    );
}
```

<a name="writing-markdown-messages"></a>
### كتابة رسائل Markdown

تستخدم أصناف البريد بصيغة Markdown مزيجًا من مكوّنات Blade وصياغة Markdown، مما يتيح لك بناء رسائل البريد بسهولة مع الاستفادة من مكوّنات واجهة البريد الجاهزة في Laravel:

```blade
<x-mail::message>
# Order Shipped

Your order has been shipped!

<x-mail::button :url="$url">
View Order
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
```

> [!NOTE]
> لا تستخدم مسافات بادئة زائدة عند كتابة رسائل Markdown. فوفقًا لمعايير Markdown، ستصيّر محلّلات Markdown المحتوى ذا المسافات البادئة على أنه كتل شيفرة.

> [!WARNING]
> عبارات الإخراج `{{ }}` في Blade تهرّب محارف (escape) HTML لكنها لا تهرّب Markdown، لذلك ستُصيَّر صياغة Markdown الموجودة في البيانات التي يدخلها المستخدم، مثل الروابط والصور، داخل الرسالة. ولتهريب صياغة الروابط والصور، استدعِ `Illuminate\Mail\Markdown::withSecuredEncoding()` في التابع `boot` ضمن `AppServiceProvider`.

<a name="button-component"></a>
#### مكوّن الزر

يصيّر مكوّن الزر رابطًا على هيئة زر في المنتصف. يقبل المكوّن وسيطين، هما `url` و`color` الاختياري. الألوان المدعومة هي `primary` و`success` و`error`. ويمكنك إضافة ما تشاء من مكوّنات الأزرار إلى الرسالة:

```blade
<x-mail::button :url="$url" color="success">
View Order
</x-mail::button>
```

<a name="panel-component"></a>
#### مكوّن اللوحة

يصيّر مكوّن اللوحة كتلة النص المعطاة داخل لوحة لون خلفيتها يختلف قليلًا عن بقية الرسالة. وهذا يتيح لك لفت الانتباه إلى كتلة نص معينة:

```blade
<x-mail::panel>
This is the panel content.
</x-mail::panel>
```

<a name="table-component"></a>
#### مكوّن الجدول

يتيح لك مكوّن الجدول تحويل جدول Markdown إلى جدول HTML. يقبل المكوّن جدول Markdown بوصفه محتواه. وتُدعم محاذاة أعمدة الجدول باستخدام صياغة محاذاة جداول Markdown المعتادة:

```blade
<x-mail::table>
| Laravel       | Table         | Example       |
| ------------- | :-----------: | ------------: |
| Col 2 is      | Centered      | $10           |
| Col 3 is      | Right-Aligned | $20           |
</x-mail::table>
```

<a name="customizing-the-components"></a>
### تخصيص المكوّنات

يمكنك تصدير جميع مكوّنات بريد Markdown إلى تطبيقك لتخصيصها. ولتصدير المكوّنات، استخدم أمر Artisan المسمى `vendor:publish` لنشر وسم الأصول `laravel-mail`:

```shell
php artisan vendor:publish --tag=laravel-mail
```

سينشر هذا الأمر مكوّنات بريد Markdown في المجلد `resources/views/vendor/mail`. سيحتوي المجلد `mail` على مجلدين، `html` و`text`، يضم كل منهما التمثيل المناسب لكل مكوّن متاح. وأنت حرّ في تخصيص هذه المكوّنات كما تشاء.

<a name="customizing-the-css"></a>
#### تخصيص CSS

بعد تصدير المكوّنات، سيحتوي المجلد `resources/views/vendor/mail/html/themes` على ملف `default.css`. يمكنك تخصيص CSS في هذا الملف، وستتحول أنماطك تلقائيًا إلى أنماط CSS مضمَّنة (inline) داخل تمثيلات HTML لرسائل بريد Markdown.

وإذا أردت بناء مظهر (theme) جديد بالكامل لمكوّنات Markdown في Laravel، فيمكنك وضع ملف CSS في المجلد `html/themes`. وبعد تسمية ملف CSS وحفظه، حدّث الخيار `theme` في ملف الإعدادات `config/mail.php` لتطبيقك ليطابق اسم مظهرك الجديد.

ولتخصيص المظهر لصنف بريد بعينه، يمكنك ضبط الخاصية `$theme` في صنف البريد على اسم المظهر الذي ينبغي استخدامه عند إرسال ذلك الصنف.

<a name="sending-mail"></a>
## إرسال البريد

لإرسال رسالة، استخدم التابع `to` على [الواجهة الساكنة (facade)](/docs/{{version}}/facades) المسماة `Mail`. يقبل التابع `to` عنوان بريد إلكتروني، أو نسخة مستخدم، أو مجموعة (collection) من المستخدمين. وإذا مرّرت كائنًا أو مجموعة كائنات، فسيستخدم مرسِل البريد تلقائيًا الخاصيتين `email` و`name` فيها لتحديد مستلمي الرسالة، لذلك تأكد من وجود هاتين الخاصيتين في كائناتك. وبعد تحديد المستلمين، يمكنك تمرير نسخة من صنف البريد إلى التابع `send`:

```php
<?php

namespace App\Http\Controllers;

use App\Mail\OrderShipped;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class OrderShipmentController extends Controller
{
    /**
     * Ship the given order.
     */
    public function store(Request $request): RedirectResponse
    {
        $order = Order::findOrFail($request->order_id);

        // Ship the order...

        Mail::to($request->user())->send(new OrderShipped($order));

        return redirect('/orders');
    }
}
```

ولست مقيّدًا بتحديد مستلمي «to» فقط عند إرسال رسالة. فيمكنك تحديد مستلمي «to» و«cc» و«bcc» بإلحاق استدعاءات التوابع الخاصة بها بعضها ببعض:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->send(new OrderShipped($order));
```

<a name="looping-over-recipients"></a>
#### التكرار على المستلمين

قد تحتاج أحيانًا إلى إرسال صنف بريد إلى قائمة مستلمين بالمرور على مصفوفة من المستلمين / عناوين البريد. لكن بما أن التابع `to` يُلحق عناوين البريد بقائمة مستلمي صنف البريد، فإن كل دورة في الحلقة ستُرسل رسالة أخرى إلى كل المستلمين السابقين. لذلك ينبغي دائمًا إعادة إنشاء نسخة صنف البريد لكل مستلم:

```php
foreach (['taylor@example.com', 'dries@example.com'] as $recipient) {
    Mail::to($recipient)->send(new OrderShipped($order));
}
```

<a name="sending-mail-via-a-specific-mailer"></a>
#### إرسال البريد عبر مرسِل بريد محدد

يرسل Laravel البريد افتراضيًا باستخدام مرسِل البريد المضبوط على أنه المرسِل `default` في ملف إعدادات `mail` لتطبيقك. ومع ذلك، يمكنك استخدام التابع `mailer` لإرسال رسالة باستخدام إعدادات مرسِل بريد محدد:

```php
Mail::mailer('postmark')
    ->to($request->user())
    ->send(new OrderShipped($order));
```

<a name="queueing-mail"></a>
### وضع البريد في قائمة الانتظار

<a name="queueing-a-mail-message"></a>
#### وضع رسالة بريد في قائمة الانتظار

لأن إرسال رسائل البريد قد يؤثر سلبًا في زمن استجابة تطبيقك، يختار كثير من المطورين وضع الرسائل في قائمة الانتظار (queue) لإرسالها في الخلفية. ويسهّل Laravel ذلك عبر [واجهة قوائم الانتظار الموحّدة](/docs/{{version}}/queues) المضمَّنة فيه. ولوضع رسالة بريد في قائمة الانتظار، استخدم التابع `queue` على الواجهة الساكنة `Mail` بعد تحديد مستلمي الرسالة:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->queue(new OrderShipped($order));
```

يتولى هذا التابع تلقائيًا دفع مهمة (job) إلى قائمة الانتظار بحيث تُرسل الرسالة في الخلفية. وستحتاج إلى [إعداد قوائم الانتظار](/docs/{{version}}/queues) قبل استخدام هذه الميزة.

<a name="delayed-message-queueing"></a>
#### تأخير وضع الرسالة في قائمة الانتظار

إذا أردت تأخير توصيل رسالة موضوعة في قائمة الانتظار، فيمكنك استخدام التابع `later`. يقبل التابع `later` وسيطًا أول هو نسخة من `DateTime` تحدد موعد إرسال الرسالة:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->later(now()->plus(minutes: 10), new OrderShipped($order));
```

> [!WARNING]
> الحد الأقصى لمدة التأخير في خدمة قوائم الانتظار Amazon SQS هو 15 دقيقة.

<a name="pushing-to-specific-queues"></a>
#### الدفع إلى قوائم انتظار محددة

بما أن جميع أصناف البريد المنشأة بالأمر `make:mail` تستخدم السمة (trait) `Illuminate\Bus\Queueable`، يمكنك استدعاء التابعين `onQueue` و`onConnection` على أي نسخة من أصناف البريد، مما يتيح لك تحديد الاتصال واسم قائمة الانتظار للرسالة:

```php
$message = (new OrderShipped($order))
    ->onConnection('sqs')
    ->onQueue('emails');

Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->queue($message);
```

وبدلًا من ذلك، يمكنك تحديد الاتصال وقائمة الانتظار باستخدام سمتَي PHP (attributes) `Connection` و`Queue` على صنف البريد:

```php
use Illuminate\Queue\Attributes\Connection;
use Illuminate\Queue\Attributes\Queue;

#[Connection('sqs')]
#[Queue('emails')]
class OrderShipped extends Mailable
{
    // ...
}
```

<a name="queueing-by-default"></a>
#### وضع البريد في قائمة الانتظار افتراضيًا

إذا كانت لديك أصناف بريد تريد أن توضع دائمًا في قائمة الانتظار، فيمكنك تنفيذ العقد (contract) `ShouldQueue` في الصنف. وعندها، حتى لو استدعيت التابع `send` عند إرسال البريد، فسيظل صنف البريد يوضع في قائمة الانتظار لأنه ينفّذ العقد:

```php
use Illuminate\Contracts\Queue\ShouldQueue;

class OrderShipped extends Mailable implements ShouldQueue
{
    // ...
}
```

<a name="queued-mailables-and-database-transactions"></a>
#### أصناف البريد الموضوعة في قائمة الانتظار ومعاملات قاعدة البيانات

عندما تُرسَل أصناف بريد موضوعة في قائمة الانتظار داخل معاملات (transactions) قاعدة البيانات، فقد تعالجها قائمة الانتظار قبل اعتماد المعاملة (commit). وعندما يحدث ذلك، قد لا تنعكس بعد في قاعدة البيانات أي تحديثات أجريتها على النماذج أو سجلات قاعدة البيانات أثناء المعاملة. كما أن أي نماذج أو سجلات أُنشئت داخل المعاملة قد لا تكون موجودة في قاعدة البيانات. وإذا كان صنف البريد يعتمد على هذه النماذج، فقد تحدث أخطاء غير متوقعة عند معالجة المهمة التي ترسل صنف البريد الموضوع في قائمة الانتظار.

وإذا كان خيار الإعدادات `after_commit` في اتصال قائمة الانتظار لديك مضبوطًا على `false`، فيمكنك مع ذلك الإشارة إلى أن صنف بريد معينًا موضوعًا في قائمة الانتظار ينبغي إرساله بعد اعتماد جميع معاملات قاعدة البيانات المفتوحة، وذلك باستدعاء التابع `afterCommit` عند إرسال الرسالة:

```php
Mail::to($request->user())->send(
    (new OrderShipped($order))->afterCommit()
);
```

وبدلًا من ذلك، يمكنك استدعاء التابع `afterCommit` من الدالة البانية لصنف البريد:

```php
<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class OrderShipped extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct()
    {
        $this->afterCommit();
    }
}
```

> [!NOTE]
> لمعرفة المزيد عن كيفية معالجة هذه المشكلات، راجع التوثيق المتعلق بـ[المهام في قائمة الانتظار ومعاملات قاعدة البيانات](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="queued-email-failures"></a>
#### فشل البريد الموضوع في قائمة الانتظار

عندما تفشل رسالة بريد موضوعة في قائمة الانتظار، سيُستدعى التابع `failed` في صنف البريد إذا كان معرَّفًا. وتُمرَّر إلى التابع `failed` نسخة `Throwable` التي تسببت في الفشل:

```php
<?php

namespace App\Mail;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Throwable;

class OrderDelayed extends Mailable implements ShouldQueue
{
    use SerializesModels;

    /**
     * Handle a queued email's failure.
     */
    public function failed(Throwable $exception): void
    {
        // ...
    }
}
```

<a name="rendering-mailables"></a>
## تصيير أصناف البريد

قد ترغب أحيانًا في الحصول على محتوى HTML لصنف بريد دون إرساله. ولتحقيق ذلك، يمكنك استدعاء التابع `render` في صنف البريد. يُرجع هذا التابع محتوى HTML الناتج من صنف البريد على هيئة سلسلة نصية:

```php
use App\Mail\InvoicePaid;
use App\Models\Invoice;

$invoice = Invoice::find(1);

return (new InvoicePaid($invoice))->render();
```

<a name="previewing-mailables-in-the-browser"></a>
### معاينة أصناف البريد في المتصفح

عند تصميم قالب صنف بريد، من المريح معاينته سريعًا في المتصفح كما تعاين أي قالب Blade عادي. ولهذا السبب يتيح لك Laravel إرجاع أي صنف بريد مباشرةً من دالة مغلقة في مسار (route) أو من متحكّم (controller). وعند إرجاع صنف بريد، يُصيَّر ويُعرض في المتصفح، مما يتيح لك معاينة تصميمه بسرعة دون الحاجة إلى إرساله إلى عنوان بريد حقيقي:

```php
Route::get('/mailable', function () {
    $invoice = App\Models\Invoice::find(1);

    return new App\Mail\InvoicePaid($invoice);
});
```

<a name="localizing-mailables"></a>
## ترجمة أصناف البريد

يتيح لك Laravel إرسال أصناف البريد بلغة محلية (locale) غير اللغة المحلية الحالية للطلب، بل ويتذكر هذه اللغة حتى لو وُضع البريد في قائمة الانتظار.

ولتحقيق ذلك، توفّر الواجهة الساكنة `Mail` التابع `locale` لضبط اللغة المطلوبة. سيتحول التطبيق إلى هذه اللغة المحلية عند معالجة قالب صنف البريد، ثم يعود إلى اللغة السابقة عند اكتمال المعالجة:

```php
Mail::to($request->user())->locale('es')->send(
    new OrderShipped($order)
);
```

<a name="user-preferred-locales"></a>
#### اللغات المحلية المفضلة للمستخدمين

تخزّن بعض التطبيقات اللغة المحلية المفضلة لكل مستخدم. وبتنفيذ العقد `HasLocalePreference` في نموذج واحد أو أكثر من نماذجك، يمكنك توجيه Laravel إلى استخدام هذه اللغة المخزّنة عند إرسال البريد:

```php
use Illuminate\Contracts\Translation\HasLocalePreference;

class User extends Model implements HasLocalePreference
{
    /**
     * Get the user's preferred locale.
     */
    public function preferredLocale(): string
    {
        return $this->locale;
    }
}
```

وبعد تنفيذ الواجهة، سيستخدم Laravel اللغة المفضلة تلقائيًا عند إرسال أصناف البريد والإشعارات إلى النموذج. لذلك لا حاجة إلى استدعاء التابع `locale` عند استخدام هذه الواجهة:

```php
Mail::to($request->user())->send(new OrderShipped($order));
```

<a name="testing-mailables"></a>
## الاختبار

<a name="testing-mailable-content"></a>
### اختبار محتوى أصناف البريد

يوفّر Laravel عددًا من التوابع لفحص بنية صنف البريد. كما يوفّر عدة توابع مريحة لاختبار أن صنف البريد يحتوي على المحتوى الذي تتوقعه:

```php tab=Pest
use App\Mail\InvoicePaid;
use App\Models\User;

test('mailable content', function () {
    $user = User::factory()->create();

    $mailable = new InvoicePaid($user);

    $mailable->assertFrom('jeffrey@example.com');
    $mailable->assertTo('taylor@example.com');
    $mailable->assertHasCc('abigail@example.com');
    $mailable->assertHasBcc('victoria@example.com');
    $mailable->assertHasReplyTo('tyler@example.com');
    $mailable->assertHasSubject('Invoice Paid');
    $mailable->assertHasTag('example-tag');
    $mailable->assertHasMetadata('key', 'value');

    $mailable->assertSeeInHtml($user->email);
    $mailable->assertDontSeeInHtml('Invoice Not Paid');
    $mailable->assertSeeInOrderInHtml(['Invoice Paid', 'Thanks']);

    $mailable->assertSeeInText($user->email);
    $mailable->assertDontSeeInText('Invoice Not Paid');
    $mailable->assertSeeInOrderInText(['Invoice Paid', 'Thanks']);

    $mailable->assertHasAttachment('/path/to/file');
    $mailable->assertHasAttachment(Attachment::fromPath('/path/to/file'));
    $mailable->assertHasAttachedData($pdfData, 'name.pdf', ['mime' => 'application/pdf']);
    $mailable->assertHasAttachmentFromStorage('/path/to/file', 'name.pdf', ['mime' => 'application/pdf']);
    $mailable->assertHasAttachmentFromStorageDisk('s3', '/path/to/file', 'name.pdf', ['mime' => 'application/pdf']);
});
```

```php tab=PHPUnit
use App\Mail\InvoicePaid;
use App\Models\User;

public function test_mailable_content(): void
{
    $user = User::factory()->create();

    $mailable = new InvoicePaid($user);

    $mailable->assertFrom('jeffrey@example.com');
    $mailable->assertTo('taylor@example.com');
    $mailable->assertHasCc('abigail@example.com');
    $mailable->assertHasBcc('victoria@example.com');
    $mailable->assertHasReplyTo('tyler@example.com');
    $mailable->assertHasSubject('Invoice Paid');
    $mailable->assertHasTag('example-tag');
    $mailable->assertHasMetadata('key', 'value');

    $mailable->assertSeeInHtml($user->email);
    $mailable->assertDontSeeInHtml('Invoice Not Paid');
    $mailable->assertSeeInOrderInHtml(['Invoice Paid', 'Thanks']);

    $mailable->assertSeeInText($user->email);
    $mailable->assertDontSeeInText('Invoice Not Paid');
    $mailable->assertSeeInOrderInText(['Invoice Paid', 'Thanks']);

    $mailable->assertHasAttachment('/path/to/file');
    $mailable->assertHasAttachment(Attachment::fromPath('/path/to/file'));
    $mailable->assertHasAttachedData($pdfData, 'name.pdf', ['mime' => 'application/pdf']);
    $mailable->assertHasAttachmentFromStorage('/path/to/file', 'name.pdf', ['mime' => 'application/pdf']);
    $mailable->assertHasAttachmentFromStorageDisk('s3', '/path/to/file', 'name.pdf', ['mime' => 'application/pdf']);
}
```

وكما تتوقع، تتأكد تأكيدات «HTML» من أن نسخة HTML من صنف البريد تحتوي على سلسلة نصية معينة، بينما تتأكد تأكيدات «النص» من أن النسخة النصية العادية تحتوي عليها.

<a name="testing-mailable-sending"></a>
### اختبار إرسال أصناف البريد

نقترح أن تختبر محتوى أصناف البريد بمعزل عن اختباراتك التي تتأكد من أن صنف بريد معينًا «أُرسل» إلى مستخدم محدد. فعادةً لا يتعلق محتوى أصناف البريد بالشيفرة التي تختبرها، ويكفي أن تتأكد من أنه طُلب من Laravel إرسال صنف البريد المعني.

يمكنك استخدام التابع `fake` في الواجهة الساكنة `Mail` لمنع إرسال البريد. وبعد استدعاء `fake`، يمكنك التأكد من أنه طُلب إرسال أصناف البريد إلى المستخدمين، بل وفحص البيانات التي تلقّتها هذه الأصناف:

```php tab=Pest
<?php

use App\Mail\OrderShipped;
use Illuminate\Support\Facades\Mail;

test('orders can be shipped', function () {
    Mail::fake();

    // Perform order shipping...

    // Assert that no mailables were sent...
    Mail::assertNothingSent();

    // Assert that a mailable was sent...
    Mail::assertSent(OrderShipped::class);

    // Assert a mailable was sent twice...
    Mail::assertSent(OrderShipped::class, 2);

    // Assert a mailable was sent to an email address...
    Mail::assertSent(OrderShipped::class, 'example@laravel.com');

    // Assert a mailable was sent to multiple email addresses...
    Mail::assertSent(OrderShipped::class, ['example@laravel.com', '...']);

    // Assert a mailable was not sent...
    Mail::assertNotSent(AnotherMailable::class);

    // Assert a mailable was sent twice...
    Mail::assertSentTimes(OrderShipped::class, 2);

    // Assert that a mailable was sent exactly once...
    Mail::assertSentOnce(OrderShipped::class);

    // Assert 3 total mailables were sent...
    Mail::assertSentCount(3);
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use App\Mail\OrderShipped;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_orders_can_be_shipped(): void
    {
        Mail::fake();

        // Perform order shipping...

        // Assert that no mailables were sent...
        Mail::assertNothingSent();

        // Assert that a mailable was sent...
        Mail::assertSent(OrderShipped::class);

        // Assert a mailable was sent twice...
        Mail::assertSent(OrderShipped::class, 2);

        // Assert a mailable was sent to an email address...
        Mail::assertSent(OrderShipped::class, 'example@laravel.com');

        // Assert a mailable was sent to multiple email addresses...
        Mail::assertSent(OrderShipped::class, ['example@laravel.com', '...']);

        // Assert a mailable was not sent...
        Mail::assertNotSent(AnotherMailable::class);

        // Assert a mailable was sent twice...
        Mail::assertSentTimes(OrderShipped::class, 2);

        // Assert that a mailable was sent exactly once...
        Mail::assertSentOnce(OrderShipped::class);

        // Assert 3 total mailables were sent...
        Mail::assertSentCount(3);
    }
}
```

وإذا كنت تضع أصناف البريد في قائمة الانتظار لتوصيلها في الخلفية، فينبغي أن تستخدم التابع `assertQueued` بدلًا من `assertSent`:

```php
Mail::assertQueued(OrderShipped::class);
Mail::assertQueuedOnce(OrderShipped::class);
Mail::assertNotQueued(OrderShipped::class);
Mail::assertNothingQueued();
Mail::assertQueuedCount(3);
```

ويمكنك أيضًا التأكد من العدد الإجمالي لأصناف البريد التي أُرسلت أو وُضعت في قائمة الانتظار باستخدام التابع `assertOutgoingCount`:

```php
Mail::assertOutgoingCount(3);
```

يمكنك تمرير دالة مغلقة إلى التابع `assertSent` أو `assertNotSent` أو `assertQueued` أو `assertNotQueued` للتأكد من إرسال صنف بريد يجتاز «اختبار صحة» (truth test) معينًا. وإذا أُرسل صنف بريد واحد على الأقل يجتاز اختبار الصحة المعطى، فسينجح التأكيد:

```php
Mail::assertSent(function (OrderShipped $mail) use ($order) {
    return $mail->order->id === $order->id;
});
```

وعند استدعاء توابع التأكيد في الواجهة الساكنة `Mail`، تتيح نسخة صنف البريد التي تقبلها الدالة المغلقة المعطاة توابع مفيدة لفحص الصنف:

```php
Mail::assertSent(OrderShipped::class, function (OrderShipped $mail) use ($user) {
    return $mail->hasTo($user->email) &&
           $mail->hasCc('...') &&
           $mail->hasBcc('...') &&
           $mail->hasReplyTo('...') &&
           $mail->hasFrom('...') &&
           $mail->hasSubject('...') &&
           $mail->hasMetadata('order_id', $mail->order->id) &&
           $mail->usesMailer('ses');
});
```

وتتضمن نسخة صنف البريد أيضًا عدة توابع مفيدة لفحص مرفقاته:

```php
use Illuminate\Mail\Mailables\Attachment;

Mail::assertSent(OrderShipped::class, function (OrderShipped $mail) {
    return $mail->hasAttachment(
        Attachment::fromPath('/path/to/file')
            ->as('name.pdf')
            ->withMime('application/pdf')
    );
});

Mail::assertSent(OrderShipped::class, function (OrderShipped $mail) {
    return $mail->hasAttachment(
        Attachment::fromStorageDisk('s3', '/path/to/file')
    );
});

Mail::assertSent(OrderShipped::class, function (OrderShipped $mail) use ($pdfData) {
    return $mail->hasAttachment(
        Attachment::fromData(fn () => $pdfData, 'name.pdf')
    );
});
```

ربما لاحظت وجود تابعين للتأكد من عدم إرسال البريد، هما `assertNotSent` و`assertNotQueued`. وقد ترغب أحيانًا في التأكد من عدم إرسال أي بريد **أو** وضعه في قائمة الانتظار. ولتحقيق ذلك، يمكنك استخدام التابعين `assertNothingOutgoing` و`assertNotOutgoing`:

```php
Mail::assertNothingOutgoing();

Mail::assertNotOutgoing(function (OrderShipped $mail) use ($order) {
    return $mail->order->id === $order->id;
});
```

<a name="mail-and-local-development"></a>
## البريد والتطوير المحلي

عند تطوير تطبيق يرسل بريدًا إلكترونيًا، فمن المرجح أنك لا تريد إرسال رسائل فعلية إلى عناوين بريد حقيقية. ويوفّر Laravel عدة طرق «لتعطيل» الإرسال الفعلي للبريد أثناء التطوير المحلي.

<a name="log-driver"></a>
#### مشغّل السجل (Log)

بدلًا من إرسال رسائلك، سيكتب مشغّل البريد `log` جميع الرسائل في ملفات السجل لديك لتفحصها. وعادةً لا يُستخدم هذا المشغّل إلا أثناء التطوير المحلي. ولمزيد من المعلومات عن إعداد تطبيقك لكل بيئة، راجع [توثيق الإعدادات](/docs/{{version}}/configuration#environment-configuration).

<a name="mailtrap"></a>
#### HELO / Mailtrap Email Sandbox / Mailpit

وبدلًا من ذلك، يمكنك استخدام خدمة مثل [HELO](https://usehelo.com) أو [Mailtrap Email Sandbox](https://mailtrap.io/email-sandbox/) مع المشغّل `smtp` لإرسال رسائلك إلى صندوق بريد «وهمي» تعرضها فيه عبر عميل بريد حقيقي. وميزة هذا الأسلوب أنه يتيح لك فحص الرسائل النهائية فعليًا في عارض الرسائل الخاص بـMailtrap Email Sandbox.

وإذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail)، فيمكنك معاينة رسائلك باستخدام [Mailpit](https://github.com/axllent/mailpit). وعندما يكون Sail قيد التشغيل، يمكنك الوصول إلى واجهة Mailpit على العنوان: `http://localhost:8025`.

<a name="using-a-global-to-address"></a>
#### استخدام عنوان `to` عام

وأخيرًا، يمكنك تحديد عنوان «to» عام باستدعاء التابع `alwaysTo` الذي توفره الواجهة الساكنة `Mail`. وعادةً ينبغي استدعاء هذا التابع من التابع `boot` في أحد مزوّدي الخدمات (service providers) في تطبيقك:

```php
use Illuminate\Support\Facades\Mail;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    if ($this->app->environment('local')) {
        Mail::alwaysTo('taylor@example.com');
    }
}
```

وعند استخدام التابع `alwaysTo`، تُحذف أي عناوين «cc» أو «bcc» إضافية في رسائل البريد.

<a name="events"></a>
## الأحداث

يطلق Laravel حدثين أثناء إرسال رسائل البريد. يُطلق الحدث `MessageSending` قبل إرسال الرسالة، بينما يُطلق الحدث `MessageSent` بعد إرسالها. تذكّر أن هذين الحدثين يُطلقان عند *إرسال* البريد، لا عند وضعه في قائمة الانتظار. ويمكنك إنشاء [مستمعين للأحداث](/docs/{{version}}/events) لهذين الحدثين داخل تطبيقك:

```php
use Illuminate\Mail\Events\MessageSending;
// use Illuminate\Mail\Events\MessageSent;

class LogMessage
{
    /**
     * Handle the event.
     */
    public function handle(MessageSending $event): void
    {
        // ...
    }
}
```

<a name="custom-transports"></a>
## وسائل النقل المخصصة

يتضمن Laravel مجموعة متنوعة من وسائل نقل البريد؛ لكنك قد ترغب في كتابة وسائل نقل خاصة بك لتوصيل البريد عبر خدمات أخرى لا يدعمها Laravel مباشرةً. للبدء، عرّف صنفًا يوسّع الصنف `Symfony\Component\Mailer\Transport\AbstractTransport`. ثم نفّذ التابعين `doSend` و`__toString` في وسيلة النقل لديك:

```php
<?php

namespace App\Mail;

use MailchimpTransactional\ApiClient;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

class MailchimpTransport extends AbstractTransport
{
    /**
     * Create a new Mailchimp transport instance.
     */
    public function __construct(
        protected ApiClient $client,
    ) {
        parent::__construct();
    }

    /**
     * {@inheritDoc}
     */
    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());

        $this->client->messages->send(['message' => [
            'from_email' => $email->getFrom(),
            'to' => collect($email->getTo())->map(function (Address $email) {
                return ['email' => $email->getAddress(), 'type' => 'to'];
            })->all(),
            'subject' => $email->getSubject(),
            'text' => $email->getTextBody(),
        ]]);
    }

    /**
     * Get the string representation of the transport.
     */
    public function __toString(): string
    {
        return 'mailchimp';
    }
}
```

وبعد تعريف وسيلة النقل المخصصة، يمكنك تسجيلها عبر التابع `extend` الذي توفره الواجهة الساكنة `Mail`. وعادةً ينبغي فعل ذلك داخل التابع `boot` في `AppServiceProvider` لتطبيقك. سيُمرَّر الوسيط `$config` إلى الدالة المغلقة المعطاة للتابع `extend`، وسيحتوي على مصفوفة الإعدادات المعرَّفة لمرسِل البريد في ملف الإعدادات `config/mail.php` لتطبيقك:

```php
use App\Mail\MailchimpTransport;
use Illuminate\Support\Facades\Mail;
use MailchimpTransactional\ApiClient;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Mail::extend('mailchimp', function (array $config = []) {
        $client = new ApiClient;

        $client->setApiKey($config['key']);

        return new MailchimpTransport($client);
    });
}
```

وبعد تعريف وسيلة النقل المخصصة وتسجيلها، يمكنك إنشاء تعريف مرسِل بريد في ملف الإعدادات `config/mail.php` لتطبيقك يستخدم وسيلة النقل الجديدة:

```php
'mailchimp' => [
    'transport' => 'mailchimp',
    'key' => env('MAILCHIMP_API_KEY'),
    // ...
],
```

<a name="additional-symfony-transports"></a>
### وسائل نقل Symfony الإضافية

يدعم Laravel بعض وسائل نقل البريد التي تصونها Symfony، مثل Mailgun وPostmark. ومع ذلك، قد ترغب في توسيع Laravel بدعم وسائل نقل أخرى تصونها Symfony. ويمكنك فعل ذلك بطلب حزمة Symfony mailer اللازمة عبر Composer، وتسجيل وسيلة النقل في Laravel. فمثلًا، يمكنك تثبيت Symfony mailer الخاص بـ«Brevo» (المعروفة سابقًا باسم «Sendinblue») وتسجيله:

```shell
composer require symfony/brevo-mailer symfony/http-client
```

وبعد تثبيت حزمة Brevo mailer، يمكنك إضافة مدخل لبيانات اعتماد Brevo API إلى ملف إعدادات `services` في تطبيقك:

```php
'brevo' => [
    'key' => env('BREVO_API_KEY'),
],
```

بعد ذلك، يمكنك استخدام التابع `extend` في الواجهة الساكنة `Mail` لتسجيل وسيلة النقل في Laravel. وعادةً ينبغي فعل ذلك داخل التابع `boot` في أحد مزوّدي الخدمات:

```php
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Bridge\Brevo\Transport\BrevoTransportFactory;
use Symfony\Component\Mailer\Transport\Dsn;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Mail::extend('brevo', function () {
        return (new BrevoTransportFactory)->create(
            new Dsn(
                'brevo+api',
                'default',
                config('services.brevo.key')
            )
        );
    });
}
```

وبعد تسجيل وسيلة النقل، يمكنك إنشاء تعريف مرسِل بريد في ملف الإعدادات `config/mail.php` لتطبيقك يستخدم وسيلة النقل الجديدة:

```php
'brevo' => [
    'transport' => 'brevo',
    // ...
],
```
