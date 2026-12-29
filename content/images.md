# معالجة الصور

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [الإعدادات](#configuration)
- [قراءة الصور](#reading-images)
    - [الملفات المرفوعة](#uploaded-files)
    - [ملفات التخزين](#storage-files)
    - [مصادر أخرى](#other-sources)
- [معالجة الصور](#manipulating-images)
    - [تغيير حجم الصور](#resizing-images)
    - [تحويلات أخرى](#other-transformations)
- [ترميز الصور](#encoding-images)
- [تخزين الصور](#storing-images)
- [فحص الصور](#inspecting-images)
- [مشغّلات الصور](#image-drivers)
    - [مشغّلات الصور المخصصة](#custom-image-drivers)
    - [التحويلات المخصصة](#custom-transformations)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel واجهة برمجية (API) سلسة (fluent) لمعالجة الصور تتيح لك تغيير أحجامها وقصّها وترميزها وتخزينها، بالأسلوب المعبّر نفسه المتّبع في بقية إطار العمل. تعتمد ميزات الصور في Laravel على [Intervention Image](https://image.intervention.io/) وتدعم امتدادَي PHP: GD وImagick.

تفيد واجهة الصور البرمجية عند التعامل مع الملفات المرفوعة، أو الملفات المخزّنة على [أقراص نظام الملفات](/docs/{{version}}/filesystem) (disks) في Laravel، أو الملفات المحلية، أو الروابط البعيدة، أو البايتات الخام للصورة:

```php
use Illuminate\Support\Facades\Image;

$path = Image::fromStorage('avatars/photo.jpg', 'public')
    ->cover(400, 400)
    ->toWebp()
    ->quality(80)
    ->storePublicly('avatars', 'public');
```

> [!NOTE]
> قد تستهلك معالجة الصور كثيرًا من موارد المعالج والذاكرة. فكّر في تنفيذ أعمال معالجة الصور الكبيرة داخل [مهمة (job) في قائمة الانتظار](/docs/{{version}}/queues) بدلًا من تنفيذها أثناء طلب HTTP الذي يستقبل الملف المرفوع.

<a name="installation"></a>
## التثبيت

قبل استخدام ميزات معالجة الصور في Laravel، ثبّت حزمة Intervention Image عبر Composer:

```shell
composer require intervention/image:^4.0
```

ينبغي لك أيضًا التأكد من أن تثبيت PHP لديك يحتوي على امتداد GD أو Imagick، بحسب المشغّل (driver) الذي سيستخدمه تطبيقك.

<a name="configuration"></a>
### الإعدادات

يوجد ملف إعدادات الصور الخاص بـLaravel في `config/images.php`. إذا لم يكن في تطبيقك ملف إعدادات `images`، فيمكنك نشره باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish images
```

يتيح لك ملف إعدادات الصور تحديد مشغّل الصور الافتراضي لتطبيقك. ويمكنك أيضًا تحديد المشغّل الافتراضي باستخدام متغير البيئة `IMAGE_DRIVER`. المشغّلات المدعومة هي `gd` و`imagick`:

```ini
IMAGE_DRIVER=imagick
```

<a name="reading-images"></a>
## قراءة الصور

توفّر الواجهة الساكنة (facade) `Image` عدة توابع لقراءة الصور من المصادر الشائعة. يجري تحميل محتويات الصورة تحميلًا كسولًا، فلا يُقرأ المصدر عادةً إلا عند معالجة الصورة أو طلب بايتاتها.

<a name="uploaded-files"></a>
### الملفات المرفوعة

يمكنك الحصول على صورة مرفوعة من الطلب الوارد باستخدام التابع `image`. يُرجع هذا التابع نسخة من `Illuminate\Image\Image` للملف المرفوع، أو `null` إذا لم يكن الملف موجودًا:

```php
use Illuminate\Http\Request;

Route::post('/avatar', function (Request $request) {
    $request->validate(['avatar' => ['required', 'image']]);

    $path = $request->image('avatar')
        ->cover(400, 400)
        ->toWebp()
        ->storePublicly('avatars', 'public');

    // ...
});
```

وبدلًا من ذلك، يمكنك إنشاء نسخة صورة من نسخة `Illuminate\Http\UploadedFile` باستخدام التابع `fromUpload`:

```php
use Illuminate\Support\Facades\Image;

$image = Image::fromUpload($request->file('avatar'));
```

عند إنشاء الصورة من ملف مرفوع، يمكنك الحصول على الملف المرفوع الأصلي باستخدام التابع `file`:

```php
$file = $image->file();
```

<a name="storage-files"></a>
### ملفات التخزين

يمكنك إنشاء نسخة صورة من ملف مخزّن على أحد [أقراص نظام الملفات](/docs/{{version}}/filesystem) في تطبيقك باستخدام التابع `fromStorage`. الوسيط الأول هو مسار الملف، والثاني هو اسم القرص:

```php
use Illuminate\Support\Facades\Image;

$image = Image::fromStorage('avatars/photo.jpg', disk: 'public');
```

ويمكنك أيضًا إنشاء نسخ الصور مباشرةً من نسخة قرص نظام الملفات باستخدام التابع `image`:

```php
use Illuminate\Support\Facades\Storage;

$image = Storage::disk('public')->image('avatars/photo.jpg');
```

<a name="other-sources"></a>
### مصادر أخرى

تتضمن الواجهة الساكنة `Image` أيضًا توابع لإنشاء نسخ الصور من البايتات الخام، ومسارات الملفات المحلية، والروابط البعيدة، والسلاسل النصية المرمّزة بصيغة Base64:

```php
use Illuminate\Support\Facades\Image;

$image = Image::fromBytes($contents);
$image = Image::fromBase64($base64);
$image = Image::fromPath(storage_path('app/avatars/photo.jpg'));
$image = Image::fromUrl('https://example.com/photo.jpg');
```

<a name="manipulating-images"></a>
## معالجة الصور

نسخ الصور غير قابلة للتعديل (immutable). يُرجع كل تابع معالجة نسخة صورة جديدة أُضيف التحويل إلى خط المعالجة (pipeline) الخاص بها، مما يتيح تسلسل استدعاء التوابع بسلاسة:

```php
$image = $request->image('avatar')
    ->orient()
    ->cover(400, 400)
    ->sharpen(10);
```

تُنفَّذ التحويلات بالترتيب الذي أُضيفت به إلى خط معالجة الصورة، ولا تُرمَّز الصورة إلا مرة واحدة في النهاية.

<a name="resizing-images"></a>
### تغيير حجم الصور

يغيّر التابع `resize` حجم الصورة إلى الأبعاد المعطاة. يمكنك تمرير العرض والارتفاع معًا، أو تمرير بُعد واحد فقط باستخدام الوسائط المسمّاة:

```php
$image = $image->resize(800, 600);
$image = $image->resize(width: 800);
$image = $image->resize(height: 600);
```

يصغّر التابع `scale` الصورة مع الحفاظ على تناسب أبعادها بحيث لا تتجاوز الأبعاد المعطاة. لا يكبّر هذا التابع حجم الصورة أبدًا:

```php
$image = $image->scale(800, 600);
$image = $image->scale(width: 800);
$image = $image->scale(height: 600);
```

يغيّر التابع `cover` حجم الصورة ويقصّها بحيث تغطي الأبعاد المعطاة بالكامل:

```php
$image = $image->cover(400, 400);
```

يغيّر التابع `contain` حجم الصورة لتلائم الأبعاد المعطاة مع الحفاظ على الصورة كاملة. وإذا لزم الأمر، تُملأ المساحة الفارغة بلون الخلفية الاختياري:

```php
$image = $image->contain(400, 400);
$image = $image->contain(400, 400, '#ffffff');
$image = $image->contain(400, 400, 'dominant');
```

يمكنك تحديد `dominant` لونًا للخلفية لملء المساحة الفارغة بلون الصورة المهيمن.

يمكنك قصّ الصورة باستخدام التابع `crop`. الوسيطان الأول والثاني هما العرض والارتفاع المطلوبان، أما الوسيطان الاختياريان الثالث والرابع فيحدّدان إحداثيَّي القص `x` و`y`:

```php
$image = $image->crop(300, 200);
$image = $image->crop(300, 200, x: 50, y: 25);
```

<a name="other-transformations"></a>
### تحويلات أخرى

يوفّر Laravel أيضًا مجموعة متنوعة من توابع تحويل الصور الإضافية:

```php
$image = $image->orient();
$image = $image->rotate(90);
$image = $image->rotate(90, '#ffffff');
$image = $image->rotate(90, 'dominant');
$image = $image->blur(5);
$image = $image->grayscale();
$image = $image->sharpen(10);
$image = $image->flipVertically();
$image = $image->flipHorizontally();
```

يدوّر التابع `orient` الصورة وفق بيانات الاتجاه EXIF الخاصة بها. ويدوّر التابع `rotate` الصورة باتجاه عقارب الساعة بالزاوية المعطاة، ويقبل لون خلفية اختياريًا. أما التابعان `blur` و`sharpen` فيقبلان قيمًا بين `0` و`100`.

<a name="conditional-transformations"></a>
#### التحويلات الشرطية

تدعم نسخ الصور السمة (trait) `Conditionable` في Laravel، مما يتيح لك تطبيق التحويلات شرطيًا باستخدام التابعين `when` و`unless`:

```php
$image = $request->image('avatar')
    ->when($request->boolean('crop'), fn ($image) => $image->cover(400, 400))
    ->unless($request->boolean('preserve_format'), fn ($image) => $image->toWebp());
```

<a name="encoding-images"></a>
## ترميز الصور

افتراضيًا، تُرمَّز الصور المعالَجة بصيغتها الأصلية. ومع ذلك، يمكنك تحويل الصورة إلى صيغة مدعومة أخرى قبل استرجاعها أو تخزينها:

```php
$image = $image->toWebp();
$image = $image->toJpg();
$image = $image->toJpeg();
$image = $image->toPng();
$image = $image->toGif();
$image = $image->toAvif();
$image = $image->toBmp();
```

يمكنك استخدام التابع `quality` لضبط جودة المخرجات. تُحصر الجودة بين `1` و`100`:

```php
$image = $image->toWebp()->quality(80);
```

التابع `optimize` اختصار مريح لتحويل الصورة إلى صيغة معينة وضبط جودتها. افتراضيًا، تُحسَّن الصور بصيغة WebP وبجودة `70`:

```php
$image = $image->optimize();

$image = $image->optimize(format: 'jpg', quality: 85);
```

يمكنك استرجاع محتويات الصورة المعالَجة على شكل سلسلة من البايتات، أو سلسلة نصية مرمّزة بـbase64، أو data URI:

```php
$bytes = $image->toBytes();
$base64 = $image->toBase64();
$dataUri = $image->toDataUri();
```

ويمكن أيضًا تحويل نسخة الصورة (cast) إلى سلسلة نصية للحصول على data URI:

```php
$dataUri = (string) $image;
```

<a name="storing-images"></a>
## تخزين الصور

يخزّن التابع `store` الصورة المعالَجة على أحد أقراص نظام الملفات في تطبيقك. وكما هو الحال مع الملفات المرفوعة، يولّد Laravel اسم ملف فريدًا ويُرجع المسار المخزَّن. ويمكن استخدام الوسيط الثاني لتحديد القرص:

```php
$path = $request->image('avatar')
    ->cover(400, 400)
    ->store(path: 'avatars');

$path = $request->image('avatar')
    ->cover(400, 400)
    ->store(path: 'avatars', disk: 's3');
```

يمكنك استخدام التابع `storeAs` لتحديد اسم الملف المخزَّن:

```php
$path = $request->image('avatar')
    ->cover(400, 400)
    ->storeAs(path: 'avatars', name: 'avatar.jpg', disk: 'public');
```

يخزّن التابعان `storePublicly` و`storePubliclyAs` الصورة بمستوى الرؤية (visibility) `public`:

```php
$path = $request->image('avatar')
    ->cover(400, 400)
    ->storePublicly(path: 'avatars', disk: 'public');

$path = $request->image('avatar')
    ->cover(400, 400)
    ->storePubliclyAs(path: 'avatars', name: 'avatar.webp', disk: 'public');
```

إذا تعذّر تخزين الصورة، تُرجع توابع التخزين القيمة `false`.

<a name="inspecting-images"></a>
## فحص الصور

يمكنك الحصول على نوع MIME للصورة وامتدادها وأبعادها وعرضها وارتفاعها ولونها المهيمن باستخدام التوابع التالية:

```php
$mimeType = $image->mimeType();
$extension = $image->extension();

[$width, $height] = $image->dimensions();
$width = $image->width();
$height = $image->height();

$dominantColor = $image->dominantColor();
```

تعمل هذه التوابع على الصورة المعالَجة. فمثلًا، سيُرجع استدعاء `width` بعد `cover(400, 400)` القيمة `400`.

<a name="image-drivers"></a>
## مشغّلات الصور

<a name="custom-image-drivers"></a>
### مشغّلات الصور المخصصة

يوسّع مدير الصور الصنف الأساسي `Illuminate\Support\Manager` في Laravel. وهذا يعني أنه يمكنك تسجيل مشغّلات صور مخصصة باستخدام التابع `extend` المتاح في مدير الصور وفي الواجهة الساكنة `Image`.

ينبغي أن تنفّذ (implement) مشغّلات الصور المخصصة الواجهة (interface) `Illuminate\Contracts\Image\Driver`. يستقبل التابع `process` محتويات الصورة الأصلية و`Illuminate\Image\ImagePipeline` المرتّب الذي ينبغي تطبيقه على الصورة، ويجب أن يُرجع بايتات الصورة المعالَجة. أما التابع `dimensions` فيجب أن يُرجع عرض الصورة وارتفاعها، بينما يجب أن يُرجع التابع `dominantColor` متوسط لون الصورة على شكل سلسلة نصية سداسية عشرية (hex):

```php
<?php

namespace App\Images;

use Illuminate\Contracts\Image\Driver;
use Illuminate\Image\ImagePipeline;

class VipsDriver implements Driver
{
    /**
     * Process the given image contents with the specified pipeline.
     */
    public function process(string $contents, ImagePipeline $pipeline): string
    {
        // Apply the pipeline's transformations and output options...

        return $contents;
    }

    /**
     * Get the dimensions of the given image contents.
     */
    public function dimensions(string $contents): array
    {
        // Read the image's width and height...

        return [0, 0];
    }

    /**
     * Get the dominant (average) color of the image as a hex string.
     */
    public function dominantColor(string $contents): string
    {
        // Calculate the image's average color...

        return '#000000';
    }

    /**
     * Register a transformation handler.
     */
    public function transformUsing(string $transformation, callable $callback): static
    {
        // Store the handler so it may be applied while processing the pipeline...

        return $this;
    }
}
```

بعد تنفيذ المشغّل المخصص، يمكنك تسجيله باستخدام التابع `extend` في الواجهة الساكنة `Image`. وعادةً ينبغي فعل ذلك في التابع `boot` داخل مزوّد خدمة (service provider). وإذا كان تطبيقك يستخدم عمّال قائمة الانتظار (queue workers)، فسجّل المشغّلات المخصصة باستخدام `Image::resolved()` حتى يُعاد تطبيقها بعد مسح النسخ ذات النطاق (scoped) بين المهام:


```php
use App\Images\VipsDriver;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\Facades\Image;
use Illuminate\Image\ImageManager;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Image::resolved(function (ImageManager $images) {
        $images->extend('vips', function (Application $app) {
            return new VipsDriver;
        });
    });
}
```

بعد تسجيل المشغّل، يمكنك استخدامه لصورة معينة باستخدام التابع `using`:

```php
$image = $request->image('avatar')
    ->using('vips')
    ->cover(400, 400);
```

ويمكنك أيضًا إعداد مشغّل مخصص ليكون مشغّل الصور الافتراضي لتطبيقك، وذلك عبر الخيار `default` في ملف الإعدادات `config/images.php` أو عبر متغير البيئة `IMAGE_DRIVER`:

```ini
IMAGE_DRIVER=vips
```

<a name="custom-transformations"></a>
### التحويلات المخصصة

يمكن للتطبيقات والحزم تعريف تحويلات مخصصة بإنشاء صنف ينفّذ العقد (contract) `Illuminate\Contracts\Image\Transformation`. ويمكن بعد ذلك إضافة التحويلات المخصصة إلى خط معالجة الصورة باستخدام التابع `transform`:

```php
<?php

namespace App\Images\Transformations;

use Illuminate\Contracts\Image\Transformation;

class Pixelate implements Transformation
{
    public function __construct(
        public readonly int $size,
    ) {
        //
    }
}
```

بعد ذلك، سجّل معالجًا للتحويل والمشغّل باستخدام التابع `transformUsing` في الواجهة الساكنة `Image`. وعادةً ينبغي فعل ذلك في التابع `boot` داخل مزوّد خدمة. وإذا كان تطبيقك يستخدم عمّال قائمة الانتظار، فسجّل معالجات التحويل باستخدام `Image::resolved()` حتى يُعاد تطبيقها بعد مسح النسخ ذات النطاق بين المهام:

```php
use App\Images\Transformations\Pixelate;
use Illuminate\Image\ImageManager;
use Illuminate\Support\Facades\Image;
use Intervention\Image\Interfaces\ImageInterface;

Image::resolved(function (ImageManager $images) {
    $images->transformUsing('gd', Pixelate::class, function (ImageInterface $image, Pixelate $transformation) {
        return $image->pixelate($transformation->size);
    });
});
```

بعد تسجيل معالج التحويل، يمكنك تطبيق التحويل على الصورة:

```php
use App\Images\Transformations\Pixelate;

$image = $request->image('avatar')
    ->transform(new Pixelate(12))
    ->store('avatars');
```
