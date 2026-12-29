# Laravel Head

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [بداية سريعة](#quickstart)
- [ترتيب الأولوية](#resolution-precedence)
- [تعريف البيانات الوصفية](#defining-metadata)
    - [القيم الافتراضية](#defaults)
    - [البيانات الوصفية للمسارات](#route-metadata)
    - [البيانات الوصفية وقت التنفيذ](#runtime-metadata)
    - [صفحات الأخطاء](#error-pages)
- [Open Graph](#open-graph)
    - [بطاقات X / Twitter](#twitter-cards)
- [ألوان المظهر](#theme-colors)
- [بيانات التطبيق الوصفية والأيقونات](#app-metadata-and-icons)
- [تطبيقات الويب التقدمية](#progressive-web-apps)
- [الأداء والاكتشاف](#performance-and-discovery)
- [الوسوم المخصصة](#custom-tags)
- [المخططات](#schemas)
    - [مسارات التنقل (Breadcrumbs)](#breadcrumbs)
    - [الأسئلة الشائعة](#faqs)
    - [المخططات المخصصة](#custom-schemas)
- [التصيير](#rendering)
    - [Blade](#blade)
    - [Livewire](#livewire)
    - [Inertia](#inertia)

<a name="introduction"></a>
## مقدمة

توفّر حزمة [Laravel Head](https://github.com/laravel/head) واجهة برمجية سلسة (fluent) لإدارة عنصر `<head>` في مستند تطبيقك، بما في ذلك العنوان ووسوم `meta`، وبيانات Open Graph الوصفية، وروابط canonical، وتوجيهات الروبوتات (robots)، وتلميحات الأداء، والبيانات المنظَّمة. وهي تعمل مع Blade وLivewire وInertia.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Head باستخدام مدير الحزم Composer:

```shell
composer require laravel/head
```

<a name="quickstart"></a>
## بداية سريعة

سجّل القيم الافتراضية العامة للموقع في مزوّد خدمة (service provider):

```php
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(fn (HeadBuilder $head) => $head
    ->title('Laravel', suffix: ' - Laravel')
    ->description('Build something great.'));
```

اضبط البيانات الوصفية الخاصة بالصفحة وقت التنفيذ:

```php
Head::title($post->title)
    ->description($post->description);
```

ثم صيّر الوسوم النهائية في تخطيط (layout) تطبيقك:

```blade
<head>
    @head
</head>
```

<a name="resolution-precedence"></a>
## ترتيب الأولوية

تُحدَّد البيانات الوصفية للصفحة من خمس طبقات، مرتبة من الأدنى أولوية إلى الأعلى:

1. القيم الافتراضية للصفحة
2. البيانات الوصفية لمجموعة المسارات (routes)
3. البيانات الوصفية للمسار
4. البيانات الوصفية وقت التنفيذ
5. البيانات الوصفية للأخطاء

تحلّ الطبقات الأعلى محل الطبقات الأدنى حقلًا بحقل. فعلى سبيل المثال، يحلّ عنوان محدَّد وقت التنفيذ محل عنوان المسار دون أن يحلّ محل وصف المسار. وتشرح الأقسام التالية كيفية ضبط البيانات الوصفية في كل طبقة. وللاطّلاع على كيفية تصيير البيانات الوصفية النهائية في Blade وLivewire وInertia، راجع [التصيير](#rendering).

<a name="defining-metadata"></a>
## تعريف البيانات الوصفية

يتيح لك Laravel Head تعريف البيانات الوصفية باستخدام القيم الافتراضية العامة للموقع، والبيانات الوصفية للمسارات، والاستدعاءات وقت التنفيذ، وتعريفات صفحات الأخطاء.

<a name="defaults"></a>
### القيم الافتراضية

سجّل القيم الافتراضية للصفحات في مزوّد خدمة:

```php
use Laravel\Head\Enums\OgType;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(function (HeadBuilder $head) {
    $head
        ->title('Laravel', suffix: ' - Laravel')
        ->description('Build something great.')
        ->canonical()
        ->og(siteName: 'Laravel', type: OgType::Website)
        ->searchableByRobots()
        ->preconnect('https://fonts.example.com');
});
```

القيم الافتراضية هي الطبقة الأدنى أولوية بين طبقات البيانات الوصفية للصفحة. فإذا لم يضبط أي مسار أو استدعاء وقت التنفيذ أو بيانات وصفية للأخطاء عنوانًا، فسيُصيَّر `Laravel` كما هو. وعندما تضبط طبقة أعلى عنوان الصفحة، تُطبَّق اللاحقة الموروثة، فيُصيَّر `Head::title('About')` على هيئة `About - Laravel`. مرّر `exact: true` للعناوين التي ينبغي أن تتجاهل البادئة أو اللاحقة الموروثة.

يصيّر استدعاء `Head::canonical()` رابط canonical باستخدام رابط الطلب الحالي. ولتحديد رابط صريح، مرّر سلسلة نصية مثل `Head::canonical('/about')`. تُحوَّل روابط canonical افتراضيًا إلى صيغة `https` الموحّدة؛ مرّر `forceHttps: false` للحفاظ على بروتوكول الطلب (scheme).

يمكن تمرير توجيهات الروبوتات على هيئة سلسلة نصية خام، أو حالات من التعداد (enum) `RobotsRule`، أو قائمة تجمع بين الصيغتين. تُصيَّر القوائم توجيهات مفصولة بفواصل، فيُنتج `Head::robots([RobotsRule::NoIndex, RobotsRule::NoFollow])` القيمة `noindex, nofollow`.

وللتسهيل، يصيّر التابع `searchableByRobots` القيمة `all`، بينما يصيّر التابع `hiddenFromRobots` القيمة `none`.

<a name="route-metadata"></a>
### البيانات الوصفية للمسارات

يمكنك تعريف البيانات الوصفية مباشرةً على المسارات، وهذا مفيد بصورة خاصة للصفحات شبه الثابتة التي تُعرف بياناتها الوصفية مسبقًا.

<a name="routes-and-groups"></a>
#### المسارات والمجموعات

```php
Route::view('/contact', 'contact')
    ->name('contact')
    ->withHead(
        title: 'Contact Us',
        description: 'Get in touch.',
    );
```

يمكن تطبيق بيانات وصفية مشتركة للمسارات على مجموعة في أي موضع من سلسلة الاستدعاءات:

```php
Route::withHead(robots: 'noindex, nofollow')
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', DashboardController::class)
            ->name('dashboard')
            ->withHead(title: 'Dashboard');
    });
```

ويمكنك أيضًا تعريف البيانات الوصفية لمسارات الموارد والمسارات المفردة (singleton):

```php
Route::resource('posts', PostController::class)->withHead(
    robots: 'index, follow',
);

Route::singleton('profile', ProfileController::class)->withHead(
    title: 'Your Profile',
);
```

يخزّن التابع `withHead` مصفوفات عادية عبر واجهة Laravel البرمجية الأصلية للبيانات الوصفية للمسارات. وهو مكافئ لاستدعاء التابع `metadata` مع تضمين السمات تحت المفتاح `head`، ولذلك تبقى البيانات الوصفية متوافقة مع المسارات المخزَّنة مؤقتًا.

الوسائط المسمّاة محصورة عمدًا في خصائص المسارات المضمَّنة في Laravel Head، حتى تتمكن المحررات وأدوات التحليل الساكن من اكتشاف الأسماء المكتوبة خطأً. أما سمات المسارات التي تسجّلها منشئات الوسوم المخصصة فيمكن تمريرها عبر `extensions`:

```php
Route::get('/article', ArticleController::class)->withHead(
    title: 'Article',
    extensions: ['readingTime' => 4],
);
```

<a name="supported-properties"></a>
#### الخصائص المدعومة

تتطابق خصائص المسارات المدعومة مع أسماء توابع المنشئ السلس (fluent builder):

| الفئة | الخصائص |
| --- | --- |
| المستند | `title`, `description`, `canonical`, `robots` |
| بيانات التطبيق الوصفية | `themeColor`, `applicationName`, `colorScheme`, `referrer`, `viewport`, `appleWebAppTitle`, `webAppCapable`, `appleWebAppStatusBarStyle` |
| التواصل الاجتماعي | `og`, `ogImage`, `ogVideo`, `ogAudio`, `twitter`, `twitterImage` |
| الأداء | `preload`, `prefetch`, `preconnect`, `dnsPrefetch` |
| الاكتشاف | `alternates`, `feed`, `icon`, `favicon`, `appleTouchIcon`, `appleTouchStartupImage`, `maskIcon`, `manifest` |
| البيانات المنظَّمة | `schema` |
| الوسوم المخصصة | `meta`, `link` |

تستخدم أسماء الخيارات المتداخلة نمط `camelCase` نفسه المستخدم في الواجهة السلسة، مثل `forceHttps` و`siteName` و`secureUrl`.

تقبل الخصائص القابلة للتكرار، مثل `ogImage` و`preload` و`feed` و`schema` و`icon` و`appleTouchStartupImage`، قيمة واحدة أو قائمة.

<a name="runtime-metadata"></a>
### البيانات الوصفية وقت التنفيذ

عندما لا تكون القيمة معروفة حتى يصل الطلب، مثل عنوان مقال يجري عرضه، يمكنك ضبطها وقت التنفيذ:

```php
use Laravel\Head\Facades\Head;

public function __invoke(Post $post): Response
{
    Head::title($post->title);

    // ...
}
```

تتجاوز الاستدعاءات وقت التنفيذ عبر الواجهة الساكنة (facade) `Head` البيانات الوصفية للمسار عندما تعتمد البيانات على الطلب. وأكثر الأماكن شيوعًا لهذه الاستدعاءات هي المتحكّمات (controllers) والإجراءات:

```php
use App\Models\Post;
use Laravel\Head\Facades\Head;

public function show(Post $post)
{
    Head::title($post->title)
        ->description($post->description);

    return view('posts.show', ['post' => $post]);
}
```

تُدمج الاستدعاءات المتعددة وقت التنفيذ بحسب ترتيب تنفيذها. وفي الحقول ذات القيمة الواحدة مثل العنوان والوصف ورابط canonical وتوجيهات الروبوتات، يكون للاستدعاء اللاحق الأسبقية. أما الحقول القابلة للتكرار فتحتفظ بعدة مدخلات، لكن إضافة المفتاح نفسه مرة أخرى تحدّث المدخل السابق. وفي التابع `ogImage` يكون الرابط هو المفتاح:

```php
Head::ogImage('/images/cover.jpg', alt: 'Draft cover')
    ->ogImage('/images/gallery.jpg', alt: 'Gallery image')
    ->ogImage('/images/cover.jpg', alt: 'Final cover', width: 1200, height: 630);
```

```html
<meta property="og:image" content="/images/cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Final cover">
<meta property="og:image" content="/images/gallery.jpg">
<meta property="og:image:alt" content="Gallery image">
```

تعمل ملفات وسائط Open Graph (media) الموروثة من قيمك الافتراضية بوصفها قيمة احتياطية. وعندما تعرّف بيانات المسار الوصفية أو بيانات وقت التنفيذ أو بيانات الأخطاء ملفات وسائطها الخاصة من النوع نفسه، تُستبدل ملفات الوسائط الافتراضية بدلًا من دمجها، فتكون لـ`og:image` الخاصة بالصفحة الأسبقية على الصورة الافتراضية العامة للموقع.

يمكنك تعريف بيانات وصفية شرطية بأسلوب سلس باستخدام التابعين `when` و`unless`:

```php
Head::title($post->title)
    ->when($post->isDraft(), fn ($head) => $head->hiddenFromRobots());
```

<a name="error-pages"></a>
### صفحات الأخطاء

عادةً ما ينبغي أن تسجّل البيانات الوصفية للأخطاء داخل التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

```php
use Laravel\Head\ErrorPages;
use Laravel\Head\Facades\Head;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Head::errors(function (ErrorPages $errors) {
        $errors->defaults(robots: 'noindex, follow');

        $errors->status(
            404,
            title: 'Page Not Found',
            description: 'The page you are looking for could not be found.',
        );
    });
}
```

يقبل التابعان `defaults` و`status` أيضًا دالة رد النداء (callback) نفسها الخاصة بالمنشئ السلس المستخدمة في `Head::defaults()`:

```php
use Laravel\Head\ErrorPages;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::errors(function (ErrorPages $errors) {
    $errors->status(404, fn (HeadBuilder $head) => $head
        ->title('Page Not Found')
        ->description('The page you are looking for could not be found.'));
});
```

عندما تُصيَّر استجابة لحالة خطأ مسجَّلة، تكون لتلك البيانات الوصفية الأسبقية على كل الطبقات الأخرى.

يكتشف Laravel حالة الاستجابة تلقائيًا عند تصيير عرض (view) الخطأ أو عند تنفيذ خطّاف (hook) في مرحلة الاستجابة مثل التابع `handleExceptionsUsing()` في Inertia. وإذا صيّرت استجابة خطأ داخل دالة رد النداء `$exceptions->render()`، فاستدعِ `Head::status(404)` قبل التصيير حتى تُطبَّق البيانات الوصفية للأخطاء.

<a name="open-graph"></a>
## Open Graph

يمكنك ضبط خصائص Open Graph باستخدام التابع `og`. ويمكن إضافة ملفات وسائط Open Graph (media) القابلة للتكرار عبر التوابع ذات المستوى الأعلى، وهي تقبل الوسائط المسمّاة (named arguments) مباشرةً:

```php
use Laravel\Head\Enums\ImageType;
use Laravel\Head\Enums\OgType;

Head::og(type: OgType::Article, title: $post->title)
    ->ogImage($post->hero_image_url)
    ->ogImage(
        $post->gallery_image_url,
        alt: $post->gallery_image_alt,
        width: 1200,
        height: 630,
        type: ImageType::Jpeg,
    );
```

تقبل التوابع `ogImage` و`ogVideo` و`ogAudio` رابط URL وسيطًا أول، إضافةً إلى وسائط مسمّاة اختيارية مثل `alt` و`width` و`height` و`type` و`secureUrl` حيثما تدعمها مواصفة Open Graph.

يمكنك تمرير أنواع MIME للصور على هيئة حالات التعداد `ImageType` في أي موضع تقبل فيه الواجهة البرمجية نوع صورة `type`، مثل `ImageType::Svg` و`ImageType::Png` و`ImageType::Jpeg` و`ImageType::Webp`.

وللحصول على صورة Open Graph واحدة دون سمات أخرى، يمكنك تمرير الوسيط المسمّى `image` إلى التابع `og`:

```php
Head::og(
    type: OgType::Website,
    title: $page->title,
    description: $page->description,
    image: $page->og_image_url,
);
```

يكتب الاستدعاءان `og(image: ...)` و`ogImage(...)` في قائمة الصور الداخلية نفسها، فاستخدم ما هو أوضح تعبيرًا في موضع الاستدعاء. ويمكنك استخدام التابع [`meta`](#custom-tags) لإضافات Open Graph المخصصة مثل خصائص المنتج أو المقال.

> [!NOTE]
> يملأ `title` و`description` الخاصان بالمستند تلقائيًا قيمتي `og:title` و`og:description` إذا كانتا غير موجودتين.

عندما تصيّر صفحة وسوم Open Graph دون `url`، يستخدم Laravel Head [رابط canonical](#defaults) الخاص بالصفحة قيمةً لـ`og:url`. ولأن رابط canonical يُحدَّد لكل طلب، يمكنك تسجيل الاثنين معًا في قيمك الافتراضية:

```php
use Laravel\Head\Enums\OgType;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(fn (HeadBuilder $head) => $head
    ->canonical()
    ->og(siteName: 'Laravel', type: OgType::Website));
```

عند طلب `/pricing`، يكون الناتج:

```html
<link rel="canonical" href="https://example.com/pricing">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Laravel">
<meta property="og:url" content="https://example.com/pricing">
```

إذا لم يُضبط رابط canonical، يُحذف `og:url`. وتكون للقيمة `url` الصريحة الممرَّرة إلى التابع `og` الأسبقية دائمًا على رابط canonical.

<a name="twitter-cards"></a>
### بطاقات X / Twitter

لتصيير بطاقات X / Twitter من العنوان والوصف والصورة نفسها المستخدمة في Open Graph، سجّل `twitter()` في قيمك الافتراضية:

```php
use Laravel\Head\Enums\TwitterCard;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(fn (HeadBuilder $head) => $head->twitter(
    card: TwitterCard::SummaryWithLargeImage,
));
```

ثم اضبط البيانات الوصفية على مستوى الصفحة:

```php
Head::title('Introducing Laravel Head')
    ->description('A fluent API for Laravel document head metadata.')
    ->ogImage('https://example.com/social.jpg', alt: 'Introducing Laravel Head');
```

يصيّر هذا وسوم Twitter المطابقة:

```html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Introducing Laravel Head">
<meta name="twitter:description" content="A fluent API for Laravel document head metadata.">
<meta name="twitter:image" content="https://example.com/social.jpg">
<meta name="twitter:image:alt" content="Introducing Laravel Head">
```

ويمكنك تخصيص صفحات بعينها بقيم Twitter صريحة:

```php
Head::twitter(title: $post->social_title)
    ->twitterImage($post->social_image_url, alt: $post->title);
```

تقبل البيانات الوصفية للمسار `twitter` و`twitterImage`.

<a name="theme-colors"></a>
## ألوان المظهر

يمكنك ضبط ألوان المظهر (theme colors) على المستوى العام، أو لكل مسار، أو وقت التنفيذ:

```php
Head::themeColor('#0f172a');
```

يصيّر هذا وسم `<meta name="theme-color">`. ولألوان المظهر الخاصة بوسائط عرض معينة (media)، يمكنك استخدام التعداد `Media`:

```php
use Laravel\Head\Enums\Media;

Head::themeColor('#ffffff', media: Media::Light)
    ->themeColor('#111827', media: Media::Dark);
```

يتضمن التعداد `Media` أيضًا `Portrait` و`Landscape`. ويقبل الوسيط `media` كذلك سلسلة استعلام وسائط (media query) مخصصة.

تدعم البيانات الوصفية للمسار لون مظهر واحدًا عبر المفتاح `camelCase` نفسه:

```php
Route::view('/dashboard', 'dashboard')->withHead(
    themeColor: '#0f172a',
);
```

<a name="app-metadata-and-icons"></a>
## بيانات التطبيق الوصفية والأيقونات

يتضمن Laravel Head توابع للبيانات الوصفية الشائعة للمتصفح والتطبيق:

```php
use Laravel\Head\Enums\ImageType;
use Laravel\Head\Enums\Media;

Head::applicationName('Laravel')
    ->colorScheme('light dark')
    ->referrer('strict-origin-when-cross-origin')
    ->viewport('width=device-width, initial-scale=1')
    ->appleWebAppTitle('Laravel')
    ->webAppCapable()
    ->appleWebAppStatusBarStyle('black')
    ->favicon('/favicon.svg', type: ImageType::Svg)
    ->icon('/favicon-32x32.png', type: ImageType::Png, sizes: '32x32')
    ->appleTouchIcon('/apple-touch-icon.png', sizes: '180x180')
    ->appleTouchStartupImage('/launch.png', media: Media::Portrait)
    ->maskIcon('/safari-pinned-tab.svg', color: '#111827')
    ->manifest('/site.webmanifest');
```

التابع `favicon` اسم مستعار للتابع `icon`، ويقبل وسائط `type` و`sizes` و`media` نفسها.

تستخدم البيانات الوصفية للمسار الأسماء نفسها:

```php
use Laravel\Head\Enums\ImageType;
use Laravel\Head\Enums\Media;

Route::view('/dashboard', 'dashboard')->withHead(
    applicationName: 'Laravel',
    colorScheme: 'light dark',
    appleWebAppTitle: 'Laravel',
    webAppCapable: true,
    appleWebAppStatusBarStyle: 'black',
    favicon: [
        ['href' => '/favicon.svg', 'type' => ImageType::Svg],
        ['href' => '/favicon-32x32.png', 'type' => ImageType::Png, 'sizes' => '32x32'],
    ],
    appleTouchIcon: ['href' => '/apple-touch-icon.png', 'sizes' => '180x180'],
    appleTouchStartupImage: ['href' => '/launch.png', 'media' => Media::Portrait],
    manifest: '/site.webmanifest',
);
```

<a name="progressive-web-apps"></a>
## تطبيقات الويب التقدمية

يضبط التابع `pwa` وسوم `<head>` الشائعة في المستند اللازمة لتطبيق ويب قابل للتثبيت:

```php
Head::pwa(
    name: 'Laravel',
    manifest: '/site.webmanifest',
    themeColor: '#0f172a',
    appleTouchIcon: '/apple-touch-icon.png',
    appleWebAppStatusBarStyle: 'black',
);
```

يصيّر هذا اسم التطبيق، ورابط بيان تطبيق الويب (web application manifest)، والبيانات الوصفية الخاصة بوضع التشغيل المستقل في iOS. ويُصيَّر أيضًا لون المظهر، ونمط شريط الحالة في Apple، وأيقونة اللمس في Apple، إذا وُفّرت. أما إنشاء بيان تطبيق الويب وتسجيل service worker فيبقيان من مسؤولية تطبيقك.

يمكنك استخدام التابع `pwa` في القيم الافتراضية أو في البيانات الوصفية وقت التنفيذ. وتدعم البيانات الوصفية للمسار الخصائص المفردة الموضحة أعلاه.

<a name="performance-and-discovery"></a>
## الأداء والاكتشاف

يصيّر Laravel Head تلميحات الأداء، وروابط التقسيم إلى صفحات، وبدائل اللغات المحلية (locale alternates)، وروابط اكتشاف الخلاصات (feeds):

```php
Head::preload(asset('fonts/inter.woff2'), as: 'font', crossorigin: true)
    ->prefetch(asset('images/next.webp'))
    ->preconnect('https://cdn.example.com')
    ->dnsPrefetch('https://analytics.example.com')
    ->paginate($posts)
    ->alternates([
        'en' => 'https://example.com/en/about',
        'fr' => 'https://example.com/fr/about',
        'x-default' => 'https://example.com/about',
    ])
    ->feed('/feed', title: 'Laravel RSS')
    ->feed('/feed.atom', type: 'atom', title: 'Laravel Atom');
```

في الأصول المحلية، يحدّد التابعان `preloadAsset()` و`prefetchAsset()` الرابط عبر الدالة المساعدة `asset()`، ويكتشفان السمة `as` من امتداد الملف. وتتضمن عمليات التحميل المسبق للخطوط السمة `crossorigin` تلقائيًا، وهي مطلوبة بموجب مواصفة التحميل المسبق حتى للخطوط من المصدر نفسه:

```php
Head::preloadAsset('fonts/inter.woff2')
    ->prefetchAsset('images/next.webp');
```

```html
<link rel="preload" href="https://example.com/fonts/inter.woff2" as="font" crossorigin>
<link rel="prefetch" href="https://example.com/images/next.webp" as="image">
```

يمكنك تمرير `as` صراحةً لتجاوز الاكتشاف. وسيرمي التابع `preloadAsset` استثناءً عندما يتعذر اكتشاف السمة `as` من الامتداد، لأن المتصفحات تتجاهل التحميل المسبق الذي لا يحمل هذه السمة؛ أما التابع `prefetchAsset` فيكتفي بعدم إدراجها.

<a name="custom-tags"></a>
## الوسوم المخصصة

للوسوم التي لا يوجد لها تابع مخصص، استخدم `meta()` و`link()`:

```php
Head::meta('format-detection', 'telephone=no')
    ->meta('article:author', $post->author->name)
    ->link('search', '/opensearch.xml', [
        'type' => 'application/opensearchdescription+xml',
        'title' => 'Laravel Search',
    ])
    ->link('me', 'https://social.example.com/@laravel');
```

يمكنك إضافة استعلام وسائط إلى وسم meta عندما ينبغي أن يطبّق المتصفح الوسم فقط عند تحقق شروط معينة:

```php
use Laravel\Head\Enums\Media;

Head::meta('theme-color', '#ffffff', media: Media::Light)
    ->meta('theme-color', '#111827', media: Media::Dark);
```

يستخدم التابع `meta` السمة `name` لوسوم meta العادية. أما مع المفاتيح التي تستخدم عادةً السمة `property`، مثل Open Graph (`og:`) أو بيانات المقال الوصفية (`article:`)، فينتقل التابع إلى هذه السمة تلقائيًا:

```php
Head::meta('description', 'About Laravel')
    ->meta('og:title', 'About Laravel');
```

```html
<meta name="description" content="About Laravel">
<meta property="og:title" content="About Laravel">
```

يمكنك تمرير `property: true` أو `property: false` لاختيار إحدى السمتين صراحةً.

<a name="schemas"></a>
## المخططات

تغطي منشئات المخططات (schemas) المضمَّنة أنواع JSON-LD الشائعة:

```php
use Laravel\Head\Enums\OfferAvailability;
use Laravel\Head\Facades\Schema;

Head::schema(
    Schema::product()
        ->name($product->name)
        ->offers(
            Schema::offer()
                ->price($product->price)
                ->currency('USD')
                ->availability(OfferAvailability::InStock)
        )
);
```

توابع المصنع المضمَّنة هي `article` و`blogPosting` و`product` و`offer` و`brand` و`breadcrumbs` و`faq` و`organization` و`person` و`webPage` و`webSite`. وأي تابع مصنع غير معروف ينشئ كائن مخطط عامًا، فيمكنك مع ذلك التعبير عن أنواع schema.org المخصصة.

عندما تكون بيانات مخطط JSON-LD غير صالحة، يرمي Laravel Head استثناءً في البيئات غير الإنتاجية، ويسجّل تحذيرًا في بيئة الإنتاج.

<a name="breadcrumbs"></a>
### مسارات التنقل (Breadcrumbs)

يمكن إضافة عناصر مسار التنقل واحدًا واحدًا أو دفعة واحدة. وتُسند المواضع تلقائيًا بحسب ترتيب إضافة العناصر:

```php
Head::schema(
    Schema::breadcrumbs()->items([
        'Home' => route('home'),
        'Shop' => route('shop.index'),
        'Shoes' => route('shop.category', 'shoes'),
    ])
);
```

يمكنك استخدام التابع `item` لإلحاق عنصر واحد من مسار التنقل:

```php
Schema::breadcrumbs()
    ->item('Home', route('home'))
    ->item('Shop', route('shop.index'));
```

<a name="faqs"></a>
### الأسئلة الشائعة

تتبع مدخلات الأسئلة الشائعة النمط نفسه. يمكنك إضافتها واحدة تلو الأخرى باستخدام التابع `question`، أو دفعة واحدة باستخدام التابع `questions`:

```php
Head::schema(
    Schema::faq()->questions([
        'What is Laravel Head?' => 'A fluent API for managing the document head.',
        'Is it free?' => 'Yes, it is open source.',
    ])
);
```

<a name="custom-schemas"></a>
### المخططات المخصصة

يمكنك تسجيل أنواع مخططات مخصصة صراحةً:

```php
use DateTimeInterface;
use Laravel\Head\Facades\Schema;
use Laravel\Head\Schema\SchemaObject;
use Laravel\Head\SchemaType;

#[SchemaType('JobPosting')]
class JobPosting extends SchemaObject
{
    public function title(string $title): static
    {
        return $this->set('title', $title);
    }

    public function datePosted(DateTimeInterface|string $date): static
    {
        return $this->date('datePosted', $date);
    }
}

Schema::register(JobPosting::class);

Head::schema(
    Schema::jobPosting()
        ->title('Senior Laravel Developer')
        ->datePosted(now())
);
```

<a name="rendering"></a>
## التصيير

يحوّل Laravel Head البيانات الوصفية للصفحة إلى وسوم للاستجابة الحالية. وتعتمد طريقة تصيير هذه الوسوم على حزمة التقنيات التي يستخدمها تطبيقك.

يعتمد التوجيه (directive) `@head` والعناصر المصيَّرة التي يشاركها Laravel Head مع Inertia عبر الخاصية `head` على مصيّر HTML. أما `Head::toArray()` فيعتمد على مصيّر المصفوفات، وهو مخصص للتطبيقات التي تحتاج إلى البيانات الوصفية النهائية في صورة بيانات منظَّمة.

<a name="blade"></a>
### Blade

صيّر الوسوم المتراكمة داخل `<head>` في تخطيطك باستخدام التوجيه `@head`:

```blade
<head>
    <meta charset="utf-8">
    @head
</head>
```

يصيّر التوجيه `@head` بصورة متزامنة (synchronous)، لذلك ينبغي أن تعرّف البيانات الوصفية للصفحة قبل تصيير التخطيط.

<a name="livewire"></a>
### Livewire

تستخدم تطبيقات Livewire التوجيه `@head` نفسه في تخطيط المستند:

```blade
<head>
    @head
</head>

<body>
    {{ $slot }}

    @livewireScripts
</body>
```

لا يلزم أي إعداد خاص بـLivewire. تُحدَّد البيانات الوصفية في Laravel Head لكل طلب، ويقتصر نطاق الكائن الذي يحدّدها (resolver) على الطلب الواحد. ولذلك يجلب كل انتقال عبر `wire:navigate` مستندًا جديدًا يعكس ناتج `@head` فيه البيانات الوصفية لمسار الوجهة. وتتلقى الصفحات التي يُنتقل إليها باستخدام `wire:navigate` البيانات الوصفية المناسبة للمسار ووقت التنفيذ والأخطاء دون الحاجة إلى شيفرة head على مستوى المكوّن.

<a name="inertia"></a>
### Inertia

استخدم التوجيه `@head` نفسه في القالب الجذري لتطبيق Inertia، إلى جانب مكوّنات Inertia نفسه:

```blade
<html>
<head>
    <meta charset="utf-8">
    @head

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    <x-inertia::head />
</head>
<body>
    <x-inertia::app />
</body>
</html>
```

عندما يكون Inertia مثبّتًا، يشارك Laravel Head تلقائيًا قسم head الذي تديره الصفحة على هيئة مصفوفة من سلاسل نصية لعناصر مصيَّرة، تحت الخاصية `head` في كل كائن صفحة:

```json
{
    "props": {
        "head": [
            "<title data-inertia=\"title\">Dashboard - Laravel</title>",
            "<meta data-inertia=\"description\" name=\"description\" content=\"Your application overview.\">"
        ]
    }
}
```

فعّل الخيار `serverHead` في Inertia في كل موضع يستدعي فيه تطبيقك `createInertiaApp()`. ويتوفر هذا الخيار في Inertia 3.5 والإصدارات الأحدث:

```js
createInertiaApp({
    // ...
    serverHead: true,
});
```

لكل عنصر تديره الصفحة مفتاح `data-inertia` ثابت. يصيّر التوجيه `@head` المستند الأولي، ثم يتبنّى Inertia هذه العناصر ويُبقيها متزامنة أثناء الزيارات العادية، و[الزيارات الفورية](https://inertiajs.com/docs/v3/the-basics/instant-visits)، والتنقل للخلف وللأمام. وتكون العناصر موجودة في استجابة HTML الأولية، فيمكن لزواحف محركات البحث وروبوتات معاينة الروابط قراءتها دون تنفيذ JavaScript. ولا حاجة إلى مكوّن `<Head>` من جهة العميل.

يعمل هذا مع [التصيير من جهة الخادم (SSR)](https://inertiajs.com/docs/v3/advanced/server-side-rendering) أو بدونه. وإذا كان لتطبيقك نقطة دخول SSR منفصلة، ففعّل `serverHead` هناك أيضًا. ويزيل Laravel Head تلقائيًا تكرار العناصر التي تديرها الصفحة بين `@head` و`<x-inertia::head />`، بغض النظر عن ترتيبها، مع الحفاظ على عناصر head الأخرى التي ينتجها SSR في JavaScript.

> [!NOTE]
> عند إضافة Laravel Head إلى تطبيق Inertia قائم، أزل أي دوال رد نداء (callbacks) خاصة بالعنوان من `resources/js/app.tsx` و`resources/js/ssr.tsx` حتى يتمكن Laravel Head من إدارة عنوان المستند النهائي، وانقل الوسوم التي يديرها [مكوّن `<Head>`](https://inertiajs.com/docs/v3/the-basics/title-and-meta) في Inertia إلى Laravel Head كي لا يعرّف الاثنان العنصر نفسه.

تُحذف الخاصية `head` من استجابات إعادة التحميل الجزئي، فيحتفظ Inertia بقسم head لآخر صفحة كاملة. وبالمثل تحتفظ الزيارات الفورية بقسم head الحالي حتى تصل الاستجابة المطلوبة في الخلفية. وإذا كان تطبيقك يستخدم الخاصية `head` بالفعل، فغيّر اسمها في مزوّد خدمة:

```php
use Laravel\Head\Facades\Head;

public function boot(): void
{
    Head::inertia(prop: '_head');
}
```

ثم وجّه Inertia إلى الخاصية نفسها باستخدام `serverHead: '_head'`.

<a name="static-inertia-tags"></a>
#### وسوم Inertia الثابتة

ينبغي أن تُعرَّف معظم الوسوم في القيم الافتراضية أو البيانات الوصفية للمسار أو البيانات الوصفية وقت التنفيذ، حتى يتمكن Laravel Head من تحديد القيمة الصحيحة لكل صفحة. استخدم الوسوم العامة لـInertia (Inertia globals) فقط لوسوم المستند التي تُصيَّر في استجابة HTML الأولى ولا يغيّرها Inertia بقية الجلسة.

سجّلها في مزوّد خدمة باستخدام `Head::inertiaGlobals()`:

```php
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::inertiaGlobals(function (HeadBuilder $head) {
    $head
        ->viewport('width=device-width, initial-scale=1')
        ->colorScheme('light dark')
        ->icon('/favicon.svg', type: 'image/svg+xml')
        ->appleTouchIcon('/apple-touch-icon.png', sizes: '180x180')
        ->manifest('/site.webmanifest');
});
```

تُستبعد الوسوم العامة لـInertia من الخاصية `head`، وتُصيَّر دون سمات الملكية `data-inertia`، ولا تُحدَّث أبدًا بعد الاستجابة الأولى. وهي مناسبة لتلميحات المتصفح الثابتة مثل viewport ونمط الألوان والأيقونات المصغّرة (favicons) وأيقونات اللمس وملفات البيان (manifests). أما إذا كان الوسم خاصًا بصفحة معينة، أو مهمًا لتحسين محركات البحث، أو قد يُتجاوز لاحقًا، فضعه في `defaults` أو البيانات الوصفية للمسار أو البيانات الوصفية وقت التنفيذ بدلًا من ذلك.

يمكن للتطبيقات التي تحتاج إلى البيانات الوصفية النهائية في صورة بيانات منظَّمة بدلًا من الوسوم المصيَّرة استدعاء `Head::toArray()`. وتتضمن البيانات المُرجَعة العناوين، وقيم Open Graph، ومخططات JSON-LD، وغيرها من البيانات الوصفية النهائية.
