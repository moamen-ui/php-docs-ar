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

إن لم تكن على دراية بتزوير الطلبات عبر المواقع، فلنناقش مثالًا على كيفية استغلال هذه الثغرة. تخيّل أن تطبيقك يحتوي على route `/user/email` يقبل طلب `POST` لتغيير البريد الإلكتروني للمستخدم المصادَق عليه. من المرجح أن يتوقع هذا الـ route حقل إدخال `email` يحمل عنوان البريد الذي يرغب المستخدم في البدء باستخدامه.

من دون الحماية من CSRF، يمكن لموقع خبيث إنشاء نموذج HTML يشير إلى الـ route `/user/email` في تطبيقك ويرسل عنوان البريد الإلكتروني الخاص بالمستخدم الخبيث:

```blade
<form action="https://your-application.com/user/email" method="POST">
    <input type="email" value="malicious-email@example.com">
</form>

<script>
    document.forms[0].submit();
</script>
```

إذا أرسل الموقع الخبيث النموذج تلقائيًا عند تحميل الصفحة، فكل ما يحتاجه المستخدم الخبيث هو استدراج أحد مستخدمي تطبيقك غير المنتبهين إلى زيارة موقعه، فيتغيّر بريد ذلك المستخدم في تطبيقك إلى بريد المهاجم.

لمنع هذه الثغرة، يجب أن نفحص كل طلب (request) وارد من نوع `POST` أو `PUT` أو `PATCH` أو `DELETE` أو `QUERY` بحثًا عن قيمة سرّية في الـ session لا يستطيع التطبيق الخبيث الوصول إليها.

<a name="preventing-csrf-requests"></a>
## منع طلبات CSRF

يحمي الـ [middleware](/docs/{{version}}/middleware) `Illuminate\Foundation\Http\Middleware\PreventRequestForgery`، المضمَّن افتراضيًا في الـ middleware group `web`، تطبيقك من تزوير الطلبات عبر المواقع بنهج من طبقتين.

أولًا، يفحص الـ middleware الـ header `Sec-Fetch-Site` الخاص بالمتصفح. تضبط المتصفحات الحديثة هذا الـ header تلقائيًا في كل طلب (request)، لتبيّن ما إذا كان الطلب قد صدر من المصدر نفسه (same origin) أو من الموقع نفسه (same site) أو من مصدر عبر المواقع (cross-site). إذا دلّ الـ header على أن الطلب صدر من المصدر نفسه، يُسمح بالطلب فورًا دون أي تحقق من الـ token.

إذا لم ينجح التحقق من المصدر، كأن يأتي الطلب من متصفح أقدم لا يرسل الـ header `Sec-Fetch-Site` أو لأن الاتصال غير آمن، يعود الـ middleware إلى التحقق (validation) التقليدي من الـ CSRF token.

يولّد Laravel تلقائيًا «token» لـ CSRF لكل [session مستخدم](/docs/{{version}}/session) نشط يديره التطبيق. يُستخدم هذا الـ token للتحقق من أن المستخدم المصادَق عليه هو الشخص الذي يرسل الطلبات إلى التطبيق فعلًا. ولأن هذا الـ token مخزَّن في الـ session الخاص بالمستخدم ويتغيّر في كل مرة يُعاد فيها توليد الـ session، لا يستطيع التطبيق الخبيث الوصول إليه.

يمكن الوصول إلى الـ CSRF token الخاص بالـ session الحالي عبر الـ session الخاص بالطلب أو عبر الدالة المساعدة `csrf_token`:

```php
use Illuminate\Http\Request;

Route::get('/token', function (Request $request) {
    $token = $request->session()->token();

    $token = csrf_token();

    // ...
});
```

في أي وقت تعرّف فيه نموذج HTML من نوع «POST» أو «PUT» أو «PATCH» أو «DELETE» في تطبيقك، يجب أن تضمّن في النموذج حقل `_token` مخفيًا لـ CSRF token حتى يتمكن الـ middleware الخاص بالحماية من CSRF من التحقق من الطلب. وللتسهيل، يمكنك استخدام الـ directive `@csrf` في Blade لتوليد حقل الـ token المخفي:

```blade
<form method="POST" action="/profile">
    @csrf

    <!-- Equivalent to... -->
    <input type="hidden" name="_token" value="{{ csrf_token() }}" />
</form>
```

<a name="csrf-tokens-and-spas"></a>
#### الـ CSRF tokens وتطبيقات الصفحة الواحدة

إذا كنت تبني تطبيق صفحة واحدة (SPA) يستخدم Laravel كـ backend للـ API، فراجع [توثيق Laravel Sanctum](/docs/{{version}}/sanctum) لمعرفة كيفية المصادقة (authentication) مع الـ API والحماية من ثغرات CSRF.

<a name="origin-verification"></a>
### التحقق من المصدر

كما ذُكر أعلاه، يفحص الـ middleware الخاص بمنع تزوير الطلبات في Laravel الـ header `Sec-Fetch-Site` أولًا لتحديد ما إذا كان الطلب (request) من المصدر نفسه. وافتراضيًا، إذا لم ينجح هذا الفحص، يعود الـ middleware إلى التحقق (validation) من الـ CSRF token.

ولكن إذا أردت الاعتماد على التحقق من المصدر وحده وتعطيل الرجوع إلى الـ CSRF token بالكامل، فيمكنك ذلك باستخدام الدالة `preventRequestForgery` في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(originOnly: true);
})
```

عند استخدام وضع المصدر فقط، تتلقى الطلبات التي تفشل في التحقق من المصدر استجابة (response) HTTP برمز `403` بدلًا من الاستجابة `419` المرتبطة عادةً بعدم تطابق الـ CSRF token.

> [!WARNING]
> لا ترسل المتصفحات الـ header `Sec-Fetch-Site` إلا عبر اتصالات آمنة (HTTPS). إذا لم يكن تطبيقك مقدَّمًا عبر HTTPS، فلن يتوفر التحقق من المصدر وسيعود الـ middleware إلى التحقق من الـ CSRF token.

إذا احتاج تطبيقك إلى قبول طلبات من نطاقات فرعية (subdomain)، كأن يقبل `dashboard.example.com` طلبات من `example.com`، فيمكنك السماح بالطلبات من الموقع نفسه (same-site) إضافةً إلى الطلبات من المصدر نفسه:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(allowSameSite: true);
})
```

<a name="csrf-excluding-uris"></a>
### استثناء عناوين URI من الحماية من CSRF

قد ترغب أحيانًا في استثناء مجموعة من عناوين URI من الحماية من CSRF. فمثلًا، إذا كنت تستخدم [Stripe](https://stripe.com) لمعالجة المدفوعات وتعتمد على نظام webhook الخاص بها، فستحتاج إلى استثناء الـ route الخاص بمعالج webhook في Stripe من الحماية من CSRF، لأن Stripe لا تعرف أي CSRF token يجب إرساله إلى الـ routes في تطبيقك.

عادةً، يجب أن تضع هذا النوع من الـ routes خارج الـ middleware group `web` الذي يطبّقه Laravel على جميع الـ routes في ملف `routes/web.php`. ومع ذلك، يمكنك أيضًا استثناء routes محددة بتمرير عناوين URI الخاصة بها إلى الدالة `preventRequestForgery` في ملف `bootstrap/app.php` الخاص بتطبيقك:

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
> للتسهيل، يُعطَّل الـ middleware الخاص بـ CSRF تلقائيًا لجميع الـ routes عند [تشغيل الاختبارات](/docs/{{version}}/testing).

<a name="csrf-x-csrf-token"></a>
## X-CSRF-TOKEN

إضافةً إلى البحث عن CSRF token بوصفه معاملًا (parameter) في طلب (request) POST، سيفحص الـ middleware `PreventRequestForgery` أيضًا الـ header `X-CSRF-TOKEN` الخاص بالطلب. يمكنك مثلًا تخزين الـ token في وسم HTML من نوع `meta`:

```blade
<meta name="csrf-token" content="{{ csrf_token() }}">
```

بعد ذلك، يمكنك توجيه مكتبة مثل jQuery لإضافة الـ token تلقائيًا إلى الـ headers الخاصة بجميع الطلبات. يوفّر هذا حماية بسيطة ومريحة من CSRF لتطبيقات AJAX التي تستخدم تقنيات JavaScript القديمة:

```js
$.ajaxSetup({
    headers: {
        'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
    }
});
```

<a name="csrf-x-xsrf-token"></a>
## X-XSRF-TOKEN

يخزّن Laravel الـ CSRF token الحالي في cookie مشفّر باسم `XSRF-TOKEN` يُضمَّن مع كل استجابة (response) يولّدها إطار العمل (framework). يمكنك استخدام قيمة هذا الـ cookie لضبط الـ header `X-XSRF-TOKEN` الخاص بالطلب (request).

يُرسل هذا الـ cookie أساسًا لتسهيل عمل المطوّر، لأن بعض أطر JavaScript ومكتباتها، مثل Angular وAxios، تضع قيمته تلقائيًا في الـ header `X-XSRF-TOKEN` في الطلبات من المصدر نفسه.
