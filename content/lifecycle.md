# دورة حياة الطلب

- [مقدمة](#introduction)
- [نظرة عامة على دورة الحياة](#lifecycle-overview)
    - [الخطوات الأولى](#first-steps)
    - [نواتا HTTP وسطر الأوامر](#http-console-kernels)
    - [الـ service providers](#service-providers)
    - [الـ routing](#routing)
    - [الإنهاء](#finishing-up)
- [التركيز على الـ service providers](#focus-on-service-providers)

<a name="introduction"></a>
## مقدمة

عندما تستخدم أي أداة في «العالم الحقيقي» تشعر بثقة أكبر إن كنت تفهم كيف تعمل. وتطوير التطبيقات لا يختلف عن ذلك. فحين تفهم كيف تعمل أدوات التطوير التي تستخدمها، تشعر براحة وثقة أكبر أثناء استخدامها.

الهدف من هذا المستند أن يمنحك نظرة عامة جيدة وشاملة على طريقة عمل إطار العمل (framework) Laravel. فبمعرفة الإطار معرفة أشمل، يقلّ شعورك بأن فيه «سحرًا»، وتزداد ثقتك أثناء بناء تطبيقاتك. وإن لم تفهم كل المصطلحات من أول وهلة، فلا تقلق! حاول فقط أن تكوّن فكرة أساسية عمّا يجري، وستنمو معرفتك مع استكشافك لبقية أقسام التوثيق.

<a name="lifecycle-overview"></a>
## نظرة عامة على دورة الحياة

<a name="first-steps"></a>
### الخطوات الأولى

نقطة الدخول لجميع الطلبات (request) الموجّهة إلى تطبيق Laravel هي الملف `public/index.php`. يوجّه خادم (server) الويب لديك (Apache / Nginx) جميع الطلبات إلى هذا الملف عبر إعداداته. لا يحتوي الملف `index.php` على شيفرة كثيرة، بل هو نقطة بداية لتحميل بقية إطار العمل (framework).

يحمّل الملف `index.php` تعريف المحمِّل التلقائي (autoloader) الذي يولّده Composer، ثم يجلب نسخة (instance) من تطبيق Laravel من الملف `bootstrap/app.php`. وأول إجراء يتخذه Laravel نفسه هو إنشاء نسخة من التطبيق / [الـ service container](/docs/{{version}}/container).

<a name="http-console-kernels"></a>
### نواتا HTTP وسطر الأوامر

بعد ذلك يُرسل الطلب (request) الوارد إما إلى نواة HTTP (HTTP kernel) وإما إلى الـ console kernel، باستخدام الدالة `handleRequest` أو الدالة `handleCommand` في نسخة (instance) التطبيق، بحسب نوع الطلب الذي يدخل التطبيق. وتمثّل هاتان النواتان الموضع المركزي الذي تمر عبره جميع الطلبات. وسنركّز الآن على نواة HTTP فقط، وهي نسخة من الصنف `Illuminate\Foundation\Http\Kernel`.

تعرّف نواة HTTP مصفوفة (array) من `bootstrappers` تُنفَّذ قبل تنفيذ الطلب. تضبط هذه الأصناف (class) معالجة الأخطاء، وتضبط التسجيل (logging)، و[تكتشف بيئة التطبيق](/docs/{{version}}/configuration#environment-configuration)، وتؤدي مهام أخرى يلزم إنجازها قبل معالجة الطلب فعليًا. وعادةً ما تتولى هذه الأصناف إعدادات داخلية في Laravel لا تحتاج إلى الاهتمام بها.

كما أن نواة HTTP مسؤولة عن تمرير الطلب عبر الـ middleware stack في التطبيق. وتتولى هذه الـ middleware قراءة [الـ HTTP session](/docs/{{version}}/session) وكتابتها، وتحديد ما إذا كان التطبيق في وضع الصيانة، و[التحقق من الـ CSRF token](/docs/{{version}}/csrf)، وغير ذلك. وسنتحدث عنها أكثر بعد قليل.

توقيع الدالة `handle` في نواة HTTP بسيط جدًا: يستقبل `Request` ويُرجع `Response`. تخيّل النواة صندوقًا أسود كبيرًا يمثّل تطبيقك بأكمله: أعطه طلبات HTTP يُعد لك استجابات (response) HTTP.

<a name="service-providers"></a>
### الـ service providers

من أهم إجراءات الـ bootstrap التي تنفّذها النواة تحميل [الـ service providers](/docs/{{version}}/providers) الخاصة بتطبيقك. والـ service providers مسؤولة عن عمل bootstrap لمختلف الـ components في إطار العمل (framework)، مثل الـ components الخاصة بقاعدة البيانات والـ queue والتحقق (validation) والـ routing.

يمر Laravel على قائمة الـ providers هذه وينشئ نسخة (instance) من كل منها. وبعد إنشاء النسخ، يستدعي الدالة `register` في جميع الـ providers. ثم، بعد تسجيل جميع الـ providers، يستدعي الدالة `boot` في كل provider. والغاية من ذلك أن تستطيع الـ service providers الاعتماد على أن جميع الـ container bindings سُجّلت وأصبحت متاحة عند تنفيذ الدالة `boot` الخاصة بها.

وعمليًا، يتولى service provider عمل bootstrap لكل ميزة رئيسية يقدمها Laravel وضبطها. ولأن الـ service providers تتولى عمل bootstrap وضبط عدد كبير من ميزات الإطار، فهي أهم جانب في عملية الـ bootstrap الكاملة لتطبيق Laravel.

وبينما يستخدم الإطار داخليًا عشرات من الـ service providers، يمكنك أيضًا إنشاء service providers خاصة بك. وتجد قائمة الـ service providers التي يستخدمها تطبيقك، سواء عرّفتها أنت أو وفّرتها packages خارجية، في الملف `bootstrap/providers.php`.

<a name="routing"></a>
### الـ routing

بعد عمل bootstrap للتطبيق وتسجيل جميع الـ service providers، يُسلَّم `Request` إلى الـ router لعمل dispatch له. يعمل الـ router dispatch للطلب (request) إلى route أو controller، كما يشغّل أي middleware خاص بذلك الـ route.

توفّر الـ middleware آلية مناسبة لتصفية طلبات HTTP الواردة إلى تطبيقك أو فحصها. فعلى سبيل المثال، يتضمن Laravel middleware يتحقق مما إذا كان مستخدم تطبيقك مصادَقًا عليه. فإن لم يكن مصادَقًا عليه، يعمل الـ middleware redirect للمستخدم إلى شاشة تسجيل الدخول. أما إن كان مصادَقًا عليه، فيسمح الـ middleware للطلب بمتابعة طريقه داخل التطبيق. بعض الـ middleware تُسند إلى جميع الـ routes في التطبيق، مثل `PreventRequestsDuringMaintenance`، وبعضها يُسند إلى routes محددة أو route groups محددة فقط. يمكنك معرفة المزيد عن الـ middleware بقراءة [توثيق الـ middleware](/docs/{{version}}/middleware) كاملًا.

إذا اجتاز الطلب جميع الـ middleware المسندة إلى الـ route المطابق، يُنفَّذ الـ route أو الـ controller، وتُرسل الاستجابة (response) التي يُرجعها عبر سلسلة الـ middleware الخاصة بالـ route في الاتجاه المعاكس.

<a name="finishing-up"></a>
### الإنهاء

بعد أن يُرجع الـ route أو الـ controller استجابة (response)، تعود الاستجابة إلى الخارج عبر الـ middleware الخاصة بالـ route، فتتاح للتطبيق فرصة تعديل الاستجابة الصادرة أو فحصها.

وأخيرًا، حين تعبر الاستجابة الـ middleware عائدةً، تُرجع الدالة `handle` في نواة HTTP كائن (object) الاستجابة إلى الدالة `handleRequest` في نسخة (instance) التطبيق، وتستدعي هذه الدالة بدورها الدالة `send` على الاستجابة المُرجَعة. تُرسل الدالة `send` محتوى الاستجابة إلى متصفح المستخدم. وبهذا نكون قد أتممنا رحلتنا عبر دورة حياة (lifecycle) الطلب (request) في Laravel كاملةً!

<a name="focus-on-service-providers"></a>
## التركيز على الـ service providers

تُعدّ الـ service providers حقًا مفتاح عمل bootstrap لتطبيق Laravel. تُنشأ نسخة (instance) التطبيق، ثم تُسجَّل الـ service providers، ثم يُسلَّم الطلب (request) إلى التطبيق بعد عمل bootstrap له. الأمر بهذه البساطة فعلًا!

من المفيد جدًا أن تفهم جيدًا كيف يُبنى تطبيق Laravel ويُعمل له bootstrap عبر الـ service providers. وتوجد الـ service providers التي تعرّفها لتطبيقك في المجلد `app/Providers`.

افتراضيًا يكاد الـ provider `AppServiceProvider` يكون فارغًا. وهو مكان مناسب لإضافة عمليات الـ bootstrap الخاصة بتطبيقك والـ bindings الخاصة بالـ service container. وفي التطبيقات الكبيرة قد ترغب في إنشاء عدة service providers، يتولى كل منها عمل bootstrap أدق لخدمات محددة يستخدمها تطبيقك.
