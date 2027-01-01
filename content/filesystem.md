# تخزين الملفات

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [الـ driver المحلي](#the-local-driver)
    - [الـ disk العام](#the-public-disk)
    - [المتطلبات المسبقة للـ drivers](#driver-prerequisites)
    - [أنظمة الملفات المحصورة وأنظمة القراءة فقط والقراءة التمريرية](#scoped-and-read-only-filesystems)
    - [أنظمة الملفات المتوافقة مع Amazon S3](#amazon-s3-compatible-filesystems)
- [الحصول على نسخ الـ disks](#obtaining-disk-instances)
    - [الـ disks عند الطلب](#on-demand-disks)
- [جلب الملفات](#retrieving-files)
    - [تنزيل الملفات](#downloading-files)
    - [روابط URL للملفات](#file-urls)
    - [روابط URL المؤقتة](#temporary-urls)
    - [الـ metadata الخاص بالملف](#file-metadata)
- [تخزين الملفات](#storing-files)
    - [الإضافة في بداية الملفات ونهايتها](#prepending-appending-to-files)
    - [نسخ الملفات ونقلها](#copying-moving-files)
    - [الـ streaming التلقائي](#automatic-streaming)
    - [رفع الملفات](#file-uploads)
    - [رؤية الملفات](#file-visibility)
    - [معالجة الصور](#image-manipulation)
- [حذف الملفات](#deleting-files)
- [المجلدات](#directories)
- [الاختبار](#testing)
- [أنظمة الملفات المخصصة](#custom-filesystems)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel طبقة تجريد قوية لنظام الملفات بفضل الـ PHP package الرائع [Flysystem](https://github.com/thephpleague/flysystem) من Frank de Jonge. يوفّر تكامل Laravel مع Flysystem drivers بسيطة للتعامل مع أنظمة الملفات المحلية وSFTP وAmazon S3. والأفضل من ذلك أن التبديل بين خيارات التخزين هذه بين جهاز التطوير المحلي وخادم (server) الإنتاج بسيط للغاية، لأن الـ API يبقى نفسه لكل نظام.

<a name="configuration"></a>
## الإعدادات

يقع ملف إعدادات نظام الملفات في Laravel في `config/filesystems.php`. ويمكنك في هذا الملف ضبط جميع الـ disks في نظام الملفات لديك. يمثّل كل disk driver تخزين معيّنًا وموقع تخزين معيّنًا. ويتضمن ملف الإعدادات أمثلة على إعدادات كل driver مدعوم، فيمكنك تعديلها لتعكس تفضيلات التخزين وبيانات الاعتماد الخاصة بك.

يتعامل الـ driver `local` مع الملفات المخزّنة محليًا على الخادم (server) الذي يشغّل تطبيق Laravel، بينما يُستخدم الـ storage driver `sftp` لبروتوكول FTP المعتمد على مفاتيح SSH. ويُستخدم الـ driver `s3` للكتابة إلى خدمة التخزين السحابي Amazon S3.

> [!NOTE]
> يمكنك ضبط ما تشاء من الـ disks، بل يمكن أن تكون لديك عدة disks تستخدم الـ driver نفسه.

<a name="the-local-driver"></a>
### الـ driver المحلي

عند استخدام الـ driver `local`، تُنفَّذ جميع عمليات الملفات نسبةً إلى المجلد `root` المعرّف في ملف إعدادات `filesystems`. افتراضيًا، تُضبط هذه القيمة على المجلد `storage/app/private`. لذلك سيكتب الاستدعاء التالي إلى `storage/app/private/example.txt`:

```php
use Illuminate\Support\Facades\Storage;

Storage::disk('local')->put('example.txt', 'Contents');
```

<a name="the-public-disk"></a>
### الـ disk العام

الـ disk `public` المضمَّن في ملف إعدادات `filesystems` لتطبيقك مخصص للملفات التي ستكون متاحة للعموم. افتراضيًا، يستخدم الـ disk `public` الـ driver `local` ويخزّن ملفاته في `storage/app/public`.

وإذا كان الـ disk `public` يستخدم الـ driver `local` وأردت جعل هذه الملفات متاحة من الويب، فينبغي أن تنشئ رابطًا رمزيًا من المجلد المصدر `storage/app/public` إلى المجلد الهدف `public/storage`:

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
### المتطلبات المسبقة للـ drivers

<a name="s3-driver-configuration"></a>
#### إعدادات الـ driver S3

قبل استخدام الـ driver S3، ستحتاج إلى تثبيت الـ package Flysystem S3 عبر الـ package manager Composer:

```shell
composer require league/flysystem-aws-s3-v3 "^3.0" --with-all-dependencies
```

توجد مصفوفة (array) إعدادات الـ disk S3 في ملف الإعدادات `config/filesystems.php`. وعادةً ينبغي أن تضبط معلومات S3 وبيانات الاعتماد باستخدام متغيرات البيئة (environment variable) التالية التي يشير إليها ملف الإعدادات `config/filesystems.php`:

```ini
AWS_ACCESS_KEY_ID=<your-key-id>
AWS_SECRET_ACCESS_KEY=<your-secret-access-key>
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=<your-bucket-name>
AWS_USE_PATH_STYLE_ENDPOINT=false
```

ولراحتك، تطابق متغيرات البيئة هذه اصطلاح التسمية المستخدم في AWS CLI.

<a name="ftp-driver-configuration"></a>
#### إعدادات الـ driver FTP

قبل استخدام الـ driver FTP، ستحتاج إلى تثبيت الـ package Flysystem FTP عبر الـ package manager Composer:

```shell
composer require league/flysystem-ftp "^3.0"
```

يعمل تكامل Laravel مع Flysystem بشكل ممتاز مع FTP؛ إلا أن ملف الإعدادات الافتراضي `config/filesystems.php` في إطار العمل (framework) لا يتضمن نموذجًا لهذه الإعدادات. وإذا احتجت إلى ضبط نظام ملفات FTP، فيمكنك استخدام مثال الإعدادات أدناه:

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
#### إعدادات الـ driver SFTP

قبل استخدام الـ driver SFTP، ستحتاج إلى تثبيت الـ package Flysystem SFTP عبر الـ package manager Composer:

```shell
composer require league/flysystem-sftp-v3 "^3.0"
```

يعمل تكامل Laravel مع Flysystem بشكل ممتاز مع SFTP؛ إلا أن ملف الإعدادات الافتراضي `config/filesystems.php` في إطار العمل (framework) لا يتضمن نموذجًا لهذه الإعدادات. وإذا احتجت إلى ضبط نظام ملفات SFTP، فيمكنك استخدام مثال الإعدادات أدناه:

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

تتيح لك الـ disks المحصورة (scoped) تعريف نظام ملفات تُسبق فيه جميع المسارات تلقائيًا ببادئة مسار معيّنة. وقبل إنشاء disk لنظام ملفات محصور، ستحتاج إلى تثبيت package إضافي من Flysystem عبر الـ package manager Composer:

```shell
composer require league/flysystem-path-prefixing "^3.0"
```

يمكنك إنشاء نسخة (instance) محصورة بمسار من أي disk نظام ملفات موجود، وذلك بتعريف disk يستخدم الـ driver `scoped`. فمثلًا، يمكنك إنشاء disk يحصر الـ disk `s3` الحالي في بادئة مسار محددة، وعندها ستستخدم كل عملية ملفات عبر الـ disk المحصور البادئة المحددة:

```php
's3-videos' => [
    'driver' => 'scoped',
    'disk' => 's3',
    'prefix' => 'path/to/videos',
],
```

تتيح لك الـ disks «القراءة فقط» (read-only) إنشاء disks لنظام الملفات لا تسمح بعمليات الكتابة. وقبل استخدام خيار الإعدادات `read-only`، ستحتاج إلى تثبيت package إضافي من Flysystem عبر الـ package manager Composer:

```shell
composer require league/flysystem-read-only "^3.0"
```

بعد ذلك، يمكنك تضمين خيار الإعدادات `read-only` في مصفوفة (array) إعدادات disk واحد أو أكثر من الـ disks لديك:

```php
's3-videos' => [
    'driver' => 's3',
    // ...
    'read-only' => true,
],
```

تتيح لك الـ disks القراءة التمريرية (read-through) نقل الملفات بين الـ disks دون توقف. وعند قراءة ملف، يتحقق Laravel من الـ disk الأساسي أولًا. وإذا كان الملف موجودًا على الـ disk الاحتياطي فقط، فإن Laravel يقرأ الملف من الـ disk الاحتياطي وينسخه إلى الـ disk الأساسي للطلبات (request) المستقبلية:

```php
'assets' => [
    'driver' => 'read-through',
    'primary' => 's3',
    'fallback' => 'legacy-s3',
],
```

تستهدف عمليات الكتابة وقوائم المجلدات الـ disk الأساسي. أما عمليات التحقق من وجود الملف وبياناته الوصفية فتستخدم أيًّا من الـ disks دون نسخ الملفات إلى الـ disk الأساسي. وإذا فشل نسخ ملف احتياطي إلى الـ disk الأساسي، فإن عملية القراءة تنجح مع ذلك افتراضيًا. ولرمي استثناء (exception) بدلًا من ذلك، اضبط خيار الإعدادات `throw_on_promotion_failure` على `true`.

<a name="amazon-s3-compatible-filesystems"></a>
### أنظمة الملفات المتوافقة مع Amazon S3

افتراضيًا، يحتوي ملف إعدادات `filesystems` في تطبيقك على إعدادات الـ disk `s3`. وإضافةً إلى استخدام هذا الـ disk للتعامل مع [Amazon S3](https://aws.amazon.com/s3/)، يمكنك استخدامه للتعامل مع أي خدمة تخزين ملفات متوافقة مع S3 مثل [RustFS](https://github.com/rustfs/rustfs) أو [DigitalOcean Spaces](https://www.digitalocean.com/products/spaces/) أو [Vultr Object Storage](https://www.vultr.com/products/object-storage/) أو [Cloudflare R2](https://www.cloudflare.com/developer-platform/products/r2/) أو [Hetzner Cloud Storage](https://www.hetzner.com/storage/object-storage/).

وعادةً، بعد تحديث بيانات اعتماد الـ disk لتطابق بيانات اعتماد الخدمة التي تنوي استخدامها، لن تحتاج إلا إلى تحديث قيمة خيار الإعدادات `endpoint`. وتُعرَّف قيمة هذا الخيار عادةً عبر متغير البيئة `AWS_ENDPOINT`:

```php
'endpoint' => env('AWS_ENDPOINT', 'https://rustfs:9000'),
```

<a name="obtaining-disk-instances"></a>
## الحصول على نسخ الـ disks

يمكن استخدام الـ facade `Storage` للتعامل مع أي من الـ disks المضبوطة لديك. فمثلًا، يمكنك استخدام الدالة `put` في الـ facade لتخزين صورة رمزية على الـ disk الافتراضي. وإذا استدعيت أي دالة في الـ facade `Storage` دون استدعاء الدالة `disk` أولًا، فسيُمرَّر الاستدعاء تلقائيًا إلى الـ disk الافتراضي:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('avatars/1', $content);
```

وإذا كان تطبيقك يتعامل مع عدة disks، فيمكنك استخدام الدالة `disk` في الـ facade `Storage` للعمل مع الملفات على disk معيّن:

```php
Storage::disk('s3')->put('avatars/1', $content);
```

<a name="on-demand-disks"></a>
### الـ disks عند الطلب

قد ترغب أحيانًا في إنشاء disk في وقت التشغيل (runtime) باستخدام إعدادات معيّنة دون أن تكون تلك الإعدادات موجودة فعليًا في ملف إعدادات `filesystems` لتطبيقك. ولتحقيق ذلك، يمكنك تمرير مصفوفة (array) إعدادات إلى الدالة `build` في الـ facade `Storage`:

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

يمكن استخدام الدالة `get` لجلب محتويات ملف. وتُرجع الدالة المحتويات الخام للملف على شكل سلسلة نصية (string). تذكّر أن جميع مسارات الملفات ينبغي تحديدها نسبةً إلى موقع «الجذر» (root) للـ disk:

```php
$contents = Storage::get('file.jpg');
```

وإذا كان الملف الذي تجلبه يحتوي على JSON، فيمكنك استخدام الدالة `json` لجلب الملف وفك ترميز محتوياته:

```php
$orders = Storage::json('orders.json');
```

ويمكن استخدام الدالة `exists` لمعرفة ما إذا كان الملف موجودًا على الـ disk:

```php
if (Storage::disk('s3')->exists('file.jpg')) {
    // ...
}
```

ويمكن استخدام الدالة `missing` لمعرفة ما إذا كان الملف غائبًا عن الـ disk:

```php
if (Storage::disk('s3')->missing('file.jpg')) {
    // ...
}
```

<a name="downloading-files"></a>
### تنزيل الملفات

يمكن استخدام الدالة `download` لتوليد استجابة (response) تُجبر متصفح المستخدم على تنزيل الملف في المسار المحدد. تقبل الدالة `download` اسم ملف وسيطًا (argument) ثانيًا، وسيحدد هذا الاسم اسم الملف الذي يراه المستخدم الذي ينزّل الملف. وأخيرًا، يمكنك تمرير مصفوفة (array) من الـ HTTP headers وسيطًا ثالثًا للدالة:

```php
return Storage::download('file.jpg');

return Storage::download('file.jpg', $name, $headers);
```

<a name="file-urls"></a>
### روابط URL للملفات

يمكنك استخدام الدالة `url` للحصول على رابط URL لملف معيّن. وإذا كنت تستخدم الـ driver `local`، فسيضيف هذا عادةً `/storage` إلى بداية المسار المحدد ويُرجع رابط URL نسبيًا إلى الملف. وإذا كنت تستخدم الـ driver `s3`، فسيُرجَع رابط URL البعيد الكامل:

```php
use Illuminate\Support\Facades\Storage;

$url = Storage::url('file.jpg');
```

عند استخدام الـ driver `local`، ينبغي وضع جميع الملفات التي يجب أن تكون متاحة للعموم في المجلد `storage/app/public`. وعلاوة على ذلك، ينبغي أن [تنشئ رابطًا رمزيًا](#the-public-disk) في `public/storage` يشير إلى المجلد `storage/app/public`.

> [!WARNING]
> عند استخدام الـ driver `local`، لا تكون القيمة المُرجَعة من `url` مرمَّزة بترميز URL. ولهذا السبب ننصح بتخزين ملفاتك دائمًا بأسماء تنتج روابط URL صالحة.

<a name="url-host-customization"></a>
#### تخصيص مضيف رابط URL

إذا أردت تعديل المضيف في روابط URL المولَّدة باستخدام الـ facade `Storage`، فيمكنك إضافة الخيار `url` إلى مصفوفة (array) إعدادات الـ disk أو تغييره:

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

باستخدام الدالة `temporaryUrl`، يمكنك إنشاء روابط URL مؤقتة للملفات المخزّنة باستخدام الـ drivers `local` و`s3`. تقبل هذه الدالة مسارًا ونسخة (instance) من `DateTime` تحدد وقت انتهاء صلاحية الرابط:

```php
use Illuminate\Support\Facades\Storage;

$url = Storage::temporaryUrl(
    'file.jpg', now()->plus(minutes: 5)
);
```

<a name="enabling-local-temporary-urls"></a>
#### تفعيل روابط URL المؤقتة المحلية

إذا بدأت تطوير تطبيقك قبل إضافة دعم روابط URL المؤقتة إلى الـ driver `local`، فقد تحتاج إلى تفعيل روابط URL المؤقتة المحلية. ولفعل ذلك، أضف الخيار `serve` إلى مصفوفة (array) إعدادات الـ disk `local` في ملف الإعدادات `config/filesystems.php`:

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

إذا احتجت إلى تحديد [معاملات (parameter) طلب (request) S3](https://docs.aws.amazon.com/AmazonS3/latest/API/RESTObjectGET.html#RESTObjectGET-requests) إضافية، فيمكنك تمرير مصفوفة (array) معاملات الطلب وسيطًا (argument) ثالثًا للدالة `temporaryUrl`:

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

إذا احتجت إلى تخصيص كيفية إنشاء روابط URL المؤقتة لـ disk تخزين معيّن، فيمكنك استخدام الدالة `buildTemporaryUrlsUsing`. فمثلًا، قد يفيد ذلك إذا كان لديك controller يتيح لك تنزيل ملفات مخزّنة عبر disk لا يدعم روابط URL المؤقتة عادةً. وعادةً ينبغي استدعاء هذه الدالة من الدالة `boot` في service provider:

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
> القدرة على توليد روابط URL مؤقتة للرفع مدعومة فقط في الـ drivers `s3` و`local`.

إذا احتجت إلى توليد رابط URL مؤقت يمكن استخدامه لرفع ملف مباشرةً من تطبيق جهة العميل (client)، فيمكنك استخدام الدالة `temporaryUploadUrl`. تقبل هذه الدالة مسارًا ونسخة (instance) من `DateTime` تحدد وقت انتهاء صلاحية الرابط. وتُرجع الدالة `temporaryUploadUrl` مصفوفة ترابطية (associative array) يمكن تفكيكها إلى رابط URL للرفع والـ headers التي ينبغي تضمينها مع طلب (request) الرفع:

```php
use Illuminate\Support\Facades\Storage;

['url' => $url, 'headers' => $headers] = Storage::temporaryUploadUrl(
    'file.jpg', now()->plus(minutes: 5)
);
```

تفيد هذه الدالة بصورة أساسية في بيئات الـ serverless التي تتطلب أن يرفع تطبيق جهة العميل الملفات مباشرةً إلى نظام تخزين سحابي مثل Amazon S3.

<a name="file-metadata"></a>
### الـ metadata الخاص بالملف

إضافةً إلى قراءة الملفات وكتابتها، يمكن لـ Laravel أيضًا تزويدك بمعلومات عن الملفات نفسها. فمثلًا، يمكن استخدام الدالة `size` للحصول على حجم الملف بالبايت:

```php
use Illuminate\Support\Facades\Storage;

$size = Storage::size('file.jpg');
```

وتُرجع الدالة `lastModified` الطابع الزمني بنظام UNIX لآخر مرة عُدّل فيها الملف:

```php
$time = Storage::lastModified('file.jpg');
```

ويمكن الحصول على نوع MIME لملف معيّن عبر الدالة `mimeType`:

```php
$mime = Storage::mimeType('file.jpg');
```

<a name="file-paths"></a>
#### مسارات الملفات

يمكنك استخدام الدالة `path` للحصول على مسار ملف معيّن. وإذا كنت تستخدم الـ driver `local`، فستُرجع الدالة المسار المطلق للملف. وإذا كنت تستخدم الـ driver `s3`، فستُرجع هذه الدالة المسار النسبي للملف في حاوية S3 (bucket):

```php
use Illuminate\Support\Facades\Storage;

$path = Storage::path('file.jpg');
```

<a name="storing-files"></a>
## تخزين الملفات

يمكن استخدام الدالة `put` لتخزين محتويات ملف على disk. ويمكنك أيضًا تمرير `resource` من PHP إلى الدالة `put`، وسيستخدم عندها دعم الـ stream الأساسي في Flysystem. تذكّر أن جميع مسارات الملفات ينبغي تحديدها نسبةً إلى موقع «الجذر» المضبوط للـ disk:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('file.jpg', $contents);

Storage::put('file.jpg', $resource);
```

<a name="failed-writes"></a>
#### فشل الكتابة

إذا تعذّر على الدالة `put` (أو عمليات «الكتابة» الأخرى) كتابة الملف إلى الـ disk، فسيُرجَع `false`:

```php
if (! Storage::put('file.jpg', $contents)) {
    // The file could not be written to disk...
}
```

وإذا رغبت في ذلك، يمكنك تعريف الخيار `throw` داخل مصفوفة (array) إعدادات disk نظام الملفات لديك. وعندما يُعرَّف هذا الخيار بالقيمة `true`، سترمي دوال «الكتابة» مثل `put` نسخة (instance) من `League\Flysystem\UnableToWriteFile` عند فشل عمليات الكتابة:

```php
'public' => [
    'driver' => 'local',
    // ...
    'throw' => true,
],
```

وبدلًا من ذلك، يمكنك تعريف الخيار `report` داخل مصفوفة إعدادات disk نظام الملفات لديك. وعندما يُعرَّف هذا الخيار بالقيمة `true`، سيسجّل Laravel الاستثناء (exception) الأساسي باستخدام معالج الاستثناءات في تطبيقك عند فشل عملية «كتابة»، دون رمي الاستثناء ودون التأثير في القيمة المُرجَعة من عملية الكتابة:

```php
'public' => [
    'driver' => 'local',
    // ...
    'report' => true,
],
```

وإذا لم يُعرَّف أيٌّ من الخيارين `throw` و`report`، فسيُرجع الـ disk `false` بصمت عند الفشل، ولن يُرمى الاستثناء الأساسي ولن يُسجَّل.

<a name="prepending-appending-to-files"></a>
### الإضافة في بداية الملفات ونهايتها

تتيح لك الدالتان `prepend` و`append` الكتابة في بداية الملف أو نهايته:

```php
Storage::prepend('file.log', 'Prepended Text');

Storage::append('file.log', 'Appended Text');
```

<a name="copying-moving-files"></a>
### نسخ الملفات ونقلها

يمكن استخدام الدالة `copy` لنسخ ملف موجود إلى موقع جديد على الـ disk، بينما يمكن استخدام الدالة `move` لإعادة تسمية ملف موجود أو نقله إلى موقع جديد:

```php
Storage::copy('old/file.jpg', 'new/file.jpg');

Storage::move('old/file.jpg', 'new/file.jpg');
```

ويمكنك استخدام الدالتين `copyToDisk` و`moveToDisk` لنسخ ملف أو نقله إلى disk آخر. وسيُستخدم مسار الملف المصدر على الـ disk الوجهة ما لم تمرّر وسيطًا (argument) ثالثًا:

```php
Storage::disk('local')->copyToDisk('s3', 'reports/report.csv');

Storage::disk('local')->moveToDisk(
    's3', 'reports/report.csv', 'archive/report.csv'
);
```

وإذا احتجت إلى تحديد [الرؤية](#file-visibility) أو خيارات خاصة بالـ driver، مثل الـ header `CacheControl` في S3، للملف على الـ disk الوجهة، فيمكنك تمريرها وسيطًا رابعًا. ويمكنك تمرير سلسلة نصية (string) لتحديد الرؤية فقط، أو مصفوفة (array) من الخيارات:

```php
Storage::disk('local')->moveToDisk('s3', 'tmp/avatar.jpg', 'avatars/1.jpg', 'public');

Storage::disk('local')->copyToDisk('s3', 'tmp/report.pdf', 'reports/report.pdf', [
    'visibility' => 'private',
    'CacheControl' => 'max-age=31536000',
]);
```

<a name="automatic-streaming"></a>
### الـ streaming التلقائي

يقلّل الـ streaming للملفات إلى موقع التخزين استهلاك الذاكرة بدرجة كبيرة. وإذا أردت أن يتولى Laravel تلقائيًا إدارة الـ streaming لملف معيّن إلى موقع التخزين لديك، فيمكنك استخدام الدالة `putFile` أو `putFileAs`. تقبل هذه الدالة نسخة (instance) من `Illuminate\Http\File` أو `Illuminate\Http\UploadedFile`، وسيعمل streaming للملف تلقائيًا إلى الموقع الذي تريده:

```php
use Illuminate\Http\File;
use Illuminate\Support\Facades\Storage;

// Automatically generate a unique ID for filename...
$path = Storage::putFile('photos', new File('/path/to/photo'));

// Manually specify a filename...
$path = Storage::putFileAs('photos', new File('/path/to/photo'), 'photo.jpg');
```

هناك بعض الأمور المهمة التي ينبغي ملاحظتها بشأن الدالة `putFile`. لاحظ أننا حدّدنا اسم مجلد فقط وليس اسم ملف. افتراضيًا، ستولّد الدالة `putFile` معرّفًا فريدًا ليكون اسم الملف. وسيُحدَّد امتداد الملف بفحص نوع MIME للملف. وتُرجع الدالة `putFile` مسار الملف، حتى تتمكن من تخزين المسار، بما فيه اسم الملف المولَّد، في قاعدة بياناتك.

وتقبل الدالتان `putFile` و`putFileAs` أيضًا وسيطًا (argument) لتحديد «رؤية» (visibility) الملف المخزّن. ويفيد ذلك خصوصًا إذا كنت تخزّن الملف على disk سحابي مثل Amazon S3 وتريد أن يكون الملف متاحًا للعموم عبر روابط URL المولَّدة:

```php
Storage::putFile('photos', new File('/path/to/photo'), 'public');
```

<a name="file-uploads"></a>
### رفع الملفات

في تطبيقات الويب، من أكثر حالات استخدام تخزين الملفات شيوعًا تخزين الملفات التي يرفعها المستخدمون مثل الصور والمستندات. يجعل Laravel تخزين الملفات المرفوعة سهلًا للغاية باستخدام الدالة `store` في نسخة (instance) الملف المرفوع. استدعِ الدالة `store` ومرّر إليها المسار الذي تريد تخزين الملف المرفوع فيه:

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

هناك بعض الأمور المهمة التي ينبغي ملاحظتها بشأن هذا المثال. لاحظ أننا حدّدنا اسم مجلد فقط وليس اسم ملف. افتراضيًا، ستولّد الدالة `store` معرّفًا فريدًا ليكون اسم الملف. وسيُحدَّد امتداد الملف بفحص نوع MIME للملف. وتُرجع الدالة `store` مسار الملف، حتى تتمكن من تخزين المسار، بما فيه اسم الملف المولَّد، في قاعدة بياناتك.

ويمكنك أيضًا استدعاء الدالة `putFile` في الـ facade `Storage` لتنفيذ عملية تخزين الملف نفسها كما في المثال أعلاه:

```php
$path = Storage::putFile('avatars', $request->file('avatar'));
```

<a name="specifying-a-file-name"></a>
#### تحديد اسم الملف

إذا كنت لا تريد أن يُسند اسم ملف تلقائيًا إلى ملفك المخزّن، فيمكنك استخدام الدالة `storeAs`، التي تستقبل المسار واسم الملف والـ disk (اختياري) وسائطَ (argument) لها:

```php
$path = $request->file('avatar')->storeAs(
    'avatars', $request->user()->id
);
```

ويمكنك أيضًا استخدام الدالة `putFileAs` في الـ facade `Storage`، التي ستنفّذ عملية تخزين الملف نفسها كما في المثال أعلاه:

```php
$path = Storage::putFileAs(
    'avatars', $request->file('avatar'), $request->user()->id
);
```

> [!WARNING]
> لا تشتق أبدًا وسيط اسم الملف في `storeAs` أو `putFileAs` من مدخلات يقدّمها المستخدم. فقد يقدّم مهاجم اسمًا مثل `shell.php`، فيُنفَّذ الملف المخزّن بوصفه PHP إذا كان متاحًا عبر الويب. استخدم `hashName()` أو معرّفًا يولّده النظام لاسم الملف المخزّن، واحفظ الاسم الأصلي بشكل منفصل إذا احتجت إلى عرضه.

> [!WARNING]
> ستُزال المحارف غير القابلة للطباعة ومحارف Unicode غير الصالحة تلقائيًا من مسارات الملفات. لذلك قد ترغب في تنقية مسارات ملفاتك قبل تمريرها إلى دوال تخزين الملفات في Laravel. وتُوحَّد مسارات الملفات باستخدام الدالة `League\Flysystem\WhitespacePathNormalizer::normalizePath`.

<a name="specifying-a-disk"></a>
#### تحديد disk

افتراضيًا، ستستخدم الدالة `store` في هذا الملف المرفوع الـ disk الافتراضي لديك. وإذا أردت تحديد disk آخر، فمرّر اسم الـ disk وسيطًا (argument) ثانيًا إلى الدالة `store`:

```php
$path = $request->file('avatar')->store(
    'avatars/'.$request->user()->id, 's3'
);
```

وإذا كنت تستخدم الدالة `storeAs`، فيمكنك تمرير اسم الـ disk وسيطًا ثالثًا للدالة:

```php
$path = $request->file('avatar')->storeAs(
    'avatars',
    $request->user()->id,
    's3'
);
```

<a name="other-uploaded-file-information"></a>
#### معلومات أخرى عن الملف المرفوع

إذا أردت الحصول على الاسم الأصلي للملف المرفوع وامتداده، فيمكنك ذلك باستخدام الدالتين `getClientOriginalName` و`getClientOriginalExtension`:

```php
$file = $request->file('avatar');

$name = $file->getClientOriginalName();
$extension = $file->getClientOriginalExtension();
```

ومع ذلك، ضع في اعتبارك أن الدالتين `getClientOriginalName` و`getClientOriginalExtension` تُعدّان غير آمنتين، إذ قد يعبث مستخدم خبيث باسم الملف وامتداده. ولهذا السبب ينبغي عادةً تفضيل الدالتين `hashName` و`extension` للحصول على اسم الملف المرفوع وامتداده:

```php
$file = $request->file('avatar');

$name = $file->hashName(); // Generate a unique, random name...
$extension = $file->extension(); // Determine the file's extension based on the file's MIME type...
```

<a name="file-visibility"></a>
### رؤية الملفات

في تكامل Laravel مع Flysystem، «الرؤية» (visibility) هي طبقة تجريد لصلاحيات (permission) الملفات عبر منصات متعددة. ويمكن تعريف الملفات إما `public` أو `private`. وعندما يُعرَّف ملف بأنه `public`، فأنت تشير إلى أن الملف ينبغي أن يكون متاحًا للآخرين عمومًا. فمثلًا، عند استخدام الـ driver S3، يمكنك جلب روابط URL للملفات `public`.

يمكنك ضبط الرؤية عند كتابة الملف عبر الدالة `put`:

```php
use Illuminate\Support\Facades\Storage;

Storage::put('file.jpg', $contents, 'public');
```

وإذا كان الملف مخزّنًا بالفعل، فيمكن جلب رؤيته وضبطها عبر الدالتين `getVisibility` و`setVisibility`:

```php
$visibility = Storage::getVisibility('file.jpg');

Storage::setVisibility('file.jpg', 'public');
```

وعند التعامل مع الملفات المرفوعة، يمكنك استخدام الدالتين `storePublicly` و`storePubliclyAs` لتخزين الملف المرفوع برؤية `public`:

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

ويمكنك أيضًا إنشاء نسخة (instance) صورة من ملف مخزّن بالفعل على أحد الـ disks في نظام الملفات لديك:

```php
$image = Storage::disk('public')->image('avatars/photo.jpg');
```

<a name="local-files-and-visibility"></a>
#### الملفات المحلية والرؤية

عند استخدام الـ driver `local`، تُترجَم [الرؤية](#file-visibility) `public` إلى الصلاحيات (permission) `0755` للمجلدات والصلاحيات `0644` للملفات. ويمكنك تعديل مطابقات الصلاحيات في ملف إعدادات `filesystems` لتطبيقك:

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

تقبل الدالة `delete` اسم ملف واحد أو مصفوفة (array) من الملفات المراد حذفها:

```php
use Illuminate\Support\Facades\Storage;

Storage::delete('file.jpg');

Storage::delete(['file.jpg', 'file2.jpg']);
```

وإذا لزم الأمر، يمكنك تحديد الـ disk الذي ينبغي حذف الملف منه:

```php
use Illuminate\Support\Facades\Storage;

Storage::disk('s3')->delete('path/file.jpg');
```

<a name="directories"></a>
## المجلدات

<a name="get-all-files-within-a-directory"></a>
#### جلب جميع الملفات داخل مجلد

تُرجع الدالة `files` مصفوفة (array) بجميع الملفات داخل مجلد معيّن. وإذا أردت جلب قائمة بجميع الملفات داخل مجلد معيّن، بما فيها ملفات المجلدات الفرعية، فيمكنك استخدام الدالة `allFiles`:

```php
use Illuminate\Support\Facades\Storage;

$files = Storage::files($directory);

$files = Storage::allFiles($directory);
```

<a name="get-all-directories-within-a-directory"></a>
#### جلب جميع المجلدات داخل مجلد

تُرجع الدالة `directories` مصفوفة (array) بجميع المجلدات داخل مجلد معيّن. وإذا أردت جلب قائمة بجميع المجلدات داخل مجلد معيّن بما فيها المجلدات الفرعية، فيمكنك استخدام الدالة `allDirectories`:

```php
$directories = Storage::directories($directory);

$directories = Storage::allDirectories($directory);
```

<a name="create-a-directory"></a>
#### إنشاء مجلد

ستنشئ الدالة `makeDirectory` المجلد المحدد، بما في ذلك أي مجلدات فرعية لازمة:

```php
Storage::makeDirectory($directory);
```

<a name="delete-a-directory"></a>
#### حذف مجلد

وأخيرًا، يمكن استخدام الدالة `deleteDirectory` لإزالة مجلد وجميع ملفاته:

```php
Storage::deleteDirectory($directory);
```

<a name="testing"></a>
## الاختبار

تتيح لك الدالة `fake` في الـ facade `Storage` توليد fake disk بسهولة، وهي مع أدوات توليد الملفات في الصنف `Illuminate\Http\UploadedFile` تبسّط اختبار رفع الملفات بدرجة كبيرة. فمثلًا:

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

افتراضيًا، ستحذف الدالة `fake` جميع الملفات في مجلدها المؤقت. وإذا أردت الاحتفاظ بهذه الملفات، فيمكنك استخدام الدالة «persistentFake» بدلًا منها. ولمزيد من المعلومات حول اختبار رفع الملفات، يمكنك الرجوع إلى [المعلومات المتعلقة برفع الملفات في توثيق اختبارات HTTP](/docs/{{version}}/http-tests#testing-file-uploads).

> [!WARNING]
> تتطلب الدالة `image` [امتداد GD](https://www.php.net/manual/en/book.image.php).

<a name="custom-filesystems"></a>
## أنظمة الملفات المخصصة

يوفّر تكامل Laravel مع Flysystem دعمًا لعدة drivers دون إعداد مسبق؛ غير أن Flysystem لا يقتصر عليها، إذ لديه محوّلات (adapters) لكثير من أنظمة التخزين الأخرى. ويمكنك إنشاء driver مخصص إذا أردت استخدام أحد هذه المحوّلات الإضافية في تطبيق Laravel الخاص بك.

لتعريف نظام ملفات مخصص ستحتاج إلى محوّل Flysystem. لنضف محوّل Dropbox الذي يصونه المجتمع إلى مشروعنا:

```shell
composer require spatie/flysystem-dropbox
```

بعد ذلك، يمكنك تسجيل الـ driver داخل الدالة `boot` في أحد [الـ service providers](/docs/{{version}}/providers) في تطبيقك. ولتحقيق ذلك، ينبغي أن تستخدم الدالة `extend` في الـ facade `Storage`:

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

الوسيط (argument) الأول للدالة `extend` هو اسم الـ driver، والثاني closure يستقبل المتغيرين `$app` و`$config`. ويجب أن يُرجع الـ closure نسخة (instance) من `Illuminate\Filesystem\FilesystemAdapter`. ويحتوي المتغير `$config` على القيم المعرّفة في `config/filesystems.php` للـ disk المحدد.

بعد إنشاء الـ service provider الخاص بهذا التوسيع وتسجيله، يمكنك استخدام الـ driver `dropbox` في ملف الإعدادات `config/filesystems.php`.
