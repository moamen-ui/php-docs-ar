# تخزين الملفات

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [المشغّل المحلي](#the-local-driver)
    - [القرص العام](#the-public-disk)
    - [المتطلبات المسبقة للمشغّلات](#driver-prerequisites)
    - [أنظمة الملفات المحصورة وأنظمة القراءة فقط والقراءة التمريرية](#scoped-and-read-only-filesystems)
    - [أنظمة الملفات المتوافقة مع Amazon S3](#amazon-s3-compatible-filesystems)
- [الحصول على نسخ الأقراص](#obtaining-disk-instances)
    - [الأقراص عند الطلب](#on-demand-disks)
- [جلب الملفات](#retrieving-files)
    - [تنزيل الملفات](#downloading-files)
    - [روابط URL للملفات](#file-urls)
    - [روابط URL المؤقتة](#temporary-urls)
    - [البيانات الوصفية للملف](#file-metadata)
- [تخزين الملفات](#storing-files)
    - [الإضافة في بداية الملفات ونهايتها](#prepending-appending-to-files)
    - [نسخ الملفات ونقلها](#copying-moving-files)
    - [الدفق التلقائي](#automatic-streaming)
    - [رفع الملفات](#file-uploads)
    - [رؤية الملفات](#file-visibility)
    - [معالجة الصور](#image-manipulation)
- [حذف الملفات](#deleting-files)
- [المجلدات](#directories)
- [الاختبار](#testing)
- [أنظمة الملفات المخصصة](#custom-filesystems)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel طبقة تجريد قوية لنظام الملفات بفضل حزمة PHP الرائعة [Flysystem](https://github.com/thephpleague/flysystem) من Frank de Jonge. يوفّر تكامل Laravel مع Flysystem مشغّلات (drivers) بسيطة للتعامل مع أنظمة الملفات المحلية وSFTP وAmazon S3. والأفضل من ذلك أن التبديل بين خيارات التخزين هذه بين جهاز التطوير المحلي وخادم الإنتاج بسيط للغاية، لأن واجهة API تبقى نفسها لكل نظام.

<a name="configuration"></a>
## الإعدادات

يقع ملف إعدادات نظام الملفات في Laravel في `config/filesystems.php`. ويمكنك في هذا الملف ضبط جميع «أقراص» (disks) نظام الملفات لديك. يمثّل كل قرص مشغّل تخزين معيّنًا وموقع تخزين معيّنًا. ويتضمن ملف الإعدادات أمثلة على إعدادات كل مشغّل مدعوم، فيمكنك تعديلها لتعكس تفضيلات التخزين وبيانات الاعتماد الخاصة بك.

يتعامل المشغّل `local` مع الملفات المخزّنة محليًا على الخادم الذي يشغّل تطبيق Laravel، بينما يُستخدم مشغّل التخزين `sftp` لبروتوكول FTP المعتمد على مفاتيح SSH. ويُستخدم المشغّل `s3` للكتابة إلى خدمة التخزين السحابي Amazon S3.

> [!NOTE]
> يمكنك ضبط ما تشاء من الأقراص، بل يمكن أن تكون لديك عدة أقراص تستخدم المشغّل نفسه.

<a name="the-local-driver"></a>
### المشغّل المحلي

عند استخدام المشغّل `local`، تُنفَّذ جميع عمليات الملفات نسبةً إلى المجلد `root` المعرّف في ملف إعدادات `filesystems`. افتراضيًا، تُضبط هذه القيمة على المجلد `storage/app/private`. لذلك سيكتب التابع التالي إلى `storage/app/private/example.txt`:

```php
use Illuminate\Support\Facades\Storage;

Storage::disk('local')->put('example.txt', 'Contents');
```

<a name="the-public-disk"></a>
### القرص العام

القرص `public` المضمَّن في ملف إعدادات `filesystems` لتطبيقك مخصص للملفات التي ستكون متاحة للعموم. افتراضيًا، يستخدم القرص `public` المشغّل `local` ويخزّن ملفاته في `storage/app/public`.

وإذا كان قرصك `public` يستخدم المشغّل `local` وأردت جعل هذه الملفات متاحة من الويب، فينبغي أن تنشئ رابطًا رمزيًا من المجلد المصدر `storage/app/public` إلى المجلد الهدف `public/storage`:

ولإنشاء الرابط الرمزي، يمكنك استخدام أمر Artisan `storage:link`:

```shell
php artisan storage:link
```

بعد تخزين ملف وإنشاء الرابط الرمزي، يمكنك إنشاء رابط URL للملفات باستخدام الدالة المساعدة `asset`:

```php
echo asset('storage/file.txt');
```

ويمكنك ضبط روابط رمزية إضافية في ملف إعدادات `filesystems`. وسيُنشأ كل رابط مضبوط عند تشغيل الأمر `storage:link`:

```php
'links' => [
    public_path('storage') => storage_path('app/public'),
    public_path('images') => storage_path('app/images'),
],
```

ويمكن استخدام الأمر `storage:unlink` لإزالة الروابط الرمزية المضبوطة لديك:

```shell
php artisan storage:unlink
```

<a name="driver-prerequisites"></a>
### المتطلبات المسبقة للمشغّلات

<a name="s3-driver-configuration"></a>
#### إعدادات مشغّل S3

قبل استخدام مشغّل S3، ستحتاج إلى تثبيت حزمة Flysystem S3 عبر مدير الحزم Composer:

```shell
composer require league/flysystem-aws-s3-v3 "^3.0" --with-all-dependencies
```

توجد مصفوفة إعدادات قرص S3 في ملف الإعدادات `config/filesystems.php`. وعادةً ينبغي أن تضبط معلومات S3 وبيانات الاعتماد باستخدام متغيرات البيئة التالية التي يشير إليها ملف الإعدادات `config/filesystems.php`:

```ini
AWS_ACCESS_KEY_ID=<your-key-id>
AWS_SECRET_ACCESS_KEY=<your-secret-access-key>
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=<your-bucket-name>
AWS_USE_PATH_STYLE_ENDPOINT=false
```

ولراحتك، تطابق متغيرات البيئة هذه اصطلاح التسمية المستخدم في AWS CLI.

<a name="ftp-driver-configuration"></a>
#### إعدادات مشغّل FTP

قبل استخدام مشغّل FTP، ستحتاج إلى تثبيت حزمة Flysystem FTP عبر مدير الحزم Composer:

```shell
composer require league/flysystem-ftp "^3.0"
```

يعمل تكامل Laravel مع Flysystem بشكل ممتاز مع FTP؛ إلا أن ملف الإعدادات الافتراضي `config/filesystems.php` في إطار العمل لا يتضمن نموذجًا لهذه الإعدادات. وإذا احتجت إلى ضبط نظام ملفات FTP، فيمكنك استخدام مثال الإعدادات أدناه:

```php
'ftp' => [
    'driver' => 'ftp',
    'host' => env('FTP_HOST'),
    'username' => env('FTP_USERNAME'),
    'password' => env('FTP_PASSWORD'),

    // Optional FTP Settings...
    // 'port' => env('FTP_PORT', 21),
    // 'root' => env('FTP_ROOT'),
    // 'passive' => true,
    // 'ssl' => true,
    // 'timeout' => 30,
],
```

<a name="sftp-driver-configuration"></a>
#### إعدادات مشغّل SFTP

قبل استخدام مشغّل SFTP، ستحتاج إلى تثبيت حزمة Flysystem SFTP عبر مدير الحزم Composer:

```shell
composer require league/flysystem-sftp-v3 "^3.0"
```

يعمل تكامل Laravel مع Flysystem بشكل ممتاز مع SFTP؛ إلا أن ملف الإعدادات الافتراضي `config/filesystems.php` في إطار العمل لا يتضمن نموذجًا لهذه الإعدادات. وإذا احتجت إلى ضبط نظام ملفات SFTP، فيمكنك استخدام مثال الإعدادات أدناه:

```php
'sftp' => [
    'driver' => 'sftp',
    'host' => env('SFTP_HOST'),

    // Settings for basic authentication...
    'username' => env('SFTP_USERNAME'),
    'password' => env('SFTP_PASSWORD'),

    // Settings for SSH key-based authentication with encryption password...
    'privateKey' => env('SFTP_PRIVATE_KEY'),
    'passphrase' => env('SFTP_PASSPHRASE'),

    // Settings for file / directory permissions...
    'visibility' => 'private', // `private` = 0600, `public` = 0644
    'directory_visibility' => 'private', // `private` = 0700, `public` = 0755

    // Optional SFTP Settings...
    // 'hostFingerprint' => env('SFTP_HOST_FINGERPRINT'),
    // 'maxTries' => 4,
    // 'passphrase' => env('SFTP_PASSPHRASE'),
    // 'port' => (int) env('SFTP_PORT', 22),
    // 'root' => env('SFTP_ROOT', ''),
    // 'timeout' => 30,
    // 'useAgent' => true,
],
```

<a name="scoped-and-read-only-filesystems"></a>
### أنظمة الملفات المحصورة وأنظمة القراءة فقط والقراءة التمريرية

تتيح لك الأقراص المحصورة (scoped) تعريف نظام ملفات تُسبق فيه جميع المسارات تلقائيًا ببادئة مسار معيّنة. وقبل إنشاء قرص نظام ملفات محصور، ستحتاج إلى تثبيت حزمة Flysystem إضافية عبر مدير الحزم Composer:

```shell
composer require league/flysystem-path-prefixing "^3.0"
```

يمكنك إنشاء نسخة محصورة بمسار من أي قرص نظام ملفات موجود، وذلك بتعريف قرص يستخدم المشغّل `scoped`. فمثلًا، يمكنك إنشاء قرص يحصر قرصك `s3` الحالي في بادئة مسار محددة، وعندها ستستخدم كل عملية ملفات عبر قرصك المحصور البادئة المحددة:

```php
's3-videos' => [
    'driver' => 'scoped',
    'disk' => 's3',
    'prefix' => 'path/to/videos',
],
```

تتيح لك أقراص «القراءة فقط» (read-only) إنشاء أقراص نظام ملفات لا تسمح بعمليات الكتابة. وقبل استخدام خيار الإعدادات `read-only`، ستحتاج إلى تثبيت حزمة Flysystem إضافية عبر مدير الحزم Composer:

```shell
composer require league/flysystem-read-only "^3.0"
```

بعد ذلك، يمكنك تضمين خيار الإعدادات `read-only` في مصفوفة إعدادات قرص واحد أو أكثر من أقراصك:

```php
's3-videos' => [
    'driver' => 's3',
    // ...
    'read-only' => true,
],
```

تتيح لك أقراص القراءة التمريرية (read-through) نقل الملفات بين الأقراص دون توقف. وعند قراءة ملف، يتحقق Laravel من القرص الأساسي أولًا. وإذا كان الملف موجودًا على القرص الاحتياطي فقط، فإن Laravel يقرأ الملف من القرص الاحتياطي وينسخه إلى القرص الأساسي للطلبات المستقبلية:

```php
'assets' => [
    'driver' => 'read-through',
    'primary' => 's3',
    'fallback' => 'legacy-s3',
],
```

تستهدف عمليات الكتابة وقوائم المجلدات القرص الأساسي. أما عمليات التحقق من وجود الملف وبياناته الوصفية فتستخدم أيًّا من القرصين دون نسخ الملفات إلى القرص الأساسي. وإذا فشل نسخ ملف احتياطي إلى القرص الأساسي، فإن عملية القراءة تنجح مع ذلك افتراضيًا. ولرمي استثناء بدلًا من ذلك، اضبط خيار الإعدادات `throw_on_promotion_failure` على `true`.

<a name="amazon-s3-compatible-filesystems"></a>
### أنظمة الملفات المتوافقة مع Amazon S3

افتراضيًا، يحتوي ملف إعدادات `filesystems` في تطبيقك على إعدادات القرص `s3`. وإضافةً إلى استخدام هذا القرص للتعامل مع [Amazon S3](https://aws.amazon.com/s3/)، يمكنك استخدامه للتعامل مع أي خدمة تخزين ملفات متوافقة مع S3 مثل [RustFS](https://github.com/rustfs/rustfs) أو [DigitalOcean Spaces](https://www.digitalocean.com/products/spaces/) أو [Vultr Object Storage](https://www.vultr.com/products/object-storage/) أو [Cloudflare R2](https://www.cloudflare.com/developer-platform/products/r2/) أو [Hetzner Cloud Storage](https://www.hetzner.com/storage/object-storage/).

وعادةً، بعد تحديث بيانات اعتماد القرص لتطابق بيانات اعتماد الخدمة التي تنوي استخدامها، لن تحتاج إلا إلى تحديث قيمة خيار الإعدادات `endpoint`. وتُعرَّف قيمة هذا الخيار عادةً عبر متغير البيئة `AWS_ENDPOINT`:

```php
'endpoint' => env('AWS_ENDPOINT', 'https://rustfs:9000'),
```

<a name="obtaining-disk-instances"></a>
## الحصول على نسخ الأقراص

يمكن استخدام الواجهة الساكنة (facade) `Storage` للتعامل مع أي من الأقراص المضبوطة لديك. فمثلًا، يمكنك استخدام التابع `put` في الواجهة الساكنة لتخزين صورة رمزية على القرص الافتراضي. وإذا استدعيت توابع الواجهة الساكنة `Storage` دون استدعاء التابع `disk` أولًا، فسيُمرَّر الاستدعاء تلقائيًا إلى القرص الافتراضي:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('avatars/1', $content);
```

وإذا كان تطبيقك يتعامل مع عدة أقراص، فيمكنك استخدام التابع `disk` في الواجهة الساكنة `Storage` للعمل مع الملفات على قرص معيّن:

```php
Storage::disk('s3')->put('avatars/1', $content);
```

<a name="on-demand-disks"></a>
### الأقراص عند الطلب

قد ترغب أحيانًا في إنشاء قرص أثناء التشغيل باستخدام إعدادات معيّنة دون أن تكون تلك الإعدادات موجودة فعليًا في ملف إعدادات `filesystems` لتطبيقك. ولتحقيق ذلك، يمكنك تمرير مصفوفة إعدادات إلى التابع `build` في الواجهة الساكنة `Storage`:

```php
use Illuminate\Support\Facades\Storage;

$disk = Storage::build([
    'driver' => 'local',
    'root' => '/path/to/root',
]);

$disk->put('image.jpg', $content);
```

<a name="retrieving-files"></a>
## جلب الملفات

يمكن استخدام التابع `get` لجلب محتويات ملف. ويُرجع التابع المحتويات الخام للملف على شكل سلسلة نصية. تذكّر أن جميع مسارات الملفات ينبغي تحديدها نسبةً إلى موقع «الجذر» (root) للقرص:

```php
$contents = Storage::get('file.jpg');
```

وإذا كان الملف الذي تجلبه يحتوي على JSON، فيمكنك استخدام التابع `json` لجلب الملف وفك ترميز محتوياته:

```php
$orders = Storage::json('orders.json');
```

ويمكن استخدام التابع `exists` لمعرفة ما إذا كان الملف موجودًا على القرص:

```php
if (Storage::disk('s3')->exists('file.jpg')) {
    // ...
}
```

ويمكن استخدام التابع `missing` لمعرفة ما إذا كان الملف غائبًا عن القرص:

```php
if (Storage::disk('s3')->missing('file.jpg')) {
    // ...
}
```

<a name="downloading-files"></a>
### تنزيل الملفات

يمكن استخدام التابع `download` لتوليد استجابة تُجبر متصفح المستخدم على تنزيل الملف في المسار المحدد. يقبل التابع `download` اسم ملف وسيطًا ثانيًا، وسيحدد هذا الاسم اسم الملف الذي يراه المستخدم الذي ينزّل الملف. وأخيرًا، يمكنك تمرير مصفوفة من ترويسات HTTP وسيطًا ثالثًا للتابع:

```php
return Storage::download('file.jpg');

return Storage::download('file.jpg', $name, $headers);
```

<a name="file-urls"></a>
### روابط URL للملفات

يمكنك استخدام التابع `url` للحصول على رابط URL لملف معيّن. وإذا كنت تستخدم المشغّل `local`، فسيضيف هذا عادةً `/storage` إلى بداية المسار المحدد ويُرجع رابط URL نسبيًا إلى الملف. وإذا كنت تستخدم المشغّل `s3`، فسيُرجَع رابط URL البعيد الكامل:

```php
use Illuminate\Support\Facades\Storage;

$url = Storage::url('file.jpg');
```

عند استخدام المشغّل `local`، ينبغي وضع جميع الملفات التي يجب أن تكون متاحة للعموم في المجلد `storage/app/public`. وعلاوة على ذلك، ينبغي أن [تنشئ رابطًا رمزيًا](#the-public-disk) في `public/storage` يشير إلى المجلد `storage/app/public`.

> [!WARNING]
> عند استخدام المشغّل `local`، لا تكون القيمة المُرجَعة من `url` مرمَّزة بترميز URL. ولهذا السبب ننصح بتخزين ملفاتك دائمًا بأسماء تنتج روابط URL صالحة.

<a name="url-host-customization"></a>
#### تخصيص مضيف رابط URL

إذا أردت تعديل المضيف في روابط URL المولَّدة باستخدام الواجهة الساكنة `Storage`، فيمكنك إضافة الخيار `url` إلى مصفوفة إعدادات القرص أو تغييره:

```php
'public' => [
    'driver' => 'local',
    'root' => storage_path('app/public'),
    'url' => env('APP_URL').'/storage',
    'visibility' => 'public',
    'throw' => false,
],
```

<a name="temporary-urls"></a>
### روابط URL المؤقتة

باستخدام التابع `temporaryUrl`، يمكنك إنشاء روابط URL مؤقتة للملفات المخزّنة باستخدام المشغّلين `local` و`s3`. يقبل هذا التابع مسارًا ونسخة من `DateTime` تحدد وقت انتهاء صلاحية الرابط:

```php
use Illuminate\Support\Facades\Storage;

$url = Storage::temporaryUrl(
    'file.jpg', now()->plus(minutes: 5)
);
```

<a name="enabling-local-temporary-urls"></a>
#### تفعيل روابط URL المؤقتة المحلية

إذا بدأت تطوير تطبيقك قبل إضافة دعم روابط URL المؤقتة إلى المشغّل `local`، فقد تحتاج إلى تفعيل روابط URL المؤقتة المحلية. ولفعل ذلك، أضف الخيار `serve` إلى مصفوفة إعدادات قرصك `local` في ملف الإعدادات `config/filesystems.php`:

```php
'local' => [
    'driver' => 'local',
    'root' => storage_path('app/private'),
    'serve' => true, // [tl! add]
    'throw' => false,
],
```

<a name="s3-request-parameters"></a>
#### معاملات طلب S3

إذا احتجت إلى تحديد [معاملات طلب S3](https://docs.aws.amazon.com/AmazonS3/latest/API/RESTObjectGET.html#RESTObjectGET-requests) إضافية، فيمكنك تمرير مصفوفة معاملات الطلب وسيطًا ثالثًا للتابع `temporaryUrl`:

```php
$url = Storage::temporaryUrl(
    'file.jpg',
    now()->plus(minutes: 5),
    [
        'ResponseContentType' => 'application/octet-stream',
        'ResponseContentDisposition' => 'attachment; filename=file2.jpg',
    ]
);
```

<a name="customizing-temporary-urls"></a>
#### تخصيص روابط URL المؤقتة

إذا احتجت إلى تخصيص كيفية إنشاء روابط URL المؤقتة لقرص تخزين معيّن، فيمكنك استخدام التابع `buildTemporaryUrlsUsing`. فمثلًا، قد يفيد ذلك إذا كان لديك متحكّم (controller) يتيح لك تنزيل ملفات مخزّنة عبر قرص لا يدعم روابط URL المؤقتة عادةً. وعادةً ينبغي استدعاء هذا التابع من التابع `boot` في مزوّد خدمة (service provider):

```php
<?php

namespace App\Providers;

use DateTime;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Storage::disk('local')->buildTemporaryUrlsUsing(
            function (string $path, DateTime $expiration, array $options) {
                return URL::temporarySignedRoute(
                    'files.download',
                    $expiration,
                    array_merge($options, ['path' => $path])
                );
            }
        );
    }
}
```

<a name="temporary-upload-urls"></a>
#### روابط URL المؤقتة للرفع

> [!WARNING]
> القدرة على توليد روابط URL مؤقتة للرفع مدعومة فقط في المشغّلين `s3` و`local`.

إذا احتجت إلى توليد رابط URL مؤقت يمكن استخدامه لرفع ملف مباشرةً من تطبيق جهة العميل، فيمكنك استخدام التابع `temporaryUploadUrl`. يقبل هذا التابع مسارًا ونسخة من `DateTime` تحدد وقت انتهاء صلاحية الرابط. ويُرجع التابع `temporaryUploadUrl` مصفوفة ترابطية يمكن تفكيكها إلى رابط URL للرفع والترويسات التي ينبغي تضمينها مع طلب الرفع:

```php
use Illuminate\Support\Facades\Storage;

['url' => $url, 'headers' => $headers] = Storage::temporaryUploadUrl(
    'file.jpg', now()->plus(minutes: 5)
);
```

يفيد هذا التابع بصورة أساسية في البيئات بلا خادم (serverless) التي تتطلب أن يرفع تطبيق جهة العميل الملفات مباشرةً إلى نظام تخزين سحابي مثل Amazon S3.

<a name="file-metadata"></a>
### البيانات الوصفية للملف

إضافةً إلى قراءة الملفات وكتابتها، يمكن لـLaravel أيضًا تزويدك بمعلومات عن الملفات نفسها. فمثلًا، يمكن استخدام التابع `size` للحصول على حجم الملف بالبايت:

```php
use Illuminate\Support\Facades\Storage;

$size = Storage::size('file.jpg');
```

ويُرجع التابع `lastModified` الطابع الزمني بنظام UNIX لآخر مرة عُدّل فيها الملف:

```php
$time = Storage::lastModified('file.jpg');
```

ويمكن الحصول على نوع MIME لملف معيّن عبر التابع `mimeType`:

```php
$mime = Storage::mimeType('file.jpg');
```

<a name="file-paths"></a>
#### مسارات الملفات

يمكنك استخدام التابع `path` للحصول على مسار ملف معيّن. وإذا كنت تستخدم المشغّل `local`، فسيُرجع التابع المسار المطلق للملف. وإذا كنت تستخدم المشغّل `s3`، فسيُرجع هذا التابع المسار النسبي للملف في حاوية S3 (bucket):

```php
use Illuminate\Support\Facades\Storage;

$path = Storage::path('file.jpg');
```

<a name="storing-files"></a>
## تخزين الملفات

يمكن استخدام التابع `put` لتخزين محتويات ملف على قرص. ويمكنك أيضًا تمرير `resource` من PHP إلى التابع `put`، وسيستخدم عندها دعم الدفق (stream) الأساسي في Flysystem. تذكّر أن جميع مسارات الملفات ينبغي تحديدها نسبةً إلى موقع «الجذر» المضبوط للقرص:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('file.jpg', $contents);

Storage::put('file.jpg', $resource);
```

<a name="failed-writes"></a>
#### فشل الكتابة

إذا تعذّر على التابع `put` (أو عمليات «الكتابة» الأخرى) كتابة الملف إلى القرص، فسيُرجَع `false`:

```php
if (! Storage::put('file.jpg', $contents)) {
    // The file could not be written to disk...
}
```

وإذا رغبت في ذلك، يمكنك تعريف الخيار `throw` داخل مصفوفة إعدادات قرص نظام الملفات لديك. وعندما يُعرَّف هذا الخيار بالقيمة `true`، سترمي توابع «الكتابة» مثل `put` نسخة من `League\Flysystem\UnableToWriteFile` عند فشل عمليات الكتابة:

```php
'public' => [
    'driver' => 'local',
    // ...
    'throw' => true,
],
```

وبدلًا من ذلك، يمكنك تعريف الخيار `report` داخل مصفوفة إعدادات قرص نظام الملفات لديك. وعندما يُعرَّف هذا الخيار بالقيمة `true`، سيسجّل Laravel الاستثناء الأساسي باستخدام معالج الاستثناءات في تطبيقك عند فشل عملية «كتابة»، دون رمي الاستثناء ودون التأثير في القيمة المُرجَعة من عملية الكتابة:

```php
'public' => [
    'driver' => 'local',
    // ...
    'report' => true,
],
```

وإذا لم يُعرَّف أيٌّ من الخيارين `throw` و`report`، فسيُرجع القرص `false` بصمت عند الفشل، ولن يُرمى الاستثناء الأساسي ولن يُسجَّل.

<a name="prepending-appending-to-files"></a>
### الإضافة في بداية الملفات ونهايتها

يتيح لك التابعان `prepend` و`append` الكتابة في بداية الملف أو نهايته:

```php
Storage::prepend('file.log', 'Prepended Text');

Storage::append('file.log', 'Appended Text');
```

<a name="copying-moving-files"></a>
### نسخ الملفات ونقلها

يمكن استخدام التابع `copy` لنسخ ملف موجود إلى موقع جديد على القرص، بينما يمكن استخدام التابع `move` لإعادة تسمية ملف موجود أو نقله إلى موقع جديد:

```php
Storage::copy('old/file.jpg', 'new/file.jpg');

Storage::move('old/file.jpg', 'new/file.jpg');
```

ويمكنك استخدام التابعين `copyToDisk` و`moveToDisk` لنسخ ملف أو نقله إلى قرص آخر. وسيُستخدم مسار الملف المصدر على القرص الوجهة ما لم تمرّر وسيطًا ثالثًا:

```php
Storage::disk('local')->copyToDisk('s3', 'reports/report.csv');

Storage::disk('local')->moveToDisk(
    's3', 'reports/report.csv', 'archive/report.csv'
);
```

وإذا احتجت إلى تحديد [الرؤية](#file-visibility) أو خيارات خاصة بالمشغّل، مثل ترويسة `CacheControl` في S3، للملف على القرص الوجهة، فيمكنك تمريرها وسيطًا رابعًا. ويمكنك تمرير سلسلة نصية لتحديد الرؤية فقط، أو مصفوفة من الخيارات:

```php
Storage::disk('local')->moveToDisk('s3', 'tmp/avatar.jpg', 'avatars/1.jpg', 'public');

Storage::disk('local')->copyToDisk('s3', 'tmp/report.pdf', 'reports/report.pdf', [
    'visibility' => 'private',
    'CacheControl' => 'max-age=31536000',
]);
```

<a name="automatic-streaming"></a>
### الدفق التلقائي

يقلّل دفق الملفات إلى موقع التخزين استهلاك الذاكرة بدرجة كبيرة. وإذا أردت أن يتولى Laravel تلقائيًا إدارة دفق ملف معيّن إلى موقع التخزين لديك، فيمكنك استخدام التابع `putFile` أو `putFileAs`. يقبل هذا التابع نسخة من `Illuminate\Http\File` أو `Illuminate\Http\UploadedFile`، وسيدفق الملف تلقائيًا إلى الموقع الذي تريده:

```php
use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;

// Automatically generate a unique ID for filename...
$path = Storage::putFile('photos', new File('/path/to/photo'));

// Manually specify a filename...
$path = Storage::putFileAs('photos', new File('/path/to/photo'), 'photo.jpg');
```

هناك بعض الأمور المهمة التي ينبغي ملاحظتها بشأن التابع `putFile`. لاحظ أننا حدّدنا اسم مجلد فقط وليس اسم ملف. افتراضيًا، سيولّد التابع `putFile` معرّفًا فريدًا ليكون اسم الملف. وسيُحدَّد امتداد الملف بفحص نوع MIME للملف. ويُرجع التابع `putFile` مسار الملف، حتى تتمكن من تخزين المسار، بما فيه اسم الملف المولَّد، في قاعدة بياناتك.

ويقبل التابعان `putFile` و`putFileAs` أيضًا وسيطًا لتحديد «رؤية» (visibility) الملف المخزّن. ويفيد ذلك خصوصًا إذا كنت تخزّن الملف على قرص سحابي مثل Amazon S3 وتريد أن يكون الملف متاحًا للعموم عبر روابط URL المولَّدة:

```php
Storage::putFile('photos', new File('/path/to/photo'), 'public');
```

<a name="file-uploads"></a>
### رفع الملفات

في تطبيقات الويب، من أكثر حالات استخدام تخزين الملفات شيوعًا تخزين الملفات التي يرفعها المستخدمون مثل الصور والمستندات. يجعل Laravel تخزين الملفات المرفوعة سهلًا للغاية باستخدام التابع `store` في نسخة الملف المرفوع. استدعِ التابع `store` ومرّر إليه المسار الذي تريد تخزين الملف المرفوع فيه:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UserAvatarController extends Controller
{
    /**
     * Update the avatar for the user.
     */
    public function update(Request $request): string
    {
        $path = $request->file('avatar')->store('avatars');

        return $path;
    }
}
```

هناك بعض الأمور المهمة التي ينبغي ملاحظتها بشأن هذا المثال. لاحظ أننا حدّدنا اسم مجلد فقط وليس اسم ملف. افتراضيًا، سيولّد التابع `store` معرّفًا فريدًا ليكون اسم الملف. وسيُحدَّد امتداد الملف بفحص نوع MIME للملف. ويُرجع التابع `store` مسار الملف، حتى تتمكن من تخزين المسار، بما فيه اسم الملف المولَّد، في قاعدة بياناتك.

ويمكنك أيضًا استدعاء التابع `putFile` في الواجهة الساكنة `Storage` لتنفيذ عملية تخزين الملف نفسها كما في المثال أعلاه:

```php
$path = Storage::putFile('avatars', $request->file('avatar'));
```

<a name="specifying-a-file-name"></a>
#### تحديد اسم الملف

إذا كنت لا تريد أن يُسند اسم ملف تلقائيًا إلى ملفك المخزّن، فيمكنك استخدام التابع `storeAs`، الذي يستقبل المسار واسم الملف والقرص (اختياري) وسائطَ له:

```php
$path = $request->file('avatar')->storeAs(
    'avatars', $request->user()->id
);
```

ويمكنك أيضًا استخدام التابع `putFileAs` في الواجهة الساكنة `Storage`، الذي سينفّذ عملية تخزين الملف نفسها كما في المثال أعلاه:

```php
$path = Storage::putFileAs(
    'avatars', $request->file('avatar'), $request->user()->id
);
```

> [!WARNING]
> لا تشتق أبدًا وسيط اسم الملف في `storeAs` أو `putFileAs` من مدخلات يقدّمها المستخدم. فقد يقدّم مهاجم اسمًا مثل `shell.php`، فيُنفَّذ الملف المخزّن بوصفه PHP إذا كان متاحًا عبر الويب. استخدم `hashName()` أو معرّفًا يولّده النظام لاسم الملف المخزّن، واحفظ الاسم الأصلي بشكل منفصل إذا احتجت إلى عرضه.

> [!WARNING]
> ستُزال المحارف غير القابلة للطباعة ومحارف Unicode غير الصالحة تلقائيًا من مسارات الملفات. لذلك قد ترغب في تنقية مسارات ملفاتك قبل تمريرها إلى توابع تخزين الملفات في Laravel. وتُوحَّد مسارات الملفات باستخدام التابع `League\Flysystem\WhitespacePathNormalizer::normalizePath`.

<a name="specifying-a-disk"></a>
#### تحديد قرص

افتراضيًا، سيستخدم التابع `store` في هذا الملف المرفوع قرصك الافتراضي. وإذا أردت تحديد قرص آخر، فمرّر اسم القرص وسيطًا ثانيًا إلى التابع `store`:

```php
$path = $request->file('avatar')->store(
    'avatars/'.$request->user()->id, 's3'
);
```

وإذا كنت تستخدم التابع `storeAs`، فيمكنك تمرير اسم القرص وسيطًا ثالثًا للتابع:

```php
$path = $request->file('avatar')->storeAs(
    'avatars',
    $request->user()->id,
    's3'
);
```

<a name="other-uploaded-file-information"></a>
#### معلومات أخرى عن الملف المرفوع

إذا أردت الحصول على الاسم الأصلي للملف المرفوع وامتداده، فيمكنك ذلك باستخدام التابعين `getClientOriginalName` و`getClientOriginalExtension`:

```php
$file = $request->file('avatar');

$name = $file->getClientOriginalName();
$extension = $file->getClientOriginalExtension();
```

ومع ذلك، ضع في اعتبارك أن التابعين `getClientOriginalName` و`getClientOriginalExtension` يُعدّان غير آمنين، إذ قد يعبث مستخدم خبيث باسم الملف وامتداده. ولهذا السبب ينبغي عادةً تفضيل التابعين `hashName` و`extension` للحصول على اسم الملف المرفوع وامتداده:

```php
$file = $request->file('avatar');

$name = $file->hashName(); // Generate a unique, random name...
$extension = $file->extension(); // Determine the file's extension based on the file's MIME type...
```

<a name="file-visibility"></a>
### رؤية الملفات

في تكامل Laravel مع Flysystem، «الرؤية» (visibility) هي طبقة تجريد لصلاحيات الملفات عبر منصات متعددة. ويمكن تعريف الملفات إما `public` أو `private`. وعندما يُعرَّف ملف بأنه `public`، فأنت تشير إلى أن الملف ينبغي أن يكون متاحًا للآخرين عمومًا. فمثلًا، عند استخدام مشغّل S3، يمكنك جلب روابط URL للملفات `public`.

يمكنك ضبط الرؤية عند كتابة الملف عبر التابع `put`:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('file.jpg', $contents, 'public');
```

وإذا كان الملف مخزّنًا بالفعل، فيمكن جلب رؤيته وضبطها عبر التابعين `getVisibility` و`setVisibility`:

```php
$visibility = Storage::getVisibility('file.jpg');

Storage::setVisibility('file.jpg', 'public');
```

وعند التعامل مع الملفات المرفوعة، يمكنك استخدام التابعين `storePublicly` و`storePubliclyAs` لتخزين الملف المرفوع برؤية `public`:

```php
$path = $request->file('avatar')->storePublicly('avatars', 's3');

$path = $request->file('avatar')->storePubliclyAs(
    'avatars',
    $request->user()->id,
    's3'
);
```

<a name="image-manipulation"></a>
### معالجة الصور

إذا احتجت إلى تغيير حجم صورة مرفوعة أو قصّها أو تحويلها قبل تخزينها، فيمكنك استخدام [ميزات معالجة الصور](/docs/{{version}}/images) في Laravel:

```php
$path = $request->image('avatar')
    ->cover(400, 400)
    ->toWebp()
    ->storePublicly('avatars', 'public');
```

ويمكنك أيضًا إنشاء نسخة صورة من ملف مخزّن بالفعل على أحد أقراص نظام الملفات لديك:

```php
$image = Storage::disk('public')->image('avatars/photo.jpg');
```

<a name="local-files-and-visibility"></a>
#### الملفات المحلية والرؤية

عند استخدام المشغّل `local`، تُترجَم [الرؤية](#file-visibility) `public` إلى الصلاحيات `0755` للمجلدات والصلاحيات `0644` للملفات. ويمكنك تعديل مطابقات الصلاحيات في ملف إعدادات `filesystems` لتطبيقك:

```php
'local' => [
    'driver' => 'local',
    'root' => storage_path('app'),
    'permissions' => [
        'file' => [
            'public' => 0644,
            'private' => 0600,
        ],
        'dir' => [
            'public' => 0755,
            'private' => 0700,
        ],
    ],
    'throw' => false,
],
```

<a name="deleting-files"></a>
## حذف الملفات

يقبل التابع `delete` اسم ملف واحد أو مصفوفة من الملفات المراد حذفها:

```php
use Illuminate\Support\Facades\Storage;

Storage::delete('file.jpg');

Storage::delete(['file.jpg', 'file2.jpg']);
```

وإذا لزم الأمر، يمكنك تحديد القرص الذي ينبغي حذف الملف منه:

```php
use Illuminate\Support\Facades\Storage;

Storage::disk('s3')->delete('path/file.jpg');
```

<a name="directories"></a>
## المجلدات

<a name="get-all-files-within-a-directory"></a>
#### جلب جميع الملفات داخل مجلد

يُرجع التابع `files` مصفوفة بجميع الملفات داخل مجلد معيّن. وإذا أردت جلب قائمة بجميع الملفات داخل مجلد معيّن، بما فيها ملفات المجلدات الفرعية، فيمكنك استخدام التابع `allFiles`:

```php
use Illuminate\Support\Facades\Storage;

$files = Storage::files($directory);

$files = Storage::allFiles($directory);
```

<a name="get-all-directories-within-a-directory"></a>
#### جلب جميع المجلدات داخل مجلد

يُرجع التابع `directories` مصفوفة بجميع المجلدات داخل مجلد معيّن. وإذا أردت جلب قائمة بجميع المجلدات داخل مجلد معيّن بما فيها المجلدات الفرعية، فيمكنك استخدام التابع `allDirectories`:

```php
$directories = Storage::directories($directory);

$directories = Storage::allDirectories($directory);
```

<a name="create-a-directory"></a>
#### إنشاء مجلد

سينشئ التابع `makeDirectory` المجلد المحدد، بما في ذلك أي مجلدات فرعية لازمة:

```php
Storage::makeDirectory($directory);
```

<a name="delete-a-directory"></a>
#### حذف مجلد

وأخيرًا، يمكن استخدام التابع `deleteDirectory` لإزالة مجلد وجميع ملفاته:

```php
Storage::deleteDirectory($directory);
```

<a name="testing"></a>
## الاختبار

يتيح لك التابع `fake` في الواجهة الساكنة `Storage` توليد قرص وهمي (fake) بسهولة، وهو مع أدوات توليد الملفات في الصنف `Illuminate\Http\UploadedFile` يبسّط اختبار رفع الملفات بدرجة كبيرة. فمثلًا:

```php tab=Pest
<?php

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('albums can be uploaded', function () {
    Storage::fake('photos');

    $response = $this->json('POST', '/photos', [
        UploadedFile::fake()->image('photo1.jpg'),
        UploadedFile::fake()->image('photo2.jpg')
    ]);

    // Assert one or more files were stored...
    Storage::disk('photos')->assertExists('photo1.jpg');
    Storage::disk('photos')->assertExists(['photo1.jpg', 'photo2.jpg']);

    // Assert one or more files were not stored...
    Storage::disk('photos')->assertMissing('missing.jpg');
    Storage::disk('photos')->assertMissing(['missing.jpg', 'non-existing.jpg']);

    // Assert that the number of files in a given directory matches the expected count...
    Storage::disk('photos')->assertCount('/wallpapers', 2);

    // Assert that a given directory is empty...
    Storage::disk('photos')->assertDirectoryEmpty('/wallpapers');

    // Assert that the disk contains no files...
    Storage::disk('photos')->assertEmpty();
});
```

```php tab=PHPUnit
<?php

namespace Tests\Feature;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_albums_can_be_uploaded(): void
    {
        Storage::fake('photos');

        $response = $this->json('POST', '/photos', [
            UploadedFile::fake()->image('photo1.jpg'),
            UploadedFile::fake()->image('photo2.jpg')
        ]);

        // Assert one or more files were stored...
        Storage::disk('photos')->assertExists('photo1.jpg');
        Storage::disk('photos')->assertExists(['photo1.jpg', 'photo2.jpg']);

        // Assert one or more files were not stored...
        Storage::disk('photos')->assertMissing('missing.jpg');
        Storage::disk('photos')->assertMissing(['missing.jpg', 'non-existing.jpg']);

        // Assert that the number of files in a given directory matches the expected count...
        Storage::disk('photos')->assertCount('/wallpapers', 2);

        // Assert that a given directory is empty...
        Storage::disk('photos')->assertDirectoryEmpty('/wallpapers');

        // Assert that the disk contains no files...
        Storage::disk('photos')->assertEmpty();
    }
}
```

افتراضيًا، سيحذف التابع `fake` جميع الملفات في مجلده المؤقت. وإذا أردت الاحتفاظ بهذه الملفات، فيمكنك استخدام التابع «persistentFake» بدلًا منه. ولمزيد من المعلومات حول اختبار رفع الملفات، يمكنك الرجوع إلى [المعلومات المتعلقة برفع الملفات في توثيق اختبارات HTTP](/docs/{{version}}/http-tests#testing-file-uploads).

> [!WARNING]
> يتطلب التابع `image` [امتداد GD](https://www.php.net/manual/en/book.image.php).

<a name="custom-filesystems"></a>
## أنظمة الملفات المخصصة

يوفّر تكامل Laravel مع Flysystem دعمًا لعدة «مشغّلات» دون إعداد مسبق؛ غير أن Flysystem لا يقتصر عليها، إذ لديه محوّلات (adapters) لكثير من أنظمة التخزين الأخرى. ويمكنك إنشاء مشغّل مخصص إذا أردت استخدام أحد هذه المحوّلات الإضافية في تطبيق Laravel الخاص بك.

لتعريف نظام ملفات مخصص ستحتاج إلى محوّل Flysystem. لنضف محوّل Dropbox الذي يصونه المجتمع إلى مشروعنا:

```shell
composer require spatie/flysystem-dropbox
```

بعد ذلك، يمكنك تسجيل المشغّل داخل التابع `boot` في أحد [مزوّدي الخدمات](/docs/{{version}}/providers) في تطبيقك. ولتحقيق ذلك، ينبغي أن تستخدم التابع `extend` في الواجهة الساكنة `Storage`:

```php
<?php

namespace App\Providers;

use Illuminate\Contracts\Foundation\Application;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ServiceProvider;
use League\Flysystem\Filesystem;
use Spatie\Dropbox\Client as DropboxClient;
use Spatie\FlysystemDropbox\DropboxAdapter;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Storage::extend('dropbox', function (Application $app, array $config) {
            $adapter = new DropboxAdapter(new DropboxClient(
                $config['authorization_token']
            ));

            return new FilesystemAdapter(
                new Filesystem($adapter, $config),
                $adapter,
                $config
            );
        });
    }
}
```

الوسيط الأول للتابع `extend` هو اسم المشغّل، والثاني دالة مغلقة (closure) تستقبل المتغيرين `$app` و`$config`. ويجب أن تُرجع الدالة المغلقة نسخة من `Illuminate\Filesystem\FilesystemAdapter`. ويحتوي المتغير `$config` على القيم المعرّفة في `config/filesystems.php` للقرص المحدد.

بعد إنشاء مزوّد الخدمة الخاص بهذا التوسيع وتسجيله، يمكنك استخدام المشغّل `dropbox` في ملف الإعدادات `config/filesystems.php`.
