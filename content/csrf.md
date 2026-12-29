# الحماية من CSRF

- [مقدمة](#csrf-introduction)
- [منع طلبات CSRF](#preventing-csrf-requests)
    - [التحقق من المصدر](#origin-verification)
    - [استثناء عناوين URI من الحماية من CSRF](#csrf-excluding-uris)
- [X-CSRF-TOKEN](#csrf-x-csrf-token)
- [X-XSRF-TOKEN](#csrf-x-xsrf-token)

<a name="csrf-introduction"></a>
## مقدمة

تزوير الطلبات عبر المواقع (cross-site request forgery) نوع من الهجمات الخبيثة تُنفَّذ فيه أوامر غير مصرّح بها نيابةً عن مستخدم مصادَق عليه. لحسن الحظ، يسهّل Laravel حماية تطبيقك من هجمات [تزوير الطلبات عبر المواقع](https://en.wikipedia.org/wiki/Cross-site_request_forgery) (CSRF).

<a name="csrf-explanation"></a>
#### شرح الثغرة

إن لم تكن على دراية بتزوير الطلبات عبر المواقع، فلنناقش مثالًا على كيفية استغلال هذه الثغرة. تخيّل أن تطبيقك يحتوي على مسار (route) `/user/email` يقبل طلب `POST` لتغيير البريد الإلكتروني للمستخدم المصادَق عليه. من المرجح أن يتوقع هذا المسار حقل إدخال `email` يحمل عنوان البريد الذي يرغب المستخدم في البدء باستخدامه.

من دون الحماية من CSRF، يمكن لموقع خبيث إنشاء نموذج HTML (form) يشير إلى المسار `/user/email` في تطبيقك ويرسل عنوان البريد الإلكتروني الخاص بالمستخدم الخبيث:

```blade
<form action="https://your-application.com/user/email" method="POST">
    <input type="email" value="malicious-email@example.com">
</form>

<script>
    document.forms[0].submit();
</script>
```

إذا أرسل الموقع الخبيث النموذج تلقائيًا عند تحميل الصفحة، فكل ما يحتاجه المستخدم الخبيث هو استدراج أحد مستخدمي تطبيقك غير المنتبهين إلى زيارة موقعه، فيتغيّر بريد ذلك المستخدم في تطبيقك إلى بريد المهاجم.

لمنع هذه الثغرة، يجب أن نفحص كل طلب وارد من نوع `POST` أو `PUT` أو `PATCH` أو `DELETE` أو `QUERY` بحثًا عن قيمة سرّية في الجلسة لا يستطيع التطبيق الخبيث الوصول إليها.

<a name="preventing-csrf-requests"></a>
## منع طلبات CSRF

تحمي [البرمجية الوسيطة](/docs/{{version}}/middleware) (middleware) `Illuminate\Foundation\Http\Middleware\PreventRequestForgery`، المضمّنة افتراضيًا في مجموعة البرمجيات الوسيطة `web`، تطبيقك من تزوير الطلبات عبر المواقع بنهج من طبقتين.

أولًا، تفحص البرمجية الوسيطة ترويسة `Sec-Fetch-Site` الخاصة بالمتصفح. تضبط المتصفحات الحديثة هذه الترويسة تلقائيًا في كل طلب، لتبيّن ما إذا كان الطلب قد صدر من المصدر نفسه (same origin) أو من الموقع نفسه (same site) أو من مصدر عبر المواقع (cross-site). إذا دلّت الترويسة على أن الطلب صدر من المصدر نفسه، يُسمح بالطلب فورًا دون أي تحقق من الرمز.

إذا لم ينجح التحقق من المصدر، كأن يأتي الطلب من متصفح أقدم لا يرسل ترويسة `Sec-Fetch-Site` أو لأن الاتصال غير آمن، تعود البرمجية الوسيطة إلى التحقق التقليدي من رمز CSRF.

يولّد Laravel تلقائيًا «رمزًا» (token) لـCSRF لكل [جلسة مستخدم](/docs/{{version}}/session) نشطة يديرها التطبيق. يُستخدم هذا الرمز للتحقق من أن المستخدم المصادَق عليه هو الشخص الذي يرسل الطلبات إلى التطبيق فعلًا. ولأن هذا الرمز مخزّن في جلسة المستخدم ويتغيّر في كل مرة يُعاد فيها توليد الجلسة، لا يستطيع التطبيق الخبيث الوصول إليه.

يمكن الوصول إلى رمز CSRF الخاص بالجلسة الحالية عبر جلسة الطلب أو عبر الدالة المساعدة `csrf_token`:

```php
use Illuminate\Http\Request;

Route::get('/token', function (Request $request) {
    $token = $request->session()->token();

    $token = csrf_token();

    // ...
});
```

في أي وقت تعرّف فيه نموذج HTML من نوع «POST» أو «PUT» أو «PATCH» أو «DELETE» في تطبيقك، يجب أن تضمّن في النموذج حقل `_token` مخفيًا لرمز CSRF حتى تتمكن البرمجية الوسيطة الخاصة بالحماية من CSRF من التحقق من الطلب. وللتسهيل، يمكنك استخدام التوجيه (directive) `@csrf` في Blade لتوليد حقل الرمز المخفي:

```blade
<form method="POST" action="/profile">
    @csrf

    <!-- Equivalent to... -->
    <input type="hidden" name="_token" value="{{ csrf_token() }}" />
</form>
```

<a name="csrf-tokens-and-spas"></a>
#### رموز CSRF وتطبيقات الصفحة الواحدة

إذا كنت تبني تطبيق صفحة واحدة (SPA) يستخدم Laravel كواجهة خلفية لـAPI، فراجع [توثيق Laravel Sanctum](/docs/{{version}}/sanctum) لمعرفة كيفية المصادقة مع الـAPI والحماية من ثغرات CSRF.

<a name="origin-verification"></a>
### التحقق من المصدر

كما ذُكر أعلاه، تفحص برمجية Laravel الوسيطة الخاصة بمنع تزوير الطلبات ترويسة `Sec-Fetch-Site` أولًا لتحديد ما إذا كان الطلب من المصدر نفسه. وافتراضيًا، إذا لم ينجح هذا الفحص، تعود البرمجية الوسيطة إلى التحقق من رمز CSRF.

ولكن إذا أردت الاعتماد على التحقق من المصدر وحده وتعطيل الرجوع إلى رمز CSRF بالكامل، فيمكنك ذلك باستخدام التابع `preventRequestForgery` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(originOnly: true);
})
```

عند استخدام وضع المصدر فقط، تتلقى الطلبات التي تفشل في التحقق من المصدر استجابة HTTP برمز `403` بدلًا من الاستجابة `419` المرتبطة عادةً بعدم تطابق رمز CSRF.

> [!WARNING]
> لا ترسل المتصفحات ترويسة `Sec-Fetch-Site` إلا عبر اتصالات آمنة (HTTPS). إذا لم يكن تطبيقك مقدَّمًا عبر HTTPS، فلن يتوفر التحقق من المصدر وستعود البرمجية الوسيطة إلى التحقق من رمز CSRF.

إذا احتاج تطبيقك إلى قبول طلبات من نطاقات فرعية (subdomains)، كأن يقبل `dashboard.example.com` طلبات من `example.com`، فيمكنك السماح بالطلبات من الموقع نفسه (same-site) إضافةً إلى الطلبات من المصدر نفسه:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(allowSameSite: true);
})
```

<a name="csrf-excluding-uris"></a>
### استثناء عناوين URI من الحماية من CSRF

قد ترغب أحيانًا في استثناء مجموعة من عناوين URI من الحماية من CSRF. فمثلًا، إذا كنت تستخدم [Stripe](https://stripe.com) لمعالجة المدفوعات وتعتمد على نظام webhook الخاص بها، فستحتاج إلى استثناء مسار معالج webhook الخاص بـStripe من الحماية من CSRF، لأن Stripe لا تعرف أي رمز CSRF يجب إرساله إلى مساراتك.

عادةً، يجب أن تضع هذا النوع من المسارات خارج مجموعة البرمجيات الوسيطة `web` التي يطبّقها Laravel على جميع المسارات في ملف `routes/web.php`. ومع ذلك، يمكنك أيضًا استثناء مسارات محددة بتمرير عناوين URI الخاصة بها إلى التابع `preventRequestForgery` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(except: [
        'stripe/*',
        'http://example.com/foo/bar',
        'http://example.com/foo/*',
    ]);
})
```

> [!NOTE]
> للتسهيل، تُعطَّل البرمجية الوسيطة الخاصة بـCSRF تلقائيًا لجميع المسارات عند [تشغيل الاختبارات](/docs/{{version}}/testing).

<a name="csrf-x-csrf-token"></a>
## X-CSRF-TOKEN

إضافةً إلى البحث عن رمز CSRF بوصفه معاملًا في طلب POST، ستفحص البرمجية الوسيطة `PreventRequestForgery` أيضًا ترويسة الطلب `X-CSRF-TOKEN`. يمكنك مثلًا تخزين الرمز في وسم HTML من نوع `meta`:

```blade
<meta name="csrf-token" content="{{ csrf_token() }}">
```

بعد ذلك، يمكنك توجيه مكتبة مثل jQuery لإضافة الرمز تلقائيًا إلى ترويسات جميع الطلبات. يوفّر هذا حماية بسيطة ومريحة من CSRF لتطبيقات AJAX التي تستخدم تقنيات JavaScript القديمة:

```js
$.ajaxSetup({
    headers: {
        'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
});
```

<a name="csrf-x-xsrf-token"></a>
## X-XSRF-TOKEN

يخزّن Laravel رمز CSRF الحالي في ملف تعريف ارتباط (cookie) مشفّر باسم `XSRF-TOKEN` يُضمَّن مع كل استجابة يولّدها إطار العمل. يمكنك استخدام قيمة هذا الملف لضبط ترويسة الطلب `X-XSRF-TOKEN`.

يُرسل ملف تعريف الارتباط هذا أساسًا لتسهيل عمل المطوّر، لأن بعض أطر JavaScript ومكتباتها، مثل Angular وAxios، تضع قيمته تلقائيًا في ترويسة `X-XSRF-TOKEN` في الطلبات من المصدر نفسه.
