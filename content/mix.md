# Laravel Mix

- [مقدمة](#introduction)

<a name="introduction"></a>
## مقدمة

> [!WARNING]
> Laravel Mix حزمة قديمة لم تعد تحظى بصيانة نشطة. يمكنك استخدام [Vite](/docs/{{version}}/vite) بديلًا حديثًا.

يوفّر [Laravel Mix](https://github.com/laravel-mix/laravel-mix)، وهو حزمة طوّرها مؤسس [Laracasts](https://laracasts.com) جيفري واي (Jeffrey Way)، واجهة برمجية سلسة (fluent) لتعريف خطوات البناء في [webpack](https://webpack.js.org) لتطبيق Laravel الخاص بك، باستخدام عدد من معالجات CSS وJavaScript المسبقة الشائعة.

بعبارة أخرى، يجعل Mix تصريف (compile) ملفات CSS وJavaScript في تطبيقك وتصغيرها (minify) أمرًا في غاية السهولة. ومن خلال تسلسل الاستدعاءات البسيط، يمكنك تعريف خط معالجة الأصول (asset pipeline) بصورة سلسة. على سبيل المثال:

```js
mix.js('resources/js/app.js', 'public/js')
    .postCss('resources/css/app.css', 'public/css');
```

إذا سبق أن شعرت بالارتباك والإرهاق عند البدء مع webpack وتصريف الأصول، فسيعجبك Laravel Mix. ومع ذلك، لست مضطرًا إلى استخدامه أثناء تطوير تطبيقك؛ فأنت حر في استخدام أي أداة لخط معالجة الأصول، أو حتى الاستغناء عنها تمامًا.

> [!NOTE]
> حلّ Vite محل Laravel Mix في تثبيتات Laravel الجديدة. للاطلاع على توثيق Mix، يرجى زيارة موقع [Laravel Mix الرسمي](https://laravel-mix.com/). وإذا أردت الانتقال إلى Vite، فراجع [دليل الانتقال إلى Vite](https://github.com/laravel/vite-plugin/blob/main/UPGRADE.md#migrating-from-laravel-mix-to-vite).
