# Laravel Head

- [مقدمة](#introduction)
- [التثبيت](#installation)
- [بداية سريعة](#quickstart)
- [ترتيب الأولوية](#resolution-precedence)
- [تعريف الـ metadata](#defining-metadata)
    - [القيم الافتراضية](#defaults)
    - [الـ metadata الخاص بالـ route](#route-metadata)
    - [الـ metadata وقت التشغيل](#runtime-metadata)
    - [صفحات الأخطاء](#error-pages)
- [Open Graph](#open-graph)
    - [بطاقات X / Twitter](#twitter-cards)
- [ألوان المظهر](#theme-colors)
- [الـ metadata الخاص بالتطبيق والأيقونات](#app-metadata-and-icons)
- [تطبيقات الويب التقدمية](#progressive-web-apps)
- [الأداء والاكتشاف](#performance-and-discovery)
- [الوسوم المخصصة](#custom-tags)
- [الـ schemas](#schemas)
    - [مسارات التنقل](#breadcrumbs)
    - [الأسئلة الشائعة](#faqs)
    - [الـ schemas المخصصة](#custom-schemas)
- [الـ rendering](#rendering)
    - [Blade](#blade)
    - [Livewire](#livewire)
    - [Inertia](#inertia)

<a name="introduction"></a>
## مقدمة

يوفّر الـ package [Laravel Head](https://github.com/laravel/head) API سلسًا (fluent) لإدارة عنصر `<head>` في مستند تطبيقك، بما في ذلك العنوان ووسوم `meta`، والـ metadata الخاص بـ Open Graph، وروابط canonical، والـ directives الخاصة بالروبوتات (robots)، وتلميحات الأداء، والبيانات المنظَّمة. وهو يعمل مع Blade وLivewire وInertia.

<a name="installation"></a>
## التثبيت

يمكنك تثبيت Laravel Head باستخدام الـ package manager Composer:

```shell
composer require laravel/head
```

<a name="quickstart"></a>
## بداية سريعة

سجّل القيم الافتراضية العامة للموقع في الـ service provider:

```php
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(fn (HeadBuilder $head) => $head
    ->title('Laravel', suffix: ' - Laravel')
    ->description('Build something great.'));
```

اضبط الـ metadata الخاص بالصفحة وقت التشغيل (runtime):

```php
Head::title($post->title)
    ->description($post->description);
```

ثم اعمل render للوسوم النهائية في الـ layout الخاص بتطبيقك:

```blade
<head>
    @head
</head>
```

<a name="resolution-precedence"></a>
## ترتيب الأولوية

يُحدَّد الـ metadata الخاص بالصفحة من خمس طبقات، مرتبة من الأدنى أولوية إلى الأعلى:

1. القيم الافتراضية للصفحة
2. الـ metadata الخاص بالـ route group
3. الـ metadata الخاص بالـ route
4. الـ metadata وقت التشغيل
5. الـ metadata الخاص بالأخطاء

تحلّ الطبقات الأعلى محل الطبقات الأدنى حقلًا بحقل. فعلى سبيل المثال، يحلّ عنوان محدَّد وقت التشغيل (runtime) محل عنوان الـ route دون أن يحلّ محل وصف الـ route. وتشرح الأقسام التالية كيفية ضبط الـ metadata في كل طبقة. وللاطّلاع على كيفية عمل render للـ metadata النهائي في Blade وLivewire وInertia، راجع [الـ rendering](#rendering).

<a name="defining-metadata"></a>
## تعريف الـ metadata

يتيح لك Laravel Head تعريف الـ metadata باستخدام القيم الافتراضية العامة للموقع، والـ metadata الخاص بالـ routes، والاستدعاءات التي تتم وقت التشغيل (runtime)، وتعريفات صفحات الأخطاء.

<a name="defaults"></a>
### القيم الافتراضية

سجّل القيم الافتراضية للصفحات في الـ service provider:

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

القيم الافتراضية هي الطبقة الأدنى أولوية بين طبقات الـ metadata الخاص بالصفحة. فإذا لم يضبط أي route أو استدعاء وقت التشغيل (runtime) أو الـ metadata الخاص بالأخطاء عنوانًا، فسيُعرض `Laravel` كما هو. وعندما تضبط طبقة أعلى عنوان الصفحة، تُطبَّق اللاحقة الموروثة، فيُعرض `Head::title('About')` على هيئة `About - Laravel`. مرّر `exact: true` للعناوين التي ينبغي أن تتجاهل البادئة أو اللاحقة الموروثة.

يعرض استدعاء `Head::canonical()` رابط canonical باستخدام رابط الطلب (request) الحالي. ولتحديد رابط صريح، مرّر سلسلة نصية (string) مثل `Head::canonical('/about')`. تُحوَّل روابط canonical افتراضيًا إلى صيغة `https` الموحّدة؛ مرّر `forceHttps: false` للحفاظ على بروتوكول الطلب (scheme).

يمكن تمرير الـ directives الخاصة بالروبوتات على هيئة سلسلة نصية خام، أو حالات من الـ enum `RobotsRule`، أو قائمة تجمع بين الصيغتين. تُعرض القوائم على هيئة directives مفصولة بفواصل، فيُنتج `Head::robots([RobotsRule::NoIndex, RobotsRule::NoFollow])` القيمة `noindex, nofollow`.

وللتسهيل، تعرض الدالة `searchableByRobots` القيمة `all`، بينما تعرض الدالة `hiddenFromRobots` القيمة `none`.

<a name="route-metadata"></a>
### الـ metadata الخاص بالـ route

يمكنك تعريف الـ metadata مباشرةً على الـ routes، وهذا مفيد بصورة خاصة للصفحات شبه الثابتة التي يُعرف الـ metadata الخاص بها مسبقًا.

<a name="routes-and-groups"></a>
#### الـ routes والـ route groups

```php
Route::view('/contact', 'contact')
    ->name('contact')
    ->withHead(
        title: 'Contact Us',
        description: 'Get in touch.',
    );
```

يمكن تطبيق الـ metadata المشترك للـ routes على الـ route group في أي موضع من سلسلة الاستدعاءات:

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

ويمكنك أيضًا تعريف الـ metadata للـ resource routes والـ singleton routes:

```php
Route::resource('posts', PostController::class)->withHead(
    robots: 'index, follow',
);

Route::singleton('profile', ProfileController::class)->withHead(
    title: 'Your Profile',
);
```

تخزّن الدالة `withHead` مصفوفات (array) عادية عبر الـ API الأصلي للـ metadata الخاص بالـ routes في Laravel. وهي مكافئة لاستدعاء الدالة `metadata` مع تضمين السمات (attribute) تحت المفتاح `head`، ولذلك يبقى الـ metadata متوافقًا مع الـ routes المحفوظة في الـ cache.

الوسائط (argument) المسمّاة محصورة عمدًا في خصائص (property) الـ routes المضمَّنة في Laravel Head، حتى تتمكن المحررات وأدوات التحليل الساكن من اكتشاف الأسماء المكتوبة خطأً. أما سمات الـ routes التي تسجّلها منشئات الوسوم المخصصة فيمكن تمريرها عبر `extensions`:

```php
Route::get('/article', ArticleController::class)->withHead(
    title: 'Article',
    extensions: ['readingTime' => 4],
);
```

<a name="supported-properties"></a>
#### الخصائص المدعومة

تتطابق خصائص (property) الـ routes المدعومة مع أسماء دوال الصنف (method) في المنشئ السلس (fluent):

| الفئة | الخصائص |
| --- | --- |
| المستند | `title`, `description`, `canonical`, `robots` |
| الـ metadata الخاص بالتطبيق | `themeColor`, `applicationName`, `colorScheme`, `referrer`, `viewport`, `appleWebAppTitle`, `webAppCapable`, `appleWebAppStatusBarStyle` |
| التواصل الاجتماعي | `og`, `ogImage`, `ogVideo`, `ogAudio`, `twitter`, `twitterImage` |
| الأداء | `preload`, `prefetch`, `preconnect`, `dnsPrefetch` |
| الاكتشاف | `alternates`, `feed`, `icon`, `favicon`, `appleTouchIcon`, `appleTouchStartupImage`, `maskIcon`, `manifest` |
| البيانات المنظَّمة | `schema` |
| الوسوم المخصصة | `meta`, `link` |

تستخدم أسماء الخيارات المتداخلة (nested) نمط `camelCase` نفسه المستخدم في الـ API السلس، مثل `forceHttps` و`siteName` و`secureUrl`.

تقبل الخصائص القابلة للتكرار، مثل `ogImage` و`preload` و`feed` و`schema` و`icon` و`appleTouchStartupImage`، قيمة واحدة أو قائمة.

<a name="runtime-metadata"></a>
### الـ metadata وقت التشغيل

عندما لا تكون القيمة معروفة حتى يصل الطلب (request)، مثل عنوان مقال يجري عرضه، يمكنك ضبطها وقت التشغيل (runtime):

```php
use Laravel\Head\Facades\Head;

public function __invoke(Post $post): Response
{
    Head::title($post->title);

    // ...
}
```

تتجاوز (override) استدعاءات وقت التشغيل التي تتم عبر الـ facade `Head` الـ metadata الخاص بالـ route في البيانات التي تعتمد على الطلب. وأكثر الأماكن شيوعًا لهذه الاستدعاءات هي الـ controllers والـ actions:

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

تُدمج استدعاءات وقت التشغيل المتعددة بحسب ترتيب تنفيذها. وفي الحقول ذات القيمة الواحدة مثل العنوان والوصف ورابط canonical والـ directives الخاصة بالروبوتات، يكون للاستدعاء اللاحق الأسبقية. أما الحقول القابلة للتكرار فتحتفظ بعدة مدخلات، لكن إضافة المفتاح نفسه مرة أخرى تحدّث المدخل السابق. وفي الدالة `ogImage` يكون الرابط هو المفتاح:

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

تعمل ملفات وسائط Open Graph (media) الموروثة من قيمك الافتراضية بوصفها قيمة احتياطية. وعندما يعرّف الـ metadata الخاص بالـ route أو الـ metadata وقت التشغيل أو الـ metadata الخاص بالأخطاء ملفات وسائط خاصة به من النوع (type) نفسه، تُستبدل ملفات الوسائط الافتراضية بدلًا من دمجها، فتكون لـ `og:image` الخاصة بالصفحة الأسبقية على الصورة الافتراضية العامة للموقع.

يمكنك تعريف الـ metadata الشرطي بأسلوب سلس (fluent) باستخدام الدالتين `when` و`unless`:

```php
Head::title($post->title)
    ->when($post->isDraft(), fn ($head) => $head->hiddenFromRobots());
```

<a name="error-pages"></a>
### صفحات الأخطاء

عادةً ما ينبغي أن تسجّل الـ metadata الخاص بالأخطاء داخل الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك:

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

تقبل الدالتان `defaults` و`status` أيضًا الـ callback نفسه الخاص بالمنشئ السلس (fluent) المستخدم في `Head::defaults()`:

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

عندما تُعرض استجابة (response) لحالة خطأ مسجَّلة، تكون لذلك الـ metadata الأسبقية على كل الطبقات الأخرى.

يكتشف Laravel حالة الاستجابة تلقائيًا عند عمل render للـ view الخاص بالخطأ أو عند تنفيذ الـ hook الخاص بمرحلة الاستجابة مثل الدالة `handleExceptionsUsing()` في Inertia. وإذا عملت render لاستجابة خطأ داخل الـ callback `$exceptions->render()`، فاستدعِ `Head::status(404)` قبل الـ render حتى يُطبَّق الـ metadata الخاص بالأخطاء.

<a name="open-graph"></a>
## Open Graph

يمكنك ضبط خصائص (property) Open Graph باستخدام الدالة `og`. ويمكن إضافة ملفات وسائط Open Graph (media) القابلة للتكرار عبر الدوال ذات المستوى الأعلى، وهي تقبل الوسائط (argument) المسمّاة مباشرةً:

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

تقبل الدوال `ogImage` و`ogVideo` و`ogAudio` رابط URL وسيطًا أول، إضافةً إلى وسائط مسمّاة اختيارية مثل `alt` و`width` و`height` و`type` و`secureUrl` حيثما تدعمها مواصفة Open Graph.

يمكنك تمرير أنواع (type) MIME للصور على هيئة حالات الـ enum `ImageType` في أي موضع يقبل فيه الـ API نوع صورة `type`، مثل `ImageType::Svg` و`ImageType::Png` و`ImageType::Jpeg` و`ImageType::Webp`.

وللحصول على صورة Open Graph واحدة دون سمات (attribute) أخرى، يمكنك تمرير الوسيط المسمّى `image` إلى الدالة `og`:

```php
Head::og(
    type: OgType::Website,
    title: $page->title,
    description: $page->description,
    image: $page->og_image_url,
);
```

يكتب الاستدعاءان `og(image: ...)` و`ogImage(...)` في قائمة الصور الداخلية نفسها، فاستخدم ما هو أوضح تعبيرًا في موضع الاستدعاء. ويمكنك استخدام الدالة [`meta`](#custom-tags) لإضافات Open Graph المخصصة مثل خصائص المنتج أو المقال.

> [!NOTE]
> يملأ `title` و`description` الخاصان بالمستند تلقائيًا قيمتي `og:title` و`og:description` إذا كانتا غير موجودتين.

عندما تعرض صفحة وسوم Open Graph دون `url`، يستخدم Laravel Head [رابط canonical](#defaults) الخاص بالصفحة قيمةً لـ `og:url`. ولأن رابط canonical يُحدَّد لكل طلب (request)، يمكنك تسجيل الاثنين معًا في قيمك الافتراضية:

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

إذا لم يُضبط رابط canonical، يُحذف `og:url`. وتكون للقيمة `url` الصريحة الممرَّرة إلى الدالة `og` الأسبقية دائمًا على رابط canonical.

<a name="twitter-cards"></a>
### بطاقات X / Twitter

لعرض بطاقات X / Twitter من العنوان والوصف والصورة نفسها المستخدمة في Open Graph، سجّل `twitter()` في قيمك الافتراضية:

```php
use Laravel\Head\Enums\TwitterCard;
use Laravel\Head\Facades\Head;
use Laravel\Head\HeadBuilder;

Head::defaults(fn (HeadBuilder $head) => $head->twitter(
    card: TwitterCard::SummaryWithLargeImage,
));
```

ثم اضبط الـ metadata على مستوى الصفحة:

```php
Head::title('Introducing Laravel Head')
    ->description('A fluent API for Laravel document head metadata.')
    ->ogImage('https://example.com/social.jpg', alt: 'Introducing Laravel Head');
```

يعرض هذا وسوم Twitter المطابقة:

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

يقبل الـ metadata الخاص بالـ route `twitter` و`twitterImage`.

<a name="theme-colors"></a>
## ألوان المظهر

يمكنك ضبط ألوان المظهر (theme colors) على المستوى العام، أو لكل route، أو وقت التشغيل (runtime):

```php
Head::themeColor('#0f172a');
```

يعرض هذا وسم `<meta name="theme-color">`. ولألوان المظهر الخاصة بوسائط عرض معينة (media)، يمكنك استخدام الـ enum `Media`:

```php
use Laravel\Head\Enums\Media;

Head::themeColor('#ffffff', media: Media::Light)
    ->themeColor('#111827', media: Media::Dark);
```

يتضمن الـ enum `Media` أيضًا `Portrait` و`Landscape`. ويقبل الوسيط (argument) `media` كذلك سلسلة نصية (string) مخصصة من نوع media query.

يدعم الـ metadata الخاص بالـ route لون مظهر واحدًا عبر المفتاح `camelCase` نفسه:

```php
Route::view('/dashboard', 'dashboard')->withHead(
    themeColor: '#0f172a',
);
```

<a name="app-metadata-and-icons"></a>
## الـ metadata الخاص بالتطبيق والأيقونات

يتضمن Laravel Head دوال للـ metadata الشائع الخاص بالمتصفح والتطبيق:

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

الدالة `favicon` اسم مستعار (alias) للدالة `icon`، وتقبل الوسائط (argument) `type` و`sizes` و`media` نفسها.

يستخدم الـ metadata الخاص بالـ route الأسماء نفسها:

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

تضبط الدالة `pwa` وسوم `<head>` الشائعة في المستند اللازمة لتطبيق ويب قابل للتثبيت:

```php
Head::pwa(
    name: 'Laravel',
    manifest: '/site.webmanifest',
    themeColor: '#0f172a',
    appleTouchIcon: '/apple-touch-icon.png',
    appleWebAppStatusBarStyle: 'black',
);
```

يعرض هذا اسم التطبيق، ورابط بيان تطبيق الويب (web application manifest)، والـ metadata الخاص بوضع التشغيل المستقل في iOS. ويُعرض أيضًا لون المظهر، ونمط شريط الحالة في Apple، وأيقونة اللمس في Apple، إذا وُفّرت. أما إنشاء بيان تطبيق الويب وتسجيل service worker فيبقيان من مسؤولية تطبيقك.

يمكنك استخدام الدالة `pwa` في القيم الافتراضية أو في الـ metadata وقت التشغيل (runtime). ويدعم الـ metadata الخاص بالـ route الخصائص (property) المفردة الموضحة أعلاه.

<a name="performance-and-discovery"></a>
## الأداء والاكتشاف

يعرض Laravel Head تلميحات الأداء، وروابط الـ pagination، وبدائل اللغات المحلية (locale)، وروابط اكتشاف الخلاصات (feeds):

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

في الأصول المحلية، تحدّد الدالتان `preloadAsset()` و`prefetchAsset()` الرابط عبر الـ helper `asset()`، وتكتشفان السمة `as` من امتداد الملف. وتتضمن عمليات التحميل المسبق للخطوط السمة `crossorigin` تلقائيًا، وهي مطلوبة بموجب مواصفة التحميل المسبق حتى للخطوط من المصدر نفسه:

```php
Head::preloadAsset('fonts/inter.woff2')
    ->prefetchAsset('images/next.webp');
```

```html
<link rel="preload" href="https://example.com/fonts/inter.woff2" as="font" crossorigin>
<link rel="prefetch" href="https://example.com/images/next.webp" as="image">
```

يمكنك تمرير `as` صراحةً لتجاوز (override) الاكتشاف. وسترمي الدالة `preloadAsset` استثناءً (exception) عندما يتعذر اكتشاف السمة `as` من الامتداد، لأن المتصفحات تتجاهل التحميل المسبق الذي لا يحمل هذه السمة (attribute)؛ أما الدالة `prefetchAsset` فتكتفي بعدم إدراجها.

<a name="custom-tags"></a>
## الوسوم المخصصة

للوسوم التي لا توجد لها دالة مخصصة، استخدم `meta()` و`link()`:

```php
Head::meta('format-detection', 'telephone=no')
    ->meta('article:author', $post->author->name)
    ->link('search', '/opensearch.xml', [
        'type' => 'application/opensearchdescription+xml',
        'title' => 'Laravel Search',
    ])
    ->link('me', 'https://social.example.com/@laravel');
```

يمكنك إضافة media query إلى وسم meta عندما ينبغي أن يطبّق المتصفح الوسم فقط عند تحقق شروط معينة:

```php
use Laravel\Head\Enums\Media;

Head::meta('theme-color', '#ffffff', media: Media::Light)
    ->meta('theme-color', '#111827', media: Media::Dark);
```

تستخدم الدالة `meta` السمة `name` لوسوم meta العادية. أما مع المفاتيح التي تستخدم عادةً السمة `property`، مثل Open Graph (`og:`) أو الـ metadata الخاص بالمقال (`article:`)، فتنتقل الدالة إلى هذه السمة (attribute) تلقائيًا:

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
## الـ schemas

تغطي منشئات الـ schemas المضمَّنة أنواع (type) JSON-LD الشائعة:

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

دوال الـ factory المضمَّنة هي `article` و`blogPosting` و`product` و`offer` و`brand` و`breadcrumbs` و`faq` و`organization` و`person` و`webPage` و`webSite`. وأي دالة factory غير معروفة تنشئ كائن (object) schema عامًا، فيمكنك مع ذلك التعبير عن أنواع schema.org المخصصة.

عندما تكون بيانات الـ schema الخاص بـ JSON-LD غير صالحة، يرمي Laravel Head استثناءً (exception) في البيئات غير الإنتاجية، ويسجّل تحذيرًا في بيئة الإنتاج.

<a name="breadcrumbs"></a>
### مسارات التنقل

يمكن إضافة عناصر مسار التنقل (breadcrumb) واحدًا واحدًا أو دفعة واحدة. وتُسند المواضع تلقائيًا بحسب ترتيب إضافة العناصر:

```php
Head::schema(
    Schema::breadcrumbs()->items([
        'Home' => route('home'),
        'Shop' => route('shop.index'),
        'Shoes' => route('shop.category', 'shoes'),
    ])
);
```

يمكنك استخدام الدالة `item` لإلحاق عنصر واحد من مسار التنقل:

```php
Schema::breadcrumbs()
    ->item('Home', route('home'))
    ->item('Shop', route('shop.index'));
```

<a name="faqs"></a>
### الأسئلة الشائعة

تتبع مدخلات الأسئلة الشائعة النمط نفسه. يمكنك إضافتها واحدة تلو الأخرى باستخدام الدالة `question`، أو دفعة واحدة باستخدام الدالة `questions`:

```php
Head::schema(
    Schema::faq()->questions([
        'What is Laravel Head?' => 'A fluent API for managing the document head.',
        'Is it free?' => 'Yes, it is open source.',
    ])
);
```

<a name="custom-schemas"></a>
### الـ schemas المخصصة

يمكنك تسجيل أنواع (type) schema مخصصة صراحةً:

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
## الـ rendering

يحوّل Laravel Head الـ metadata الخاص بالصفحة إلى وسوم للاستجابة (response) الحالية. وتعتمد طريقة عرض هذه الوسوم على حزمة التقنيات التي يستخدمها تطبيقك.

يشغّل الـ renderer الخاص بـ HTML الـ directive `@head` والعناصر المعروضة التي يشاركها Laravel Head مع Inertia عبر الـ prop `head`. ويشغّل الـ renderer الخاص بالمصفوفات (array) الدالة `Head::toArray()` للتطبيقات التي تحتاج إلى الـ metadata النهائي في صورة بيانات منظَّمة.

<a name="blade"></a>
### Blade

اعمل render للوسوم المتراكمة داخل `<head>` في الـ layout باستخدام الـ directive `@head`:

```blade
<head>
    <meta charset="utf-8">
    @head
</head>
```

يعرض الـ directive `@head` الوسوم بصورة متزامنة (synchronous)، لذلك ينبغي أن تعرّف الـ metadata الخاص بالصفحة قبل عمل render للـ layout.

<a name="livewire"></a>
### Livewire

تستخدم تطبيقات Livewire الـ directive `@head` نفسه في الـ layout الخاص بالمستند:

```blade
<head>
    @head
</head>

<body>
    {{ $slot }}

    @livewireScripts
</body>
```

لا يلزم أي إعداد خاص بـ Livewire. يُحدَّد الـ metadata في Laravel Head لكل طلب (request)، ويقتصر الـ scope الخاص بالكائن (object) الذي يحدّده (resolver) على الطلب الواحد. ولذلك يجلب كل انتقال عبر `wire:navigate` مستندًا جديدًا يعكس ناتج `@head` فيه الـ metadata الخاص بالـ route الوجهة. وتتلقى الصفحات التي يُنتقل إليها باستخدام `wire:navigate` الـ metadata المناسب للـ route ولوقت التشغيل (runtime) وللأخطاء دون الحاجة إلى شيفرة head على مستوى الـ component.

<a name="inertia"></a>
### Inertia

استخدم الـ directive `@head` نفسه في الـ root template لتطبيق Inertia، إلى جانب الـ components الخاصة بـ Inertia نفسه:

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

عندما يكون Inertia مثبّتًا، يشارك Laravel Head تلقائيًا قسم head الذي تديره الصفحة على هيئة مصفوفة (array) من سلاسل نصية (string) لعناصر معروضة، تحت الـ prop `head` في كل كائن (object) صفحة:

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

لكل عنصر تديره الصفحة مفتاح `data-inertia` ثابت. يعرض الـ directive `@head` المستند الأولي، ثم يتبنّى Inertia هذه العناصر ويُبقيها متزامنة أثناء الزيارات العادية، و[الزيارات الفورية](https://inertiajs.com/docs/v3/the-basics/instant-visits)، والتنقل للخلف وللأمام. وتكون العناصر موجودة في استجابة (response) HTML الأولية، فيمكن لزواحف محركات البحث وروبوتات معاينة الروابط قراءتها دون تنفيذ JavaScript. ولا حاجة إلى الـ component `<Head>` من جهة العميل (client).

يعمل هذا مع [الـ server-side rendering (SSR)](https://inertiajs.com/docs/v3/advanced/server-side-rendering) أو بدونه. وإذا كان لتطبيقك نقطة دخول SSR منفصلة، ففعّل `serverHead` هناك أيضًا. ويزيل Laravel Head تلقائيًا تكرار العناصر التي تديرها الصفحة بين `@head` و`<x-inertia::head />`، بغض النظر عن ترتيبها، مع الحفاظ على عناصر head الأخرى التي ينتجها SSR في JavaScript.

> [!NOTE]
> عند إضافة Laravel Head إلى تطبيق Inertia قائم، أزل أي callbacks خاصة بالعنوان من `resources/js/app.tsx` و`resources/js/ssr.tsx` حتى يتمكن Laravel Head من إدارة عنوان المستند النهائي، وانقل الوسوم التي يديرها [الـ component `<Head>`](https://inertiajs.com/docs/v3/the-basics/title-and-meta) في Inertia إلى Laravel Head كي لا يعرّف الاثنان العنصر نفسه.

يُحذف الـ prop `head` من استجابات إعادة التحميل الجزئي، فيحتفظ Inertia بقسم head لآخر صفحة كاملة. وبالمثل تحتفظ الزيارات الفورية بقسم head الحالي حتى تصل الاستجابة المطلوبة في الخلفية. وإذا كان تطبيقك يستخدم الـ prop `head` بالفعل، فغيّر اسمه في الـ service provider:

```php
use Laravel\Head\Facades\Head;

public function boot(): void
{
    Head::inertia(prop: '_head');
}
```

ثم وجّه Inertia إلى الـ prop نفسه باستخدام `serverHead: '_head'`.

<a name="static-inertia-tags"></a>
#### وسوم Inertia الثابتة

ينبغي أن تُعرَّف معظم الوسوم في القيم الافتراضية أو الـ metadata الخاص بالـ route أو الـ metadata وقت التشغيل (runtime)، حتى يتمكن Laravel Head من تحديد القيمة الصحيحة لكل صفحة. استخدم الوسوم العامة الخاصة بـ Inertia (Inertia globals) فقط لوسوم المستند التي تُعرض في استجابة (response) HTML الأولى ولا يغيّرها Inertia بقية الـ session.

سجّلها في الـ service provider باستخدام `Head::inertiaGlobals()`:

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

تُستبعد الوسوم العامة الخاصة بـ Inertia من الـ prop `head`، وتُعرض دون سمات (attribute) الملكية `data-inertia`، ولا تُحدَّث أبدًا بعد الاستجابة الأولى. وهي مناسبة لتلميحات المتصفح الثابتة مثل viewport ونمط الألوان والأيقونات المصغّرة (favicons) وأيقونات اللمس وملفات البيان (manifests). أما إذا كان الوسم خاصًا بصفحة معينة، أو مهمًا لتحسين محركات البحث، أو قد يُتجاوز (override) لاحقًا، فضعه في `defaults` أو الـ metadata الخاص بالـ route أو الـ metadata وقت التشغيل بدلًا من ذلك.

يمكن للتطبيقات التي تحتاج إلى الـ metadata النهائي في صورة بيانات منظَّمة بدلًا من الوسوم المعروضة استدعاء `Head::toArray()`. وتتضمن البيانات المُرجَعة العناوين، وقيم Open Graph، والـ JSON-LD schemas، وغيرها من الـ metadata النهائي.
