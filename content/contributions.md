# دليل المساهمة

- [تقارير الأخطاء](#bug-reports)
- [أسئلة الدعم](#support-questions)
- [أي فرع تستهدف؟](#which-branch)
- [الأصول المصرَّفة](#compiled-assets)
- [المساهمات المولَّدة بالذكاء الاصطناعي](#ai-generated-contributions)
- [الثغرات الأمنية](#security-vulnerabilities)
- [أسلوب الكتابة البرمجية](#coding-style)
    - [PHPDoc](#phpdoc)
    - [StyleCI](#styleci)
- [مدونة السلوك](#code-of-conduct)

<a name="bug-reports"></a>
## تقارير الأخطاء

لتشجيع التعاون الفعّال، يحثّ Laravel بقوة على إرسال طلبات السحب (pull requests) التي تعالج المشكلات، بدلًا من فتح قضايا GitHub (issue). وقد عُطّلت قضايا GitHub في معظم الـ packages الرسمية التابعة لنا.

إذا اكتشفت مشكلة، فأنشئ طلب سحب يعالجها. يجب أن يتضمن طلب السحب عنوانًا ووصفًا واضحًا للمشكلة وحلّها. وأضف أيضًا أكبر قدر ممكن من المعلومات ذات الصلة، ومثالًا برمجيًا يوضّح المشكلة. الهدف من طلب السحب هو أن يسهل عليك وعلى غيرك فهم المشكلة والتحقق من الإصلاح.

إذا كنت لا تعرف كيف تصلح المشكلة، فاشرحها لـ coding agent واستخدمه لمحاولة إنشاء طلب سحب.

لن تُراجَع طلبات السحب إلا إذا وُسمت بأنها «جاهزة للمراجعة» (ready for review) وليست في حالة «مسودة» (draft)، وكانت جميع اختبارات الميزات الجديدة ناجحة. أما طلبات السحب الراكدة وغير النشطة التي تبقى في حالة «مسودة» فستُغلق بعد بضعة أيام.

تُدار شيفرة Laravel المصدرية على GitHub، ويوجد مستودع لكل مشروع من مشاريع Laravel:

<div class="content-list" markdown="1">

- [Laravel AI SDK](https://github.com/laravel/ai)
- [Laravel Application](https://github.com/laravel/laravel)
- [Laravel Art](https://github.com/laravel/art)
- [Laravel Boost](https://github.com/laravel/boost)
- [Laravel Documentation](https://github.com/laravel/docs)
- [Laravel Dusk](https://github.com/laravel/dusk)
- [Laravel Cashier Stripe](https://github.com/laravel/cashier)
- [Laravel Cashier Paddle](https://github.com/laravel/cashier-paddle)
- [Laravel Echo](https://github.com/laravel/echo)
- [Laravel Envoy](https://github.com/laravel/envoy)
- [Laravel Folio](https://github.com/laravel/folio)
- [Laravel Framework](https://github.com/laravel/framework)
- [Laravel Horizon](https://github.com/laravel/horizon)
- [Laravel Passport](https://github.com/laravel/passport)
- [Laravel Pennant](https://github.com/laravel/pennant)
- [Laravel Pint](https://github.com/laravel/pint)
- [Laravel Prompts](https://github.com/laravel/prompts)
- [Laravel Reverb](https://github.com/laravel/reverb)
- [Laravel Sail](https://github.com/laravel/sail)
- [Laravel Sanctum](https://github.com/laravel/sanctum)
- [Laravel Scout](https://github.com/laravel/scout)
- [Laravel Socialite](https://github.com/laravel/socialite)
- [Laravel Telescope](https://github.com/laravel/telescope)
- [Laravel Starter Kits (Maestro)](https://github.com/laravel/maestro)

</div>

<a name="support-questions"></a>
## أسئلة الدعم

متتبّعات قضايا Laravel على GitHub غير مخصصة لتقديم المساعدة أو الدعم في استخدام Laravel. استخدم بدلًا من ذلك إحدى القنوات التالية:

<div class="content-list" markdown="1">

- [GitHub Discussions](https://github.com/laravel/framework/discussions)
- [Laracasts Forums](https://laracasts.com/discuss)
- [Laravel.io Forums](https://laravel.io/forum)
- [StackOverflow](https://stackoverflow.com/questions/tagged/laravel)
- [Larachat](https://larachat.co)
- [IRC](https://web.libera.chat/?nick=artisan&channels=#laravel)

</div>

<a name="which-branch"></a>
## أي فرع تستهدف؟

يجب إرسال **جميع** إصلاحات الأخطاء إلى أحدث إصدار يدعم إصلاح الأخطاء (حاليًا `13.x`). ويجب **ألا** تُرسل إصلاحات الأخطاء إلى فرع `master` أبدًا، إلا إذا كانت تصلح ميزات موجودة في الإصدار القادم فقط.

يمكن إرسال الميزات **الصغيرة** المتوافقة **توافقًا رجعيًا كاملًا** مع الإصدار الحالي إلى أحدث فرع مستقر (حاليًا `13.x`).

أما الميزات الجديدة **الكبيرة** أو الميزات التي تتضمن تغييرات كاسرة (breaking change) للتوافق، فيجب دائمًا إرسالها إلى فرع `master`، الذي يحتوي على الإصدار القادم.

<a name="compiled-assets"></a>
## الأصول المصرَّفة

إذا كنت ترسل تغييرًا يؤثر في ملف مصرَّف (compiled)، مثل معظم الملفات الموجودة في `resources/css` أو `resources/js` في مستودع `laravel/laravel`، فلا تُدرج الملفات المصرَّفة في الإيداع (commit). فبسبب حجمها الكبير، لا يمكن عمليًا أن يراجعها أحد المشرفين على المشروع (maintainer)، وقد يُستغل ذلك لحقن شيفرة خبيثة في Laravel. وللوقاية من ذلك، سيتولى مشرفو Laravel توليد جميع الملفات المصرَّفة وإيداعها.

<a name="ai-generated-contributions"></a>
## المساهمات المولَّدة بالذكاء الاصطناعي

نقدّر كل طلب سحب يُرسل إلى Laravel. لكن المساهمات الكبيرة التي يولّدها الذكاء الاصطناعي في الأساس دون مراجعة وتفكير بشريَّين متأنّيَين غير مقبولة.

إذا اخترت استخدام أدوات الذكاء الاصطناعي للمساعدة في مساهمات كبيرة أو معقدة في إطار العمل (framework)، فإنه **يجب** أن تراجع الشيفرة الناتجة بدقة وتختبرها وتفهمها قبل إرسالها.

**يجب** أن يكتب المساهم أوصاف طلبات السحب بنفسه بالكامل. وستُغلق طلبات السحب التي تحتوي على أوصاف مولَّدة بالذكاء الاصطناعي.

**لن نتسامح مع الفتح الجماعي لقضايا أو طلبات سحب مولَّدة بالكامل بالذكاء الاصطناعي.** وستُغلق مثل هذه الطلبات دون مراجعة، وقد يُحظر المستخدم المساهم من المستودع.

نشجّع المساهمين على التعرّف على الشيفرة الحالية، والتفاعل مع المجتمع، وإرسال طلبات سحب تعكس فهمهم الخاص وتأمّلهم الدقيق في المشكلة التي يعالجونها.

<a name="security-vulnerabilities"></a>
## الثغرات الأمنية

إذا اكتشفت ثغرة أمنية في Laravel، فأرسل بريدًا إلكترونيًا إلى فريق الأمان لدينا على <a href="mailto:security@laravel.com">security@laravel.com</a>. وستُعالج جميع الثغرات الأمنية بسرعة.

<a name="coding-style"></a>
## أسلوب الكتابة البرمجية

يتبع Laravel معيار الكتابة البرمجية [PSR-2](https://github.com/php-fig/fig-standards/blob/master/accepted/PSR-2-coding-style-guide.md) ومعيار التحميل التلقائي [PSR-4](https://github.com/php-fig/fig-standards/blob/master/accepted/PSR-4-autoloader.md).

<a name="phpdoc"></a>
### PHPDoc

فيما يلي مثال على كتلة توثيق صالحة في Laravel. لاحظ أن السمة `@param` تتبعها مسافتان، ثم نوع (type) الوسيط (argument)، ثم مسافتان أخريان، وأخيرًا اسم المتغير (variable):

```php
/**
 * Register a binding with the container.
 *
 * @param  string|array  $abstract
 * @param  \Closure|string|null  $concrete
 * @param  bool  $shared
 * @return void
 *
 * @throws \Exception
 */
public function bind($abstract, $concrete = null, $shared = false)
{
    // ...
}
```

عندما تكون السمة `@param` أو `@return` زائدة بسبب استخدام الأنواع الأصلية، يمكن حذفها:

```php
/**
 * Execute the job.
 * [tl! remove]
 * @return void [tl! remove]
 */
public function handle(AudioProcessor $processor): void
{
    // ...
}
```

أما عندما يكون النوع الأصلي عامًّا (generic)، فحدّد النوع العام باستخدام السمة `@param` أو `@return`:

```php
/**
 * Get the attachments for the message.
 * [tl! add]
 * @return array<int, \Illuminate\Mail\Mailables\Attachment> [tl! add]
 */
public function attachments(): array
{
    return [
        Attachment::fromStorage('/path/to/file'),
    ];
}
```

<a name="styleci"></a>
### StyleCI

لا تقلق إذا لم يكن تنسيق شيفرتك مثاليًا! فسيدمج [StyleCI](https://styleci.io/) تلقائيًا أي إصلاحات للتنسيق في مستودع Laravel بعد دمج طلبات السحب. وهذا يتيح لنا التركيز على مضمون المساهمة لا على أسلوب كتابة الشيفرة.

<a name="code-of-conduct"></a>
## مدونة السلوك

مدونة سلوك Laravel مشتقة من مدونة سلوك Ruby. يمكن الإبلاغ عن أي انتهاك لمدونة السلوك إلى Taylor Otwell (taylor@laravel.com):

<div class="content-list" markdown="1">

- سيتحلّى المشاركون بالتسامح تجاه الآراء المخالفة.
- يجب على المشاركين التأكد من خلوّ كلامهم وتصرفاتهم من الهجمات الشخصية والتعليقات الشخصية المهينة.
- عند تفسير كلام الآخرين وتصرفاتهم، يجب على المشاركين دائمًا افتراض حسن النية.
- لن نتسامح مع أي سلوك يمكن عدّه مضايقةً بصورة معقولة.

</div>
