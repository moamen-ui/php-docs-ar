# البريد

- [مقدمة](#introduction)
    - [الإعدادات](#configuration)
    - [المتطلبات المسبقة للـ driver / وسيلة النقل](#driver-prerequisites)
    - [إعدادات الـ failover](#failover-configuration)
    - [إعدادات التوزيع الدوري](#round-robin-configuration)
- [إنشاء الـ mailables](#generating-mailables)
- [كتابة الـ mailables](#writing-mailables)
    - [تحديد المرسِل](#configuring-the-sender)
    - [تحديد الـ view](#configuring-the-view)
    - [بيانات الـ view](#view-data)
    - [المرفقات](#attachments)
    - [المرفقات المضمَّنة](#inline-attachments)
    - [الكائنات القابلة للإرفاق](#attachable-objects)
    - [الـ headers](#headers)
    - [الوسوم والـ metadata](#tags-and-metadata)
    - [تخصيص رسالة Symfony](#customizing-the-symfony-message)
- [الـ mailables بصيغة Markdown](#markdown-mailables)
    - [إنشاء mailables بصيغة Markdown](#generating-markdown-mailables)
    - [كتابة رسائل Markdown](#writing-markdown-messages)
    - [تخصيص الـ components](#customizing-the-components)
- [إرسال البريد](#sending-mail)
    - [وضع البريد في الـ queue](#queueing-mail)
- [عمل render للـ mailables](#rendering-mailables)
    - [معاينة الـ mailables في المتصفح](#previewing-mailables-in-the-browser)
- [توطين الـ mailables](#localizing-mailables)
- [الاختبار](#testing-mailables)
    - [اختبار محتوى الـ mailables](#testing-mailable-content)
    - [اختبار إرسال الـ mailables](#testing-mailable-sending)
- [البريد والتطوير المحلي](#mail-and-local-development)
- [الأحداث](#events)
- [وسائل النقل المخصصة](#custom-transports)
    - [وسائل نقل Symfony الإضافية](#additional-symfony-transports)

<a name="introduction"></a>
## مقدمة

ليس من الضروري أن يكون إرسال البريد الإلكتروني معقدًا. يوفّر Laravel API نظيفًا وبسيطًا للبريد الإلكتروني، مبنيًا على الـ component [Symfony Mailer](https://symfony.com/doc/current/mailer.html) الشائع. ويوفّر Laravel وSymfony Mailer عدة drivers لإرسال البريد عبر SMTP وCloudflare وMailgun وPostmark وResend وAmazon SES و`sendmail`، مما يتيح لك البدء سريعًا في إرسال البريد عبر خدمة محلية أو سحابية من اختيارك.

<a name="configuration"></a>
### الإعدادات

يمكن ضبط خدمات البريد الإلكتروني في Laravel عبر ملف الإعدادات `config/mail.php` الخاص بتطبيقك. ويمكن لكل مرسِل بريد (mailer) مضبوط في هذا الملف أن يكون له إعداداته الخاصة، بل ووسيلة نقل (transport) خاصة به أيضًا، مما يتيح لتطبيقك استخدام خدمات بريد مختلفة لإرسال رسائل معينة. فعلى سبيل المثال، قد يستخدم تطبيقك Postmark لإرسال الرسائل التعاملية (transactional)، بينما يستخدم Amazon SES لإرسال الرسائل الجماعية.

ستجد في ملف إعدادات `mail` مصفوفة (array) الإعدادات `mailers`. تحتوي هذه المصفوفة على مدخل إعدادات نموذجي لكل من الـ drivers / وسائل نقل البريد الرئيسية التي يدعمها Laravel، بينما تحدد قيمة الإعدادات `default` مرسِل البريد الذي سيُستخدم افتراضيًا عندما يحتاج تطبيقك إلى إرسال رسالة بريد.

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للـ driver / وسيلة النقل

غالبًا ما تكون الـ drivers المعتمدة على الـ APIs، مثل Mailgun وPostmark وResend، أبسط وأسرع من إرسال البريد عبر خوادم (server) SMTP. وننصح باستخدام أحد هذه الـ drivers كلما أمكن.

<a name="cloudflare-driver"></a>
#### الـ driver الخاص بـ Cloudflare

لاستخدام الـ driver الخاص بـ Cloudflare، ثبّت عميل (client) HTTP الخاص بـ Symfony عبر Composer:

```shell
composer require symfony/http-client
```

بعد ذلك ستحتاج إلى إجراء تغييرين في ملف الإعدادات `config/mail.php` الخاص بتطبيقك. أولًا، اضبط مرسِل البريد الافتراضي على `cloudflare`:

```php
'default' => env('MAIL_MAILER', 'cloudflare'),
```

ثانيًا، أضف مصفوفة (array) الإعدادات التالية إلى مصفوفة `mailers`:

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
#### الـ driver الخاص بـ Mailgun

لاستخدام الـ driver الخاص بـ Mailgun، ثبّت وسيلة نقل Mailgun Mailer الخاصة بـ Symfony عبر Composer:

```shell
composer require symfony/mailgun-mailer symfony/http-client
```

بعد ذلك ستحتاج إلى إجراء تغييرين في ملف الإعدادات `config/mail.php` الخاص بتطبيقك. أولًا، اضبط مرسِل البريد الافتراضي على `mailgun`:

```php
'default' => env('MAIL_MAILER', 'mailgun'),
```

ثانيًا، أضف مصفوفة (array) الإعدادات التالية إلى مصفوفة `mailers`:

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

إذا كنت لا تستخدم [منطقة Mailgun](https://documentation.mailgun.com/docs/mailgun/api-reference/api-overview#mailgun-regions) الخاصة بالولايات المتحدة، فيمكنك تعريف الـ endpoint الخاص بمنطقتك في ملف الإعدادات `services`:

```php
'mailgun' => [
    'domain' => env('MAILGUN_DOMAIN'),
    'secret' => env('MAILGUN_SECRET'),
    'endpoint' => env('MAILGUN_ENDPOINT', 'api.eu.mailgun.net'),
    'scheme' => 'https',
],
```

<a name="postmark-driver"></a>
#### الـ driver الخاص بـ Postmark

لاستخدام الـ driver الخاص بـ [Postmark](https://postmarkapp.com/)، ثبّت وسيلة نقل Postmark Mailer الخاصة بـ Symfony عبر Composer:

```shell
composer require symfony/postmark-mailer symfony/http-client
```

بعد ذلك، اضبط الخيار `default` في ملف الإعدادات `config/mail.php` الخاص بتطبيقك على `postmark`. وبعد ضبط مرسِل البريد الافتراضي لتطبيقك، تأكد من أن ملف الإعدادات `config/services.php` يحتوي على الخيارات التالية:

```php
'postmark' => [
    'key' => env('POSTMARK_API_KEY'),
],
```

إذا أردت تحديد الـ message stream في Postmark الذي ينبغي أن يستخدمه مرسِل بريد معين، فيمكنك إضافة خيار الإعدادات `message_stream_id` إلى مصفوفة (array) إعدادات ذلك المرسِل. ويمكنك العثور على هذه المصفوفة في ملف الإعدادات `config/mail.php` الخاص بتطبيقك:

```php
'postmark' => [
    'transport' => 'postmark',
    'message_stream_id' => env('POSTMARK_MESSAGE_STREAM_ID'),
    // 'client' => [
    //     'timeout' => 5,
    // ],
],
```

وبهذه الطريقة يمكنك أيضًا إعداد عدة مرسِلات بريد Postmark بـ message streams مختلفة.

<a name="resend-driver"></a>
#### الـ driver الخاص بـ Resend

لاستخدام الـ driver الخاص بـ [Resend](https://resend.com/)، ثبّت PHP SDK الخاص بـ Resend عبر Composer:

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
#### الـ driver الخاص بـ SES

لاستخدام الـ driver الخاص بـ Amazon SES يجب أولًا تثبيت Amazon AWS SDK for PHP. ويمكنك تثبيت هذه المكتبة عبر مدير الـ packages Composer:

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

لاستخدام [بيانات الاعتماد المؤقتة](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html) في AWS عبر session token، يمكنك إضافة المفتاح `token` إلى إعدادات SES في تطبيقك:

```php
'ses' => [
    'key' => env('AWS_ACCESS_KEY_ID'),
    'secret' => env('AWS_SECRET_ACCESS_KEY'),
    'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    'token' => env('AWS_SESSION_TOKEN'),
],
```

وللتعامل مع [ميزات إدارة الاشتراكات](https://docs.aws.amazon.com/ses/latest/dg/sending-email-subscription-management.html) في SES، يمكنك إرجاع الـ header `X-Ses-List-Management-Options` ضمن المصفوفة (array) التي تُرجعها الدالة [headers](#headers) في رسالة البريد:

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

ولإرسال بريد عبر [مستأجر (tenant)](https://docs.aws.amazon.com/ses/latest/dg/tenants.html) في SES، يمكنك إرجاع الـ header `X-Ses-Tenant-Name` من الدالة `headers`. وسيمرّر Laravel قيمة الـ header إلى SES على هيئة الخيار `TenantName` عند إرسال الرسالة:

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

وإذا أردت تعريف [خيارات إضافية](https://docs.aws.amazon.com/aws-sdk-php/v3/api/api-sesv2-2019-09-27.html#sendemail) ينبغي أن يمرّرها Laravel إلى الدالة `SendEmail` في AWS SDK عند إرسال البريد، فيمكنك تعريف مصفوفة `options` ضمن إعدادات `ses`:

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
### إعدادات الـ failover

أحيانًا قد تتعطل خدمة خارجية ضبطتها لإرسال بريد تطبيقك. وفي هذه الحالات قد يكون من المفيد تعريف إعداد توصيل بريد احتياطي واحد أو أكثر يُستخدم عند تعطل الـ driver الأساسي للتوصيل.

ولتحقيق ذلك، عرّف في ملف إعدادات `mail` الخاص بتطبيقك مرسِل بريد يستخدم وسيلة النقل `failover`. ينبغي أن تحتوي مصفوفة (array) إعدادات مرسِل البريد `failover` على مصفوفة `mailers` تحدد الترتيب الذي تُختار به مرسِلات البريد المضبوطة للتوصيل:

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

وبعد ضبط مرسِل بريد يستخدم وسيلة النقل `failover`، ستحتاج إلى تعيينه مرسِل البريد الافتراضي في ملف `.env` الخاص بتطبيقك للاستفادة من ميزة الـ failover:

```ini
MAIL_MAILER=failover
```

<a name="round-robin-configuration"></a>
### إعدادات التوزيع الدوري

تتيح لك وسيلة النقل `roundrobin` توزيع عبء إرسال البريد على عدة مرسِلات. وللبدء، عرّف في ملف إعدادات `mail` الخاص بتطبيقك مرسِل بريد يستخدم وسيلة النقل `roundrobin`. ينبغي أن تحتوي مصفوفة (array) إعدادات مرسِل البريد `roundrobin` على مصفوفة `mailers` تحدد مرسِلات البريد المضبوطة التي ينبغي استخدامها في التوصيل:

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
## إنشاء الـ mailables

عند بناء تطبيقات Laravel، يُمثَّل كل نوع من الرسائل التي يرسلها تطبيقك بصنف (class) يسمى mailable. تُخزَّن هذه الأصناف في المجلد `app/Mail`. لا تقلق إن لم تجد هذا المجلد في تطبيقك، فسيُنشأ لك عند إنشاء أول mailable باستخدام أمر Artisan المسمى `make:mail`:

```shell
php artisan make:mail OrderShipped
```

<a name="writing-mailables"></a>
## كتابة الـ mailables

بعد إنشاء الـ mailable، افتحه لنستكشف محتوياته. يُضبط الـ mailable عبر عدة دوال للصنف (method)، منها `envelope` و`content` و`attachments`.

تُرجع الدالة `envelope` كائنًا (object) من النوع `Illuminate\Mail\Mailables\Envelope` يحدد موضوع الرسالة، وأحيانًا مستلميها. وتُرجع الدالة `content` كائنًا من النوع `Illuminate\Mail\Mailables\Content` يحدد [الـ Blade template](/docs/{{version}}/blade) الذي سيُستخدم لتوليد محتوى الرسالة.

<a name="configuring-the-sender"></a>
### تحديد المرسِل

<a name="using-the-envelope"></a>
#### استخدام الغلاف

لنبدأ باستكشاف تحديد مرسِل الرسالة، أي الجهة التي سيصل البريد «منها». هناك طريقتان لتحديد المرسِل. الأولى أن تحدد عنوان «from» في غلاف (envelope) رسالتك:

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

ومع ذلك، إذا كان تطبيقك يستخدم عنوان «from» نفسه في جميع رسائله، فقد تصبح إضافته إلى كل mailable تنشئه أمرًا مرهقًا. وبدلًا من ذلك، يمكنك تحديد عنوان «from» عام في ملف الإعدادات `config/mail.php`. وسيُستخدم هذا العنوان إذا لم يُحدَّد عنوان «from» آخر داخل الـ mailable:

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
### تحديد الـ view

داخل الدالة `content` في الـ mailable، يمكنك تعريف `view`، أي الـ template الذي ينبغي استخدامه عند عمل render لمحتوى الرسالة. ولأن كل رسالة تستخدم عادةً [الـ Blade template](/docs/{{version}}/blade) لعمل render لمحتواها، فإنك تحظى بكامل قوة محرك الـ templates في Blade وسهولته عند بناء HTML الخاص برسالتك:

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
> قد ترغب في إنشاء مجلد `resources/views/mail` لاحتواء جميع الـ templates الخاصة برسائلك؛ لكنك حرّ في وضعها في أي مكان تشاء داخل المجلد `resources/views`.

<a name="plain-text-emails"></a>
#### رسائل النص العادي

إذا أردت تعريف نسخة نصية عادية من رسالتك، فيمكنك تحديد الـ template الخاص بالنص العادي عند إنشاء تعريف `Content` للرسالة. وكما هو الحال مع المعامل `view`، ينبغي أن يكون المعامل `text` اسم template سيُستخدم لعمل render لمحتوى الرسالة. ويمكنك تعريف نسخة HTML ونسخة نص عادي للرسالة معًا:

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

ولمزيد من الوضوح، يمكن استخدام المعامل `html` اسمًا مستعارًا (alias) للمعامل `view`:

```php
return new Content(
    html: 'mail.orders.shipped',
    text: 'mail.orders.shipped-text'
);
```

<a name="view-data"></a>
### بيانات الـ view

<a name="via-public-properties"></a>
#### عبر الخصائص العامة

ستحتاج عادةً إلى تمرير بعض البيانات إلى الـ view لتستخدمها عند عمل render لـ HTML الرسالة. وهناك طريقتان لإتاحة البيانات للـ view. الأولى أن أي خاصية (property) عامة (public) معرَّفة في الـ mailable ستُتاح تلقائيًا للـ view. فعلى سبيل المثال، يمكنك تمرير البيانات إلى الـ constructor الخاص بالـ mailable، ثم إسناد هذه البيانات إلى خصائص عامة معرَّفة في الصنف (class):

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

وبمجرد إسناد البيانات إلى خاصية عامة، ستكون متاحة تلقائيًا في الـ view، فيمكنك الوصول إليها كما تصل إلى أي بيانات أخرى في الـ Blade templates:

```blade
<div>
    Price: {{ $order->price }}
</div>
```

<a name="via-the-with-parameter"></a>
#### عبر المعامل `with`:

إذا أردت تخصيص تنسيق بيانات رسالتك قبل إرسالها إلى الـ template، فيمكنك تمرير بياناتك يدويًا إلى الـ view عبر المعامل `with` في تعريف `Content`. وستظل تمرّر البيانات عادةً عبر الـ constructor الخاص بالـ mailable؛ لكن ينبغي أن تسندها إلى خصائص (property) `protected` أو `private` حتى لا تُتاح تلقائيًا للـ template:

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

وبمجرد تمرير البيانات عبر المعامل `with`، ستكون متاحة تلقائيًا في الـ view، فيمكنك الوصول إليها كما تصل إلى أي بيانات أخرى في الـ Blade templates:

```blade
<div>
    Price: {{ $orderPrice }}
</div>
```

<a name="attachments"></a>
### المرفقات

لإضافة مرفقات إلى رسالة، أضفها إلى المصفوفة (array) التي تُرجعها الدالة `attachments` في الرسالة. أولًا، يمكنك إضافة مرفق بتمرير مسار ملف إلى الدالة `fromPath` التي يوفّرها الصنف `Attachment`:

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

وعند إرفاق ملفات بالرسالة، يمكنك أيضًا تحديد اسم العرض و/أو نوع MIME للمرفق باستخدام الدالتين `as` و`withMime`:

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
#### إرفاق ملفات من الـ disk

إذا كنت قد خزّنت ملفًا على أحد [الـ disks الخاصة بنظام الملفات](/docs/{{version}}/filesystem) لديك، فيمكنك إرفاقه بالرسالة باستخدام الدالة `fromStorage`:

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

ويمكن استخدام الدالة `fromStorageDisk` إذا احتجت إلى تحديد disk تخزين غير الـ disk الافتراضي:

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

يمكن استخدام الدالة `fromData` لإرفاق سلسلة (string) بايتات خام على هيئة مرفق. فمثلًا، قد تستخدمها إذا ولّدت ملف PDF في الذاكرة وأردت إرفاقه بالرسالة دون كتابته على الـ disk. تقبل الدالة `fromData` closure يُرجع بايتات البيانات الخام، إضافةً إلى الاسم الذي ينبغي أن يُسند إلى المرفق:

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

عادةً ما يكون تضمين الصور داخل الرسائل مرهقًا؛ لكن Laravel يوفّر طريقة مريحة لإرفاق الصور برسائلك. لتضمين صورة، استخدم الدالة `embed` على المتغير `$message` داخل الـ template الخاص برسالتك. يتيح Laravel المتغير `$message` تلقائيًا لجميع الـ templates الخاصة برسائلك، فلا داعي لتمريره يدويًا:

```blade
<body>
    Here is an image:

    <img src="{{ $message->embed($pathToImage) }}">
</body>
```

> [!WARNING]
> المتغير `$message` غير متاح في الـ templates الخاصة برسائل النص العادي، لأن رسائل النص العادي لا تستخدم المرفقات المضمَّنة.

<a name="embedding-raw-data-attachments"></a>
#### تضمين مرفقات البيانات الخام

إذا كانت لديك سلسلة (string) بيانات صورة خام وتريد تضمينها في الـ template الخاص برسالة، فيمكنك استدعاء الدالة `embedData` على المتغير `$message`. وعند استدعاء الدالة `embedData`، ستحتاج إلى توفير اسم ملف يُسند إلى الصورة المضمَّنة:

```blade
<body>
    Here is an image from raw data:

    <img src="{{ $message->embedData($data, 'example-image.jpg') }}">
</body>
```

<a name="attachable-objects"></a>
### الكائنات القابلة للإرفاق

غالبًا ما يكفي إرفاق الملفات بالرسائل عبر مسارات نصية بسيطة، لكن الكيانات القابلة للإرفاق في تطبيقك تُمثَّل في كثير من الحالات بأصناف (class). فمثلًا، إذا كان تطبيقك يرفق صورة برسالة، فقد يكون لديه أيضًا model `Photo` يمثّل تلك الصورة. وفي هذه الحالة، أليس من المريح أن تمرّر الـ model `Photo` ببساطة إلى الدالة `attach`؟ هذا ما تتيحه الكائنات (object) القابلة للإرفاق.

للبدء، نفّذ (implement) الواجهة `Illuminate\Contracts\Mail\Attachable` في الكائن الذي سيكون قابلًا للإرفاق بالرسائل. تفرض هذه الواجهة (interface) على صنفك تعريف دالة `toMailAttachment` تُرجع نسخة (instance) من `Illuminate\Mail\Attachment`:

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

وبعد تعريف الكائن القابل للإرفاق، يمكنك إرجاع نسخة منه من الدالة `attachments` عند بناء رسالة البريد:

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

وبالطبع، قد تُخزَّن بيانات المرفقات على خدمة تخزين ملفات بعيدة مثل Amazon S3. لذلك يتيح لك Laravel أيضًا إنشاء نسخ مرفقات من بيانات مخزّنة على أحد [الـ disks الخاصة بنظام الملفات](/docs/{{version}}/filesystem) في تطبيقك:

```php
// Create an attachment from a file on your default disk...
return Attachment::fromStorage($this->path);

// Create an attachment from a file on a specific disk...
return Attachment::fromStorageDisk('backblaze', $this->path);
```

إضافةً إلى ذلك، يمكنك إنشاء نسخ مرفقات من بيانات موجودة لديك في الذاكرة. ولتحقيق ذلك، مرّر closure إلى الدالة `fromData`. ينبغي أن يُرجع الـ closure البيانات الخام التي تمثّل المرفق:

```php
return Attachment::fromData(fn () => $this->content, 'Photo Name');
```

ويوفّر Laravel أيضًا دوالًا إضافية للصنف (method) يمكنك استخدامها لتخصيص مرفقاتك. فمثلًا، يمكنك استخدام الدالتين `as` و`withMime` لتخصيص اسم الملف ونوع MIME الخاص به:

```php
return Attachment::fromPath('/path/to/file')
    ->as('Photo Name')
    ->withMime('image/jpeg');
```

<a name="headers"></a>
### الـ headers

قد تحتاج أحيانًا إلى إرفاق headers إضافية بالرسالة الصادرة. فمثلًا، قد تحتاج إلى ضبط `Message-Id` مخصص أو أي headers نصية أخرى.

ولتحقيق ذلك، عرّف الدالة `headers` في الـ mailable. ينبغي أن تُرجع الدالة `headers` نسخة (instance) من `Illuminate\Mail\Mailables\Headers`. يقبل هذا الصنف (class) المعاملات `messageId` و`references` و`text`. وبالطبع يمكنك توفير المعاملات (parameter) التي تحتاج إليها رسالتك فقط:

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
### الوسوم والـ metadata

يدعم بعض الـ providers للبريد الإلكتروني من الأطراف الثالثة، مثل Mailgun وPostmark، «وسوم» (tag) والـ metadata للرسائل، ويمكن استخدامها لتجميع الرسائل التي يرسلها تطبيقك وتتبعها. يمكنك إضافة الوسوم والـ metadata إلى رسالة بريد عبر تعريف `Envelope`:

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

إذا كان تطبيقك يستخدم الـ driver الخاص بـ Mailgun، فيمكنك الرجوع إلى توثيق Mailgun لمزيد من المعلومات عن [الوسوم](https://documentation.mailgun.com/docs/mailgun/user-manual/tracking-messages/#tags) و[الـ metadata](https://documentation.mailgun.com/docs/mailgun/user-manual/sending-messages/#attaching-metadata-to-messages). وبالمثل يمكن الرجوع إلى توثيق Postmark لمزيد من المعلومات عن دعمه لـ[الوسوم](https://postmarkapp.com/blog/tags-support-for-smtp) و[الـ metadata](https://postmarkapp.com/support/article/1125-custom-metadata-faq).

وإذا كان تطبيقك يستخدم Amazon SES لإرسال الرسائل، فينبغي أن تستخدم الدالة `metadata` لإرفاق [«وسوم» SES](https://docs.aws.amazon.com/ses/latest/APIReference/API_MessageTag.html) بالرسالة.

<a name="customizing-the-symfony-message"></a>
### تخصيص رسالة Symfony

تعتمد إمكانات البريد في Laravel على Symfony Mailer. ويتيح لك Laravel تسجيل callbacks مخصصة تُستدعى وتُمرَّر إليها نسخة (instance) رسالة Symfony قبل إرسال الرسالة. وهذا يمنحك فرصة لتخصيص الرسالة تخصيصًا عميقًا قبل إرسالها. ولتحقيق ذلك، عرّف المعامل `using` في تعريف `Envelope`:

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
## الـ mailables بصيغة Markdown

تتيح لك رسائل الـ mailable المكتوبة بصيغة Markdown الاستفادة من الـ templates والـ components الجاهزة الخاصة بـ[إشعارات البريد](/docs/{{version}}/notifications#mail-notifications) في الـ mailables لديك. ولأن الرسائل تُكتب بصيغة Markdown، يستطيع Laravel عمل render لـ templates بصيغة HTML جميلة ومتجاوبة لها، مع توليد نسخة نصية عادية مقابلة لها تلقائيًا.

<a name="generating-markdown-mailables"></a>
### إنشاء mailables بصيغة Markdown

لإنشاء mailable مع template بصيغة Markdown مقابل له، يمكنك استخدام الخيار `--markdown` مع أمر Artisan المسمى `make:mail`:

```shell
php artisan make:mail OrderShipped --markdown=mail.orders.shipped
```

ثم، عند ضبط تعريف `Content` للـ mailable داخل الدالة `content`، استخدم المعامل `markdown` بدلًا من المعامل `view`:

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

تستخدم الـ mailables بصيغة Markdown مزيجًا من الـ Blade components وصياغة (syntax) Markdown، مما يتيح لك بناء رسائل البريد بسهولة مع الاستفادة من الـ components الجاهزة لواجهة البريد في Laravel:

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
> لا تستخدم مسافات بادئة زائدة عند كتابة رسائل Markdown. فوفقًا لمعايير Markdown، ستعرض محلّلات Markdown المحتوى ذا المسافات البادئة على أنه كتل شيفرة.

> [!WARNING]
> عبارات الإخراج `{{ }}` في Blade تهرّب محارف (escape) HTML لكنها لا تهرّب Markdown، لذلك ستُعرض صياغة Markdown الموجودة في البيانات التي يدخلها المستخدم، مثل الروابط والصور، داخل الرسالة. ولتهريب صياغة الروابط والصور، استدعِ `Illuminate\Mail\Markdown::withSecuredEncoding()` في الدالة `boot` ضمن `AppServiceProvider`.

<a name="button-component"></a>
#### الـ component الخاص بالزر

يعرض الـ component الخاص بالزر رابطًا على هيئة زر في المنتصف. يقبل الـ component وسيطين (argument)، هما `url` و`color` الاختياري. الألوان المدعومة هي `primary` و`success` و`error`. ويمكنك إضافة ما تشاء من الـ components الخاصة بالأزرار إلى الرسالة:

```blade
<x-mail::button :url="$url" color="success">
View Order
</x-mail::button>
```

<a name="panel-component"></a>
#### الـ component الخاص باللوحة

يعرض الـ component الخاص باللوحة كتلة النص المعطاة داخل لوحة لون خلفيتها يختلف قليلًا عن بقية الرسالة. وهذا يتيح لك لفت الانتباه إلى كتلة نص معينة:

```blade
<x-mail::panel>
This is the panel content.
</x-mail::panel>
```

<a name="table-component"></a>
#### الـ component الخاص بالجدول

يتيح لك الـ component الخاص بالجدول تحويل جدول Markdown إلى جدول HTML. يقبل الـ component جدول Markdown بوصفه محتواه. وتُدعم محاذاة أعمدة الجدول باستخدام صياغة (syntax) محاذاة جداول Markdown المعتادة:

```blade
<x-mail::table>
| Laravel       | Table         | Example       |
| ------------- | :-----------: | ------------: |
| Col 2 is      | Centered      | $10           |
| Col 3 is      | Right-Aligned | $20           |
</x-mail::table>
```

<a name="customizing-the-components"></a>
### تخصيص الـ components

يمكنك تصدير جميع الـ components الخاصة ببريد Markdown إلى تطبيقك لتخصيصها. ولتصدير الـ components، استخدم أمر Artisan المسمى `vendor:publish` لنشر وسم الأصول `laravel-mail`:

```shell
php artisan vendor:publish --tag=laravel-mail
```

سينشر هذا الأمر الـ components الخاصة ببريد Markdown في المجلد `resources/views/vendor/mail`. سيحتوي المجلد `mail` على مجلدين، `html` و`text`، يضم كل منهما التمثيل المناسب لكل component متاح. وأنت حرّ في تخصيص هذه الـ components كما تشاء.

<a name="customizing-the-css"></a>
#### تخصيص CSS

بعد تصدير الـ components، سيحتوي المجلد `resources/views/vendor/mail/html/themes` على ملف `default.css`. يمكنك تخصيص CSS في هذا الملف، وستتحول أنماطك تلقائيًا إلى أنماط CSS مضمَّنة (inline) داخل تمثيلات HTML لرسائل بريد Markdown.

وإذا أردت بناء مظهر (theme) جديد بالكامل للـ components الخاصة بـ Markdown في Laravel، فيمكنك وضع ملف CSS في المجلد `html/themes`. وبعد تسمية ملف CSS وحفظه، حدّث الخيار `theme` في ملف الإعدادات `config/mail.php` لتطبيقك ليطابق اسم مظهرك الجديد.

ولتخصيص المظهر لـ mailable بعينه، يمكنك ضبط الخاصية `$theme` في الـ mailable على اسم المظهر الذي ينبغي استخدامه عند إرسال ذلك الـ mailable.

<a name="sending-mail"></a>
## إرسال البريد

لإرسال رسالة، استخدم الدالة `to` على [الـ facade](/docs/{{version}}/facades) `Mail`. تقبل الدالة `to` عنوان بريد إلكتروني، أو نسخة (instance) مستخدم، أو collection من المستخدمين. وإذا مرّرت كائنًا (object) أو collection من الكائنات، فسيستخدم مرسِل البريد تلقائيًا الخاصيتين `email` و`name` فيها لتحديد مستلمي الرسالة، لذلك تأكد من وجود هاتين السمتين (attribute) في كائناتك. وبعد تحديد المستلمين، يمكنك تمرير نسخة من الـ mailable إلى الدالة `send`:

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

ولست مقيّدًا بتحديد مستلمي «to» فقط عند إرسال رسالة. فيمكنك تحديد مستلمي «to» و«cc» و«bcc» بإلحاق استدعاءات دوال الصنف (method) الخاصة بها بعضها ببعض:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->send(new OrderShipped($order));
```

<a name="looping-over-recipients"></a>
#### التكرار على المستلمين

قد تحتاج أحيانًا إلى إرسال mailable إلى قائمة مستلمين بالمرور على مصفوفة (array) من المستلمين / عناوين البريد. لكن بما أن الدالة `to` تُلحق عناوين البريد بقائمة مستلمي الـ mailable، فإن كل دورة في الحلقة ستُرسل رسالة أخرى إلى كل المستلمين السابقين. لذلك ينبغي دائمًا إعادة إنشاء نسخة (instance) الـ mailable لكل مستلم:

```php
foreach (['taylor@example.com', 'dries@example.com'] as $recipient) {
    Mail::to($recipient)->send(new OrderShipped($order));
}
```

<a name="sending-mail-via-a-specific-mailer"></a>
#### إرسال البريد عبر مرسِل بريد محدد

يرسل Laravel البريد افتراضيًا باستخدام مرسِل البريد المضبوط على أنه المرسِل `default` في ملف إعدادات `mail` لتطبيقك. ومع ذلك، يمكنك استخدام الدالة `mailer` لإرسال رسالة باستخدام إعدادات مرسِل بريد محدد:

```php
Mail::mailer('postmark')
    ->to($request->user())
    ->send(new OrderShipped($order));
```

<a name="queueing-mail"></a>
### وضع البريد في الـ queue

<a name="queueing-a-mail-message"></a>
#### وضع رسالة بريد في الـ queue

لأن إرسال رسائل البريد قد يؤثر سلبًا في زمن استجابة تطبيقك، يختار كثير من المطورين وضع الرسائل في الـ queue لإرسالها في الخلفية. ويسهّل Laravel ذلك عبر [الـ queue API الموحّد](/docs/{{version}}/queues) المضمَّن فيه. ولوضع رسالة بريد في الـ queue، استخدم الدالة `queue` على الـ facade `Mail` بعد تحديد مستلمي الرسالة:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->queue(new OrderShipped($order));
```

يتولى هذا الاستدعاء تلقائيًا دفع job إلى الـ queue بحيث تُرسل الرسالة في الخلفية. وستحتاج إلى [إعداد الـ queues](/docs/{{version}}/queues) قبل استخدام هذه الميزة.

<a name="delayed-message-queueing"></a>
#### تأخير وضع الرسالة في الـ queue

إذا أردت تأخير توصيل رسالة موضوعة في الـ queue، فيمكنك استخدام الدالة `later`. تقبل الدالة `later` وسيطًا (argument) أول هو نسخة (instance) من `DateTime` تحدد موعد إرسال الرسالة:

```php
Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->later(now()->plus(minutes: 10), new OrderShipped($order));
```

> [!WARNING]
> الحد الأقصى لمدة التأخير في خدمة الـ queue Amazon SQS هو 15 دقيقة.

<a name="pushing-to-specific-queues"></a>
#### الدفع إلى queues محددة

بما أن جميع الـ mailables المنشأة بالأمر `make:mail` تستخدم الـ trait `Illuminate\Bus\Queueable`، يمكنك استدعاء الدالتين `onQueue` و`onConnection` على أي نسخة (instance) من الـ mailable، مما يتيح لك تحديد الاتصال واسم الـ queue للرسالة:

```php
$message = (new OrderShipped($order))
    ->onConnection('sqs')
    ->onQueue('emails');

Mail::to($request->user())
    ->cc($moreUsers)
    ->bcc($evenMoreUsers)
    ->queue($message);
```

وبدلًا من ذلك، يمكنك تحديد الاتصال والـ queue باستخدام سمتَي (attribute) PHP `Connection` و`Queue` على الـ mailable:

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
#### وضع البريد في الـ queue افتراضيًا

إذا كانت لديك mailables تريد أن توضع دائمًا في الـ queue، فيمكنك تنفيذ (implement) الـ contract `ShouldQueue` في الصنف (class). وعندها، حتى لو استدعيت الدالة `send` عند إرسال البريد، فسيظل الـ mailable يوضع في الـ queue لأنه ينفّذ الـ contract:

```php
use Illuminate\Contracts\Queue\ShouldQueue;

class OrderShipped extends Mailable implements ShouldQueue
{
    // ...
}
```

<a name="queued-mailables-and-database-transactions"></a>
#### الـ mailables الموضوعة في الـ queue والـ transactions في قاعدة البيانات

عند عمل dispatch للـ mailables الموضوعة في الـ queue داخل transactions في قاعدة البيانات، فقد يعالجها الـ queue قبل اعتماد (commit) الـ transaction. وعندما يحدث ذلك، قد لا تنعكس بعد في قاعدة البيانات أي تحديثات أجريتها على الـ models أو سجلات قاعدة البيانات أثناء الـ transaction. كما أن أي models أو سجلات أُنشئت داخل الـ transaction قد لا تكون موجودة في قاعدة البيانات. وإذا كان الـ mailable يعتمد على هذه الـ models، فقد تحدث أخطاء غير متوقعة عند معالجة الـ job الذي يرسل الـ mailable الموضوع في الـ queue.

وإذا كان خيار الإعدادات `after_commit` في اتصال الـ queue لديك مضبوطًا على `false`، فيمكنك مع ذلك الإشارة إلى أن mailable معينًا موضوعًا في الـ queue ينبغي عمل dispatch له بعد اعتماد جميع الـ transactions المفتوحة في قاعدة البيانات، وذلك باستدعاء الدالة `afterCommit` عند إرسال الرسالة:

```php
Mail::to($request->user())->send(
    (new OrderShipped($order))->afterCommit()
);
```

وبدلًا من ذلك، يمكنك استدعاء الدالة `afterCommit` من الـ constructor الخاص بالـ mailable:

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
> لمعرفة المزيد عن كيفية معالجة هذه المشكلات، راجع التوثيق المتعلق بـ[الـ jobs في الـ queue والـ transactions في قاعدة البيانات](/docs/{{version}}/queues#jobs-and-database-transactions).

<a name="queued-email-failures"></a>
#### فشل البريد الموضوع في الـ queue

عندما تفشل رسالة بريد موضوعة في الـ queue، ستُستدعى الدالة `failed` في الـ mailable إذا كانت معرَّفة. وتُمرَّر إلى الدالة `failed` نسخة `Throwable` التي تسببت في الفشل:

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
## عمل render للـ mailables

قد ترغب أحيانًا في الحصول على محتوى HTML لـ mailable دون إرساله. ولتحقيق ذلك، يمكنك استدعاء الدالة `render` في الـ mailable. يُرجع هذا الاستدعاء محتوى HTML الناتج من الـ mailable على هيئة سلسلة نصية (string):

```php
use App\Mail\InvoicePaid;
use App\Models\Invoice;

$invoice = Invoice::find(1);

return (new InvoicePaid($invoice))->render();
```

<a name="previewing-mailables-in-the-browser"></a>
### معاينة الـ mailables في المتصفح

عند تصميم الـ template الخاص بـ mailable، من المريح معاينة الـ mailable سريعًا في المتصفح بعد عمل render له، كما تعاين أي Blade template عادي. ولهذا السبب يتيح لك Laravel إرجاع أي mailable مباشرةً من closure في route أو من controller. وعند إرجاع mailable، يعمل Laravel render له ويعرضه في المتصفح، مما يتيح لك معاينة تصميمه بسرعة دون الحاجة إلى إرساله إلى عنوان بريد حقيقي:

```php
Route::get('/mailable', function () {
    $invoice = App\Models\Invoice::find(1);

    return new App\Mail\InvoicePaid($invoice);
});
```

<a name="localizing-mailables"></a>
## توطين الـ mailables

يتيح لك Laravel إرسال الـ mailables بلغة محلية (locale) غير اللغة المحلية الحالية للطلب (request)، بل ويتذكر هذه اللغة حتى لو وُضع البريد في الـ queue.

ولتحقيق ذلك، يوفّر الـ facade `Mail` الدالة `locale` لضبط اللغة المطلوبة. سيتحول التطبيق إلى هذه اللغة المحلية عند معالجة الـ template الخاص بالـ mailable، ثم يعود إلى اللغة السابقة عند اكتمال المعالجة:

```php
Mail::to($request->user())->locale('es')->send(
    new OrderShipped($order)
);
```

<a name="user-preferred-locales"></a>
#### اللغات المحلية المفضلة للمستخدمين

تخزّن بعض التطبيقات اللغة المحلية (locale) المفضلة لكل مستخدم. وبتنفيذ (implement) الـ contract `HasLocalePreference` في model واحد أو أكثر من الـ models لديك، يمكنك توجيه Laravel إلى استخدام هذه اللغة المخزّنة عند إرسال البريد:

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

وبعد تنفيذ الواجهة (interface)، سيستخدم Laravel اللغة المفضلة تلقائيًا عند إرسال الـ mailables والإشعارات إلى الـ model. لذلك لا حاجة إلى استدعاء الدالة `locale` عند استخدام هذه الواجهة:

```php
Mail::to($request->user())->send(new OrderShipped($order));
```

<a name="testing-mailables"></a>
## الاختبار

<a name="testing-mailable-content"></a>
### اختبار محتوى الـ mailables

يوفّر Laravel عددًا من دوال الصنف (method) لفحص بنية الـ mailable. كما يوفّر عدة دوال مريحة لاختبار أن الـ mailable يحتوي على المحتوى الذي تتوقعه:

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

وكما تتوقع، تتأكد الـ assertions «HTML» من أن نسخة HTML من الـ mailable تحتوي على سلسلة نصية (string) معينة، بينما تتأكد الـ assertions «النص» من أن النسخة النصية العادية تحتوي عليها.

<a name="testing-mailable-sending"></a>
### اختبار إرسال الـ mailables

نقترح أن تختبر محتوى الـ mailables بمعزل عن اختباراتك التي تتأكد من أن mailable معينًا «أُرسل» إلى مستخدم محدد. فعادةً لا يتعلق محتوى الـ mailables بالشيفرة التي تختبرها، ويكفي أن تتأكد من أنه طُلب من Laravel إرسال الـ mailable المعني.

يمكنك استخدام الدالة `fake` في الـ facade `Mail` لمنع إرسال البريد. وبعد استدعاء `fake`، يمكنك التأكد من أنه طُلب إرسال الـ mailables إلى المستخدمين، بل وفحص البيانات التي تلقّتها هذه الـ mailables:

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

وإذا كنت تضع الـ mailables في الـ queue لتوصيلها في الخلفية، فينبغي أن تستخدم الدالة `assertQueued` بدلًا من `assertSent`:

```php
Mail::assertQueued(OrderShipped::class);
Mail::assertQueuedOnce(OrderShipped::class);
Mail::assertNotQueued(OrderShipped::class);
Mail::assertNothingQueued();
Mail::assertQueuedCount(3);
```

ويمكنك أيضًا التأكد من العدد الإجمالي للـ mailables التي أُرسلت أو وُضعت في الـ queue باستخدام الدالة `assertOutgoingCount`:

```php
Mail::assertOutgoingCount(3);
```

يمكنك تمرير closure إلى الدالة `assertSent` أو `assertNotSent` أو `assertQueued` أو `assertNotQueued` للتأكد من إرسال mailable يجتاز «اختبار صحة» (truth test) معينًا. وإذا أُرسل mailable واحد على الأقل يجتاز اختبار الصحة المعطى، فسينجح الـ assertion:

```php
Mail::assertSent(function (OrderShipped $mail) use ($order) {
    return $mail->order->id === $order->id;
});
```

وعند استدعاء دوال الصنف (method) الخاصة بالـ assertions في الـ facade `Mail`، تتيح نسخة (instance) الـ mailable التي يقبلها الـ closure المعطى دوالًا مفيدة لفحص الـ mailable:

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

وتتضمن نسخة الـ mailable أيضًا عدة دوال مفيدة لفحص مرفقاته:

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

ربما لاحظت وجود دالتين للتأكد من عدم إرسال البريد، هما `assertNotSent` و`assertNotQueued`. وقد ترغب أحيانًا في التأكد من عدم إرسال أي بريد **أو** وضعه في الـ queue. ولتحقيق ذلك، يمكنك استخدام الدالتين `assertNothingOutgoing` و`assertNotOutgoing`:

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
#### الـ driver الخاص بالسجل

بدلًا من إرسال رسائلك، سيكتب الـ driver `log` الخاص بالبريد جميع الرسائل في ملفات السجل لديك لتفحصها. وعادةً لا يُستخدم هذا الـ driver إلا أثناء التطوير المحلي. ولمزيد من المعلومات عن إعداد تطبيقك لكل بيئة، راجع [توثيق الإعدادات](/docs/{{version}}/configuration#environment-configuration).

<a name="mailtrap"></a>
#### HELO / Mailtrap Email Sandbox / Mailpit

وبدلًا من ذلك، يمكنك استخدام خدمة مثل [HELO](https://usehelo.com) أو [Mailtrap Email Sandbox](https://mailtrap.io/email-sandbox/) مع الـ driver `smtp` لإرسال رسائلك إلى صندوق بريد «وهمي» تعرضها فيه عبر عميل (client) بريد حقيقي. وميزة هذا الأسلوب أنه يتيح لك فحص الرسائل النهائية فعليًا في عارض الرسائل الخاص بـ Mailtrap Email Sandbox.

وإذا كنت تستخدم [Laravel Sail](/docs/{{version}}/sail)، فيمكنك معاينة رسائلك باستخدام [Mailpit](https://github.com/axllent/mailpit). وعندما يكون Sail قيد التشغيل، يمكنك الوصول إلى واجهة Mailpit على العنوان: `http://localhost:8025`.

<a name="using-a-global-to-address"></a>
#### استخدام عنوان `to` عام

وأخيرًا، يمكنك تحديد عنوان «to» عام باستدعاء الدالة `alwaysTo` التي يوفّرها الـ facade `Mail`. وعادةً ينبغي استدعاؤها من الدالة `boot` في أحد الـ service providers في تطبيقك:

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

وعند استخدام الدالة `alwaysTo`، تُحذف أي عناوين «cc» أو «bcc» إضافية في رسائل البريد.

<a name="events"></a>
## الأحداث

يعمل Laravel dispatch لحدثين (event) أثناء إرسال رسائل البريد. يعمل dispatch للحدث `MessageSending` قبل إرسال الرسالة، بينما يعمل dispatch للحدث `MessageSent` بعد إرسالها. تذكّر أن Laravel يعمل dispatch لهذين الحدثين عند *إرسال* البريد، لا عند وضعه في الـ queue. ويمكنك إنشاء [الـ listeners الخاصة بالأحداث](/docs/{{version}}/events) لهذين الحدثين داخل تطبيقك:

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

يتضمن Laravel مجموعة متنوعة من وسائل نقل البريد؛ لكنك قد ترغب في كتابة وسائل نقل خاصة بك لتوصيل البريد عبر خدمات أخرى لا يدعمها Laravel مباشرةً. للبدء، عرّف صنفًا (class) يوسّع الصنف `Symfony\Component\Mailer\Transport\AbstractTransport`. ثم نفّذ (implement) الدالتين `doSend` و`__toString` في وسيلة النقل لديك:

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

وبعد تعريف وسيلة النقل المخصصة، يمكنك تسجيلها عبر الدالة `extend` التي يوفّرها الـ facade `Mail`. وعادةً ينبغي فعل ذلك داخل الدالة `boot` في `AppServiceProvider` لتطبيقك. سيُمرَّر الوسيط `$config` إلى الـ closure المعطى للدالة `extend`، وسيحتوي على مصفوفة (array) الإعدادات المعرَّفة لمرسِل البريد في ملف الإعدادات `config/mail.php` لتطبيقك:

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

يدعم Laravel بعض وسائل نقل البريد التي تصونها Symfony، مثل Mailgun وPostmark. ومع ذلك، قد ترغب في توسيع Laravel بدعم وسائل نقل أخرى تصونها Symfony. ويمكنك فعل ذلك بطلب Symfony mailer اللازم عبر Composer، وتسجيل وسيلة النقل في Laravel. فمثلًا، يمكنك تثبيت Symfony mailer الخاص بـ«Brevo» (المعروفة سابقًا باسم «Sendinblue») وتسجيله:

```shell
composer require symfony/brevo-mailer symfony/http-client
```

وبعد تثبيت الـ Brevo mailer package، يمكنك إضافة مدخل لبيانات اعتماد Brevo API إلى ملف إعدادات `services` في تطبيقك:

```php
'brevo' => [
    'key' => env('BREVO_API_KEY'),
],
```

بعد ذلك، يمكنك استخدام الدالة `extend` في الـ facade `Mail` لتسجيل وسيلة النقل في Laravel. وعادةً ينبغي فعل ذلك داخل الدالة `boot` في أحد الـ service providers:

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
