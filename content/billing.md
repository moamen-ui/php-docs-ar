# Laravel Cashier (Stripe)

- [مقدمة](#introduction)
- [ترقية Cashier](#upgrading-cashier)
- [التثبيت](#installation)
- [الإعدادات](#configuration)
    - [النموذج القابل للفوترة](#billable-model)
    - [مفاتيح API](#api-keys)
    - [إعداد العملة](#currency-configuration)
    - [إعداد الضرائب](#tax-configuration)
    - [التسجيل (Logging)](#logging)
    - [استخدام نماذج مخصصة](#using-custom-models)
- [بداية سريعة](#quickstart)
    - [بيع المنتجات](#quickstart-selling-products)
    - [بيع الاشتراكات](#quickstart-selling-subscriptions)
- [العملاء](#customers)
    - [جلب العملاء](#retrieving-customers)
    - [إنشاء العملاء](#creating-customers)
    - [تحديث العملاء](#updating-customers)
    - [الأرصدة](#balances)
    - [المعرّفات الضريبية](#tax-ids)
    - [مزامنة بيانات العميل مع Stripe](#syncing-customer-data-with-stripe)
    - [بوابة الفوترة](#billing-portal)
- [طرق الدفع](#payment-methods)
    - [تخزين طرق الدفع](#storing-payment-methods)
    - [جلب طرق الدفع](#retrieving-payment-methods)
    - [وجود طريقة دفع](#payment-method-presence)
    - [تحديث طريقة الدفع الافتراضية](#updating-the-default-payment-method)
    - [إضافة طرق الدفع](#adding-payment-methods)
    - [حذف طرق الدفع](#deleting-payment-methods)
- [الاشتراكات](#subscriptions)
    - [إنشاء الاشتراكات](#creating-subscriptions)
    - [التحقق من حالة الاشتراك](#checking-subscription-status)
    - [تغيير الأسعار](#changing-prices)
    - [كمية الاشتراك](#subscription-quantity)
    - [الاشتراكات متعددة المنتجات](#subscriptions-with-multiple-products)
    - [الاشتراكات المتعددة](#multiple-subscriptions)
    - [الفوترة بحسب الاستخدام](#usage-based-billing)
    - [ضرائب الاشتراك](#subscription-taxes)
    - [تاريخ بداية دورة فوترة الاشتراك](#subscription-anchor-date)
    - [إلغاء الاشتراكات](#cancelling-subscriptions)
    - [استئناف الاشتراكات](#resuming-subscriptions)
- [الفترات التجريبية للاشتراكات](#subscription-trials)
    - [مع طلب طريقة الدفع مسبقًا](#with-payment-method-up-front)
    - [دون طلب طريقة الدفع مسبقًا](#without-payment-method-up-front)
    - [تمديد الفترات التجريبية](#extending-trials)
- [معالجة webhooks الخاصة بـStripe](#handling-stripe-webhooks)
    - [تعريف معالجات أحداث webhook](#defining-webhook-event-handlers)
    - [التحقق من توقيعات webhook](#verifying-webhook-signatures)
- [عمليات الدفع الفردية](#single-charges)
    - [عملية دفع بسيطة](#simple-charge)
    - [الدفع مع فاتورة](#charge-with-invoice)
    - [إنشاء Payment Intents](#creating-payment-intents)
    - [ردّ المبالغ المدفوعة](#refunding-charges)
- [الفواتير](#invoices)
    - [جلب الفواتير](#retrieving-invoices)
    - [الفواتير القادمة](#upcoming-invoices)
    - [معاينة فواتير الاشتراك](#previewing-subscription-invoices)
    - [إنشاء فواتير PDF](#generating-invoice-pdfs)
- [الدفع (Checkout)](#checkout)
    - [الدفع للمنتجات](#product-checkouts)
    - [الدفع لعملية فردية](#single-charge-checkouts)
    - [الدفع للاشتراكات](#subscription-checkouts)
    - [جمع المعرّفات الضريبية](#collecting-tax-ids)
    - [دفع الزوار](#guest-checkouts)
- [معالجة المدفوعات الفاشلة](#handling-failed-payments)
    - [تأكيد المدفوعات](#confirming-payments)
- [المصادقة القوية للعملاء](#strong-customer-authentication)
    - [المدفوعات التي تتطلب تأكيدًا إضافيًا](#payments-requiring-additional-confirmation)
    - [إشعارات الدفع خارج الجلسة](#off-session-payment-notifications)
- [Stripe SDK](#stripe-sdk)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

يوفّر [Laravel Cashier Stripe](https://github.com/laravel/cashier-stripe) واجهة سلسة (fluent) ومعبّرة للتعامل مع خدمات فوترة الاشتراكات في [Stripe](https://stripe.com). فهو يتولى تقريبًا كل الشيفرة المتكررة (boilerplate) لفوترة الاشتراكات التي تخشى كتابتها. وإلى جانب إدارة الاشتراكات الأساسية، يستطيع Cashier التعامل مع القسائم (coupons)، وتبديل الاشتراكات، و«كميات» الاشتراك، وفترات السماح عند الإلغاء، بل وإنشاء فواتير بصيغة PDF.

<a name="upgrading-cashier"></a>
## ترقية Cashier

عند الترقية إلى إصدار جديد من Cashier، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/cashier-stripe/blob/16.x/UPGRADE.md) بعناية.

> [!WARNING]
> يستخدم Cashier إصدار واجهة Stripe API الذي تحدّده النسخة المثبّتة لديك من حزمة `stripe/stripe-php`. فعلى سبيل المثال، تستخدم الحزمة `stripe/stripe-php` بإصدارها 21.x إصدار واجهة Stripe API `2026-08-26.dahlia`. ولأن الإصدار الرئيسي الجديد من حزمة Stripe يستهدف عادةً إصدارًا جديدًا من واجهة Stripe API، يجب أن تراجع [سجل تغييرات واجهة Stripe API](https://docs.stripe.com/changelog) قبل ترقية `stripe/stripe-php` إلى إصدار رئيسي جديد.

<a name="installation"></a>
## التثبيت

أولًا، ثبّت حزمة Cashier الخاصة بـStripe باستخدام مدير الحزم Composer:

```shell
composer require laravel/cashier
```

بعد تثبيت الحزمة، انشر تهجيرات (migrations) Cashier باستخدام أمر Artisan `vendor:publish`:

```shell
php artisan vendor:publish --tag="cashier-migrations"
```

ثم نفّذ تهجيرات قاعدة البيانات:

```shell
php artisan migrate
```

ستضيف تهجيرات Cashier عدة أعمدة إلى جدول `users`. كما ستنشئ جدول `subscriptions` جديدًا لحفظ جميع اشتراكات عملائك، وجدول `subscription_items` للاشتراكات التي تضم عدة أسعار.

وإن شئت، يمكنك أيضًا نشر ملف إعدادات Cashier باستخدام أمر Artisan `vendor:publish`:

```shell
php artisan vendor:publish --tag="cashier-config"
```

وأخيرًا، لضمان أن يتعامل Cashier مع جميع أحداث Stripe بالشكل الصحيح، تذكّر أن [تضبط معالجة webhook في Cashier](#handling-stripe-webhooks).

> [!WARNING]
> توصي Stripe بأن يكون أي عمود يُستخدم لتخزين معرّفات Stripe حسّاسًا لحالة الأحرف. لذلك يجب أن تتأكد من ضبط ترتيب المقارنة (collation) للعمود `stripe_id` على `utf8_bin` عند استخدام MySQL. يمكنك الاطلاع على مزيد من المعلومات في [توثيق Stripe](https://stripe.com/docs/upgrades#what-changes-does-stripe-consider-to-be-backwards-compatible).

<a name="configuration"></a>
## الإعدادات

<a name="billable-model"></a>
### النموذج القابل للفوترة

قبل استخدام Cashier، أضف السمة (trait) `Billable` إلى تعريف النموذج القابل للفوترة. وعادةً سيكون هذا النموذج `App\Models\User`. توفّر هذه السمة توابع متعددة تتيح لك تنفيذ مهام الفوترة الشائعة، مثل إنشاء الاشتراكات، وتطبيق القسائم، وتحديث بيانات طريقة الدفع:

```php
use Laravel\Cashier\Billable;

class User extends Authenticatable
{
    use Billable;
}
```

يفترض Cashier أن النموذج القابل للفوترة هو الصنف `App\Models\User` الذي يأتي مع Laravel. وإذا أردت تغيير ذلك، فيمكنك تحديد نموذج آخر عبر التابع `useCustomerModel`. وعادةً يجب استدعاء هذا التابع داخل التابع `boot` في الصنف `AppServiceProvider`:

```php
use App\Models\Cashier\User;
use Laravel\Cashier\Cashier;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Cashier::useCustomerModel(User::class);
}
```

> [!WARNING]
> إذا كنت تستخدم نموذجًا غير النموذج `App\Models\User` الذي يوفّره Laravel، فستحتاج إلى نشر [تهجيرات Cashier](#installation) وتعديلها لتطابق اسم جدول النموذج البديل.

<a name="api-keys"></a>
### مفاتيح API

بعد ذلك، يجب أن تضبط مفاتيح Stripe API في ملف `.env` الخاص بتطبيقك. يمكنك الحصول على مفاتيح Stripe API من لوحة تحكم Stripe:

```ini
STRIPE_KEY=your-stripe-key
STRIPE_SECRET=your-stripe-secret
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
```

> [!WARNING]
> يجب أن تتأكد من تعريف متغير البيئة `STRIPE_WEBHOOK_SECRET` في ملف `.env` الخاص بتطبيقك، لأن هذا المتغير يُستخدم للتحقق من أن webhooks الواردة مصدرها Stripe فعلًا.

<a name="currency-configuration"></a>
### إعداد العملة

العملة الافتراضية في Cashier هي الدولار الأمريكي (USD). يمكنك تغيير العملة الافتراضية بضبط متغير البيئة `CASHIER_CURRENCY` في ملف `.env` الخاص بتطبيقك:

```ini
CASHIER_CURRENCY=eur
```

وإلى جانب إعداد عملة Cashier، يمكنك أيضًا تحديد لغة محلية (locale) تُستخدم عند تنسيق القيم المالية لعرضها في الفواتير. يستخدم Cashier داخليًا [الصنف `NumberFormatter` في PHP](https://www.php.net/manual/en/class.numberformatter.php) لضبط اللغة المحلية للعملة:

```ini
CASHIER_CURRENCY_LOCALE=nl_BE
```

> [!WARNING]
> لاستخدام لغات محلية غير `en`، تأكد من تثبيت امتداد PHP `ext-intl` وإعداده على خادمك.

<a name="tax-configuration"></a>
### إعداد الضرائب

بفضل [Stripe Tax](https://stripe.com/tax)، يمكن حساب الضرائب تلقائيًا لجميع الفواتير التي تنشئها Stripe. يمكنك تفعيل الحساب التلقائي للضرائب باستدعاء التابع `calculateTaxes` داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use Laravel\Cashier\Cashier;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Cashier::calculateTaxes();
}
```

بعد تفعيل حساب الضرائب، ستُحسب الضرائب تلقائيًا لأي اشتراكات جديدة ولأي فواتير تُنشأ لمرة واحدة.

ولكي تعمل هذه الميزة بشكل صحيح، يجب مزامنة بيانات الفوترة الخاصة بالعميل، مثل اسمه وعنوانه ومعرّفه الضريبي، مع Stripe. يمكنك استخدام توابع [مزامنة بيانات العميل](#syncing-customer-data-with-stripe) و[المعرّف الضريبي](#tax-ids) التي يوفّرها Cashier لتحقيق ذلك.

<a name="logging"></a>
### التسجيل (Logging)

يتيح لك Cashier تحديد قناة السجل التي تُستخدم عند تسجيل أخطاء Stripe الفادحة. يمكنك تحديد قناة السجل بتعريف متغير البيئة `CASHIER_LOGGER` في ملف `.env` الخاص بتطبيقك:

```ini
CASHIER_LOGGER=stack
```

أما الاستثناءات الناتجة عن استدعاءات Stripe API فستُسجَّل عبر قناة السجل الافتراضية في تطبيقك.

<a name="using-custom-models"></a>
### استخدام نماذج مخصصة

يمكنك توسيع النماذج التي يستخدمها Cashier داخليًا بتعريف نموذج خاص بك يوسّع النموذج المقابل في Cashier:

```php
use Laravel\Cashier\Subscription as CashierSubscription;

class Subscription extends CashierSubscription
{
    // ...
}
```

بعد تعريف نموذجك، يمكنك توجيه Cashier إلى استخدام النموذج المخصص عبر الصنف `Laravel\Cashier\Cashier`. وعادةً يجب أن تُعلِم Cashier بنماذجك المخصصة داخل التابع `boot` في الصنف `App\Providers\AppServiceProvider` الخاص بتطبيقك:

```php
use App\Models\Cashier\Subscription;
use App\Models\Cashier\SubscriptionItem;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Cashier::useSubscriptionModel(Subscription::class);
    Cashier::useSubscriptionItemModel(SubscriptionItem::class);
}
```

<a name="quickstart"></a>
## بداية سريعة

<a name="quickstart-selling-products"></a>
### بيع المنتجات

> [!NOTE]
> قبل استخدام Stripe Checkout، يجب أن تعرّف منتجات بأسعار ثابتة في لوحة تحكم Stripe. وبالإضافة إلى ذلك، يجب أن [تضبط معالجة webhook في Cashier](#handling-stripe-webhooks).

قد يبدو تقديم الفوترة للمنتجات والاشتراكات عبر تطبيقك أمرًا مخيفًا. لكن بفضل Cashier و[Stripe Checkout](https://stripe.com/payments/checkout)، يمكنك بسهولة بناء تكاملات دفع حديثة ومتينة.

لتحصيل المال من العملاء مقابل منتجات غير متكررة تُدفع مرة واحدة، سنستخدم Cashier لتوجيه العملاء إلى Stripe Checkout، حيث يُدخلون بيانات الدفع ويؤكدون عملية الشراء. وبعد إتمام الدفع عبر Checkout، يُعاد توجيه العميل إلى رابط نجاح تختاره داخل تطبيقك:

```php
use Illuminate\Http\Request;

Route::get('/checkout', function (Request $request) {
    $stripePriceId = 'price_deluxe_album';

    $quantity = 1;

    return $request->user()->checkout([$stripePriceId => $quantity], [
        'success_url' => route('checkout-success'),
        'cancel_url' => route('checkout-cancel'),
    ]);
})->name('checkout');

Route::view('/checkout/success', 'checkout.success')->name('checkout-success');
Route::view('/checkout/cancel', 'checkout.cancel')->name('checkout-cancel');
```

كما ترى في المثال أعلاه، سنستخدم التابع `checkout` الذي يوفّره Cashier لإعادة توجيه العميل إلى Stripe Checkout من أجل «معرّف سعر» (price identifier) معيّن. وعند استخدام Stripe، تشير «الأسعار» (prices) إلى [الأسعار المعرّفة لمنتجات محددة](https://stripe.com/docs/products-prices/how-products-and-prices-work).

عند الحاجة، سينشئ التابع `checkout` تلقائيًا عميلًا في Stripe ويربط سجل عميل Stripe ذاك بالمستخدم المقابل في قاعدة بيانات تطبيقك. وبعد إكمال جلسة الدفع، يُعاد توجيه العميل إلى صفحة نجاح أو إلغاء مخصصة يمكنك أن تعرض فيها رسالة توضيحية له.

<a name="providing-meta-data-to-stripe-checkout"></a>
#### تمرير بيانات وصفية إلى Stripe Checkout

عند بيع المنتجات، من الشائع تتبّع الطلبات المكتملة والمنتجات المشتراة عبر النموذجين `Cart` و`Order` اللذين يعرّفهما تطبيقك. وعند إعادة توجيه العملاء إلى Stripe Checkout لإتمام عملية شراء، قد تحتاج إلى تمرير معرّف طلب موجود لتتمكن من ربط عملية الشراء المكتملة بالطلب المقابل عندما يعود العميل إلى تطبيقك.

ولتحقيق ذلك، يمكنك تمرير مصفوفة `metadata` إلى التابع `checkout`. لنتخيل أن طلبًا `Order` معلّقًا يُنشأ داخل تطبيقنا عندما يبدأ المستخدم عملية الدفع. تذكّر أن النموذجين `Cart` و`Order` في هذا المثال توضيحيان فقط ولا يوفّرهما Cashier، ولك حرية تنفيذ هذه المفاهيم بما يناسب احتياجات تطبيقك:

```php
use App\Models\Cart;
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/cart/{cart}/checkout', function (Request $request, Cart $cart) {
    $order = Order::create([
        'cart_id' => $cart->id,
        'price_ids' => $cart->price_ids,
        'status' => 'incomplete',
    ]);

    return $request->user()->checkout($order->price_ids, [
        'success_url' => route('checkout-success').'?session_id={CHECKOUT_SESSION_ID}',
        'cancel_url' => route('checkout-cancel'),
        'metadata' => ['order_id' => $order->id],
    ]);
})->name('checkout');
```

كما ترى في المثال أعلاه، عندما يبدأ المستخدم عملية الدفع، نمرّر إلى التابع `checkout` جميع معرّفات أسعار Stripe المرتبطة بالسلة / الطلب. وبالطبع، يقع على عاتق تطبيقك ربط هذه العناصر بـ«سلة التسوق» أو بالطلب عندما يضيفها العميل. كما نمرّر معرّف الطلب إلى جلسة Stripe Checkout عبر المصفوفة `metadata`. وأخيرًا، أضفنا متغير القالب `CHECKOUT_SESSION_ID` إلى مسار النجاح الخاص بـCheckout. وعندما تعيد Stripe توجيه العملاء إلى تطبيقك، سيُملأ متغير القالب هذا تلقائيًا بمعرّف جلسة Checkout.

بعد ذلك، لنبنِ مسار النجاح الخاص بـCheckout. هذا هو المسار الذي يُعاد توجيه المستخدمين إليه بعد إتمام عملية الشراء عبر Stripe Checkout. وداخل هذا المسار، يمكننا جلب معرّف جلسة Stripe Checkout وكائن Stripe Checkout المرتبط به للوصول إلى البيانات الوصفية التي مررناها وتحديث طلب العميل وفقًا لذلك:

```php
use App\Models\Order;
use Illuminate\Http\Request;
use Laravel\Cashier\Cashier;

Route::get('/checkout/success', function (Request $request) {
    $sessionId = $request->get('session_id');

    if ($sessionId === null) {
        return;
    }

    $session = Cashier::stripe()->checkout->sessions->retrieve($sessionId);

    if ($session->payment_status !== 'paid') {
        return;
    }

    $orderId = $session['metadata']['order_id'] ?? null;

    $order = Order::findOrFail($orderId);

    $order->update(['status' => 'completed']);

    return view('checkout-success', ['order' => $order]);
})->name('checkout-success');
```

يُرجى مراجعة توثيق Stripe للمزيد من المعلومات حول [البيانات التي يحتويها كائن جلسة Checkout](https://stripe.com/docs/api/checkout/sessions/object).

<a name="quickstart-selling-subscriptions"></a>
### بيع الاشتراكات

> [!NOTE]
> قبل استخدام Stripe Checkout، يجب أن تعرّف منتجات بأسعار ثابتة في لوحة تحكم Stripe. وبالإضافة إلى ذلك، يجب أن [تضبط معالجة webhook في Cashier](#handling-stripe-webhooks).

قد يبدو تقديم الفوترة للمنتجات والاشتراكات عبر تطبيقك أمرًا مخيفًا. لكن بفضل Cashier و[Stripe Checkout](https://stripe.com/payments/checkout)، يمكنك بسهولة بناء تكاملات دفع حديثة ومتينة.

لتعلّم كيفية بيع الاشتراكات باستخدام Cashier وStripe Checkout، لنأخذ مثالًا بسيطًا لخدمة اشتراك لها خطة أساسية شهرية (`price_basic_monthly`) وسنوية (`price_basic_yearly`). يمكن تجميع هذين السعرين تحت منتج «Basic» (`pro_basic`) في لوحة تحكم Stripe. وبالإضافة إلى ذلك، قد تقدّم خدمة الاشتراك لدينا خطة Expert باسم `pro_expert`.

أولًا، لنكتشف كيف يمكن للعميل أن يشترك في خدماتنا. بالطبع، يمكنك أن تتخيل أن العميل ينقر زر «اشترك» للخطة الأساسية في صفحة الأسعار بتطبيقنا. يجب أن يوجّه هذا الزر أو الرابط المستخدم إلى مسار في Laravel ينشئ جلسة Stripe Checkout للخطة التي اختارها:

```php
use Illuminate\Http\Request;

Route::get('/subscription-checkout', function (Request $request) {
    return $request->user()
        ->newSubscription('default', 'price_basic_monthly')
        ->trialDays(5)
        ->allowPromotionCodes()
        ->checkout([
            'success_url' => route('your-success-route'),
            'cancel_url' => route('your-cancel-route'),
        ]);
});
```

كما ترى في المثال أعلاه، سنعيد توجيه العميل إلى جلسة Stripe Checkout تتيح له الاشتراك في خطتنا الأساسية. وبعد نجاح الدفع أو إلغائه، يُعاد توجيه العميل إلى الرابط الذي مررناه إلى التابع `checkout`. ولمعرفة متى بدأ اشتراكه فعليًا (لأن بعض طرق الدفع تحتاج إلى بضع ثوانٍ للمعالجة)، سنحتاج أيضًا إلى [ضبط معالجة webhook في Cashier](#handling-stripe-webhooks).

الآن وقد صار بإمكان العملاء بدء الاشتراكات، نحتاج إلى تقييد أجزاء معينة من تطبيقنا بحيث لا يصل إليها إلا المشتركون. وبالطبع، يمكننا دائمًا معرفة حالة اشتراك المستخدم الحالية عبر التابع `subscribed` الذي توفّره السمة (trait) `Billable` في Cashier:

```blade
@if ($user->subscribed())
    <p>You are subscribed.</p>
@endif
```

ويمكننا أيضًا بسهولة معرفة ما إذا كان المستخدم مشتركًا في منتج أو سعر معيّن:

```blade
@if ($user->subscribedToProduct('pro_basic'))
    <p>You are subscribed to our Basic product.</p>
@endif

@if ($user->subscribedToPrice('price_basic_monthly'))
    <p>You are subscribed to our monthly Basic plan.</p>
@endif
```

<a name="quickstart-building-a-subscribed-middleware"></a>
#### بناء برمجية وسيطة للمشتركين

لتسهيل الأمر، قد ترغب في إنشاء [برمجية وسيطة (middleware)](/docs/{{version}}/middleware) تحدد ما إذا كان الطلب الوارد من مستخدم مشترك. وبعد تعريف هذه البرمجية الوسيطة، يمكنك بسهولة إسنادها إلى مسار لمنع المستخدمين غير المشتركين من الوصول إليه:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Subscribed
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->subscribed()) {
            // Redirect user to billing page and ask them to subscribe...
            return redirect('/billing');
        }

        return $next($request);
    }
}
```

بعد تعريف البرمجية الوسيطة، يمكنك إسنادها إلى مسار:

```php
use App\Http\Middleware\Subscribed;

Route::get('/dashboard', function () {
    // ...
})->middleware([Subscribed::class]);
```

<a name="quickstart-allowing-customers-to-manage-their-billing-plan"></a>
#### السماح للعملاء بإدارة خطة الفوترة الخاصة بهم

بالطبع، قد يرغب العملاء في تغيير خطة اشتراكهم إلى منتج آخر أو «مستوى» آخر. وأسهل طريقة للسماح بذلك هي توجيه العملاء إلى [بوابة فوترة العملاء](https://stripe.com/docs/no-code/customer-portal) من Stripe، وهي واجهة مستخدم مستضافة تتيح للعملاء تنزيل الفواتير وتحديث طريقة الدفع وتغيير خطط الاشتراك.

أولًا، عرّف رابطًا أو زرًا داخل تطبيقك يوجّه المستخدمين إلى مسار في Laravel سنستخدمه لبدء جلسة بوابة الفوترة:

```blade
<a href="{{ route('billing') }}">
    Billing
</a>
```

بعد ذلك، لنعرّف المسار الذي يبدأ جلسة بوابة فوترة العملاء في Stripe ويعيد توجيه المستخدم إلى البوابة. يقبل التابع `redirectToBillingPortal` الرابط الذي يجب أن يعود إليه المستخدمون عند الخروج من البوابة:

```php
use Illuminate\Http\Request;

Route::get('/billing', function (Request $request) {
    return $request->user()->redirectToBillingPortal(route('dashboard'));
})->middleware(['auth'])->name('billing');
```

> [!NOTE]
> ما دمت قد ضبطت معالجة webhook في Cashier، فسيحافظ Cashier تلقائيًا على تزامن جداول قاعدة بيانات تطبيقك المرتبطة بـCashier عبر فحص webhooks الواردة من Stripe. فعلى سبيل المثال، عندما يلغي المستخدم اشتراكه عبر بوابة فوترة العملاء في Stripe، سيستقبل Cashier الـwebhook المقابل ويعلّم الاشتراك بأنه «ملغى» في قاعدة بيانات تطبيقك.

<a name="customers"></a>
## العملاء

<a name="retrieving-customers"></a>
### جلب العملاء

يمكنك جلب عميل بمعرّف Stripe الخاص به باستخدام التابع `Cashier::findBillable`. يُرجع هذا التابع نسخة من النموذج القابل للفوترة:

```php
use Laravel\Cashier\Cashier;

$user = Cashier::findBillable($stripeId);
```

<a name="creating-customers"></a>
### إنشاء العملاء

أحيانًا قد ترغب في إنشاء عميل في Stripe دون بدء اشتراك. يمكنك فعل ذلك باستخدام التابع `createAsStripeCustomer`:

```php
$stripeCustomer = $user->createAsStripeCustomer();
```

بعد إنشاء العميل في Stripe، يمكنك بدء اشتراك في وقت لاحق. ويمكنك تقديم مصفوفة `$options` اختيارية لتمرير أي [معاملات إنشاء عميل أخرى تدعمها Stripe API](https://stripe.com/docs/api/customers/create):

```php
$stripeCustomer = $user->createAsStripeCustomer($options);
```

يمكنك استخدام التابع `asStripeCustomer` إذا أردت إرجاع كائن عميل Stripe للنموذج القابل للفوترة:

```php
$stripeCustomer = $user->asStripeCustomer();
```

ويمكن استخدام التابع `createOrGetStripeCustomer` إذا أردت جلب كائن عميل Stripe لنموذج قابل للفوترة معيّن وأنت لست متأكدًا مما إذا كان هذا النموذج عميلًا في Stripe بالفعل. سينشئ هذا التابع عميلًا جديدًا في Stripe إذا لم يكن موجودًا:

```php
$stripeCustomer = $user->createOrGetStripeCustomer();
```

<a name="updating-customers"></a>
### تحديث العملاء

أحيانًا قد ترغب في تحديث عميل Stripe مباشرةً بمعلومات إضافية. يمكنك فعل ذلك باستخدام التابع `updateStripeCustomer`. يقبل هذا التابع مصفوفة من [خيارات تحديث العميل التي تدعمها Stripe API](https://stripe.com/docs/api/customers/update):

```php
$stripeCustomer = $user->updateStripeCustomer($options);
```

<a name="balances"></a>
### الأرصدة

تتيح لك Stripe إضافة مبلغ إلى «رصيد» العميل أو خصمه منه. وسيُضاف هذا الرصيد أو يُخصم لاحقًا على الفواتير الجديدة. للتحقق من إجمالي رصيد العميل، يمكنك استخدام التابع `balance` المتاح في نموذجك القابل للفوترة. يُرجع التابع `balance` تمثيلًا نصيًا منسّقًا للرصيد بعملة العميل:

```php
$balance = $user->balance();
```

لإضافة مبلغ إلى رصيد العميل، يمكنك تمرير قيمة إلى التابع `creditBalance`. وإن شئت، يمكنك أيضًا تمرير وصف:

```php
$user->creditBalance(500, 'Premium customer top-up.');
```

أما تمرير قيمة إلى التابع `debitBalance` فسيخصم من رصيد العميل:

```php
$user->debitBalance(300, 'Bad usage penalty.');
```

ينشئ التابع `applyBalance` معاملات رصيد جديدة للعميل. ويمكنك جلب سجلات هذه المعاملات باستخدام التابع `balanceTransactions`، وهو مفيد لتوفير سجل بالإضافات والخصومات ليراجعه العميل:

```php
// Retrieve all transactions...
$transactions = $user->balanceTransactions();

foreach ($transactions as $transaction) {
    // Transaction amount...
    $amount = $transaction->amount(); // $2.31

    // Retrieve the related invoice when available...
    $invoice = $transaction->invoice();
}
```

<a name="tax-ids"></a>
### المعرّفات الضريبية

يوفّر Cashier طريقة سهلة لإدارة المعرّفات الضريبية للعميل. فعلى سبيل المثال، يمكن استخدام التابع `taxIds` لجلب جميع [المعرّفات الضريبية](https://stripe.com/docs/api/customer_tax_ids/object) المسندة إلى عميل في صورة مجموعة (collection):

```php
$taxIds = $user->taxIds();
```

ويمكنك أيضًا جلب معرّف ضريبي محدد لعميل عبر معرّفه:

```php
$taxId = $user->findTaxId('txi_belgium');
```

ويمكنك إنشاء معرّف ضريبي جديد بتمرير [نوع](https://stripe.com/docs/api/customer_tax_ids/object#tax_id_object-type) وقيمة صالحين إلى التابع `createTaxId`:

```php
$taxId = $user->createTaxId('eu_vat', 'BE0123456789');
```

يضيف التابع `createTaxId` معرّف ضريبة القيمة المضافة (VAT) إلى حساب العميل فورًا. و[تتحقق Stripe أيضًا من معرّفات VAT](https://stripe.com/docs/invoicing/customer/tax-ids#validation)، لكن هذه العملية غير متزامنة. يمكنك أن تُشعَر بتحديثات التحقق بالاشتراك في حدث webhook `customer.tax_id.updated` وفحص [معامل `verification` الخاص بمعرّفات VAT](https://stripe.com/docs/api/customer_tax_ids/object#tax_id_object-verification). وللمزيد من المعلومات حول معالجة webhooks، يُرجى الرجوع إلى [التوثيق الخاص بتعريف معالجات webhook](#handling-stripe-webhooks).

يمكنك حذف معرّف ضريبي باستخدام التابع `deleteTaxId`:

```php
$user->deleteTaxId('txi_belgium');
```

<a name="syncing-customer-data-with-stripe"></a>
### مزامنة بيانات العميل مع Stripe

عادةً، عندما يحدّث مستخدمو تطبيقك أسماءهم أو عناوين بريدهم الإلكتروني أو أي معلومات أخرى تخزّنها Stripe أيضًا، يجب أن تُعلِم Stripe بهذه التحديثات. وبذلك تبقى نسخة Stripe من المعلومات متزامنة مع نسخة تطبيقك.

ولأتمتة ذلك، يمكنك تعريف مستمع حدث (event listener) على نموذجك القابل للفوترة يستجيب للحدث `updated` الخاص بالنموذج. ثم، داخل المستمع، يمكنك استدعاء التابع `syncStripeCustomerDetails` على النموذج:

```php
use App\Models\User;
use function Illuminate\Events\queueable;

/**
 * The "booted" method of the model.
 */
protected static function booted(): void
{
    static::updated(queueable(function (User $customer) {
        if ($customer->hasStripeId()) {
            $customer->syncStripeCustomerDetails();
        }
    }));
}
```

الآن، في كل مرة يُحدَّث فيها نموذج العميل، ستُزامَن معلوماته مع Stripe. ولتسهيل الأمر، سيزامن Cashier معلومات العميل تلقائيًا مع Stripe عند إنشاء العميل أول مرة.

يمكنك تخصيص الأعمدة المستخدمة في مزامنة معلومات العميل مع Stripe بتجاوز (override) عدد من التوابع التي يوفّرها Cashier. فعلى سبيل المثال، يمكنك تجاوز التابع `stripeName` لتخصيص السمة التي تُعتبر «اسم» العميل عندما يزامن Cashier معلومات العميل مع Stripe:

```php
/**
 * Get the customer name that should be synced to Stripe.
 */
public function stripeName(): string|null
{
    return $this->company_name;
}
```

وبالمثل، يمكنك تجاوز التوابع `stripeEmail` و`stripePhone` (بحد أقصى 20 حرفًا) و`stripeAddress` و`stripePreferredLocales`. ستزامن هذه التوابع المعلومات مع معاملات العميل المقابلة عند [تحديث كائن عميل Stripe](https://stripe.com/docs/api/customers/update). وإذا أردت التحكم الكامل في عملية مزامنة معلومات العميل، فيمكنك تجاوز التابع `syncStripeCustomerDetails`.

<a name="billing-portal"></a>
### بوابة الفوترة

توفّر Stripe [طريقة سهلة لإعداد بوابة فوترة](https://stripe.com/docs/billing/subscriptions/customer-portal) ليتمكن عميلك من إدارة اشتراكه وطرق الدفع وعرض سجل الفوترة. يمكنك إعادة توجيه مستخدميك إلى بوابة الفوترة باستدعاء التابع `redirectToBillingPortal` على النموذج القابل للفوترة من متحكّم (controller) أو مسار:

```php
use Illuminate\Http\Request;

Route::get('/billing-portal', function (Request $request) {
    return $request->user()->redirectToBillingPortal();
});
```

افتراضيًا، عندما ينتهي المستخدم من إدارة اشتراكه، سيتمكن من العودة إلى المسار `home` في تطبيقك عبر رابط داخل بوابة فوترة Stripe. ويمكنك تحديد رابط مخصص يعود إليه المستخدم بتمرير الرابط وسيطًا إلى التابع `redirectToBillingPortal`:

```php
use Illuminate\Http\Request;

Route::get('/billing-portal', function (Request $request) {
    return $request->user()->redirectToBillingPortal(route('billing'));
});
```

وإذا أردت إنشاء رابط بوابة الفوترة دون إنشاء استجابة إعادة توجيه HTTP، فيمكنك استدعاء التابع `billingPortalUrl`:

```php
$url = $request->user()->billingPortalUrl(route('billing'));
```

<a name="payment-methods"></a>
## طرق الدفع

<a name="storing-payment-methods"></a>
### تخزين طرق الدفع

لإنشاء اشتراكات أو تنفيذ عمليات دفع «لمرة واحدة» عبر Stripe، سيحتاج تطبيقك إلى جمع بيانات الدفع من العميل بشكل آمن. تختلف الطريقة المستخدمة لتحقيق ذلك بحسب ما إذا كنت تنوي تخزين طريقة الدفع لاشتراكات مستقبلية أم معالجة عملية دفع واحدة فورًا، لذلك سنستعرض الحالتين أدناه.

يمكن استخدام [Payment Element](https://stripe.com/docs/payments/payment-element) من Stripe لدعم طرق دفع متعددة، مثل البطاقات وApple Pay وGoogle Pay وiDEAL.

<a name="payment-element-for-subscriptions"></a>
#### Payment Element للاشتراكات

أولًا، أنشئ Setup Intent ومرّره إلى العرض (view):

```php
return view('subscribe', [
    'intent' => $user->createSetupIntent()
]);
```

ركّب Payment Element باستخدام `client_secret` الخاص بـSetup Intent:

```html
<div id="payment-element"></div>
<button id="submit">Subscribe</button>

<script src="https://js.stripe.com/v3/"></script>
<script>
    const stripe = Stripe('stripe-public-key');

    const elements = stripe.elements({
        clientSecret: '{{ $intent->client_secret }}'
    });

    const paymentElement = elements.create('payment');

    paymentElement.mount('#payment-element');

    document.getElementById('submit').addEventListener('click', async () => {
        const { error } = await stripe.confirmSetup({
            elements,
            confirmParams: {
                return_url: '{{ route("subscription.complete") }}',
            },
        });

        if (error) {
            // Display "error.message" to the user...
        }
    });
</script>
```

بعد أن تعيد Stripe التوجيه إلى `return_url` الخاص بك، سيتوفر معرّف `setup_intent` معاملًا في سلسلة الاستعلام (query string). يمكنك استخدام هذه القيمة لجلب طريقة الدفع وإنشاء الاشتراك:

```php
use Illuminate\Http\Request;

Route::get('/subscription/complete', function (Request $request) {
    $setupIntent = $request->user()->findSetupIntent(
        $request->setup_intent
    );

    $paymentMethod = $setupIntent->payment_method;

    $request->user()
        ->newSubscription('default', 'price_xxx')
        ->create($paymentMethod);

    return redirect('/dashboard');
})->name('subscription.complete');
```

وإذا كنت تستخدم Payment Element لتحديث طريقة الدفع الافتراضية للعميل بدلًا من إنشاء اشتراك، فيمكنك تمرير معرّف طريقة الدفع إلى التابع [`updateDefaultPaymentMethod`](#updating-the-default-payment-method).

<a name="payment-element-for-single-charges"></a>
#### Payment Element لعمليات الدفع الفردية

في عمليات الدفع لمرة واحدة، أنشئ Payment Intent باستخدام التابع `pay` في Cashier. وعادةً يجب أن تخزّن معرّف Payment Intent في الطلب المقابل داخل تطبيقك، لكي تتمكن من جلب الطلب بعد أن تعيد Stripe توجيه العميل إلى تطبيقك. يفترض المثال التالي أن تطبيقك يحتوي على نموذج `Order` له الأعمدة `user_id` و`amount` و`status` و`stripe_payment_intent_id`:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::post('/pay', function (Request $request) {
    $amount = 1000;

    $payment = $request->user()->pay($amount);

    $order = Order::create([
        'user_id' => $request->user()->id,
        'amount' => $amount,
        'status' => 'pending',
        'stripe_payment_intent_id' => $payment->id,
    ]);

    return view('checkout', [
        'clientSecret' => $payment->client_secret,
        'order' => $order,
    ]);
});
```

ثم ركّب Payment Element وأكّد الدفع:

```html
<div id="payment-element"></div>
<button id="submit">Pay Now</button>

<script src="https://js.stripe.com/v3/"></script>
<script>
    const stripe = Stripe('stripe-public-key');

    const elements = stripe.elements({
        clientSecret: '{{ $clientSecret }}'
    });

    const paymentElement = elements.create('payment');

    paymentElement.mount('#payment-element');

    document.getElementById('submit').addEventListener('click', async () => {
        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: '{{ route("payment.complete") }}',
            },
        });

        if (error) {
            // Display "error.message" to the user...
        }
    });
</script>
```

بعد إعادة التوجيه، يمكنك استخدام معامل سلسلة الاستعلام `payment_intent` لجلب الطلب وPayment Intent المقابلين. وقبل تنفيذ الطلب، يجب أن تتحقق من أن الطلب يخص العميل المصادَق عليه، وأن Payment Intent يخص العميل المصادَق عليه أيضًا وقد نجح:

```php
use App\Models\Order;
use Illuminate\Http\Request;

Route::get('/payment/complete', function (Request $request) {
    $order = Order::where('user_id', $request->user()->id)
        ->where('stripe_payment_intent_id', $request->payment_intent)
        ->firstOrFail();

    $paymentIntent = $request->user()
        ->stripe()
        ->paymentIntents
        ->retrieve($request->payment_intent);

    if ($paymentIntent->customer === $request->user()->stripe_id &&
        $paymentIntent->status === 'succeeded') {
        $order->update(['status' => 'paid']);

        // Fulfill the order...
    }

    return redirect('/dashboard');
})->name('payment.complete');
```

<a name="retrieving-payment-methods"></a>
### جلب طرق الدفع

يُرجع التابع `paymentMethods` على نسخة النموذج القابل للفوترة مجموعة من نسخ `Laravel\Cashier\PaymentMethod`:

```php
$paymentMethods = $user->paymentMethods();
```

افتراضيًا، يُرجع هذا التابع طرق الدفع من جميع الأنواع. ولجلب طرق دفع من نوع محدد، يمكنك تمرير `type` وسيطًا إلى التابع:

```php
$paymentMethods = $user->paymentMethods('sepa_debit');
```

ولجلب طريقة الدفع الافتراضية للعميل، يمكن استخدام التابع `defaultPaymentMethod`:

```php
$paymentMethod = $user->defaultPaymentMethod();
```

ويمكنك جلب طريقة دفع محددة مرتبطة بالنموذج القابل للفوترة باستخدام التابع `findPaymentMethod`:

```php
$paymentMethod = $user->findPaymentMethod($paymentMethodId);
```

<a name="payment-method-presence"></a>
### وجود طريقة دفع

لمعرفة ما إذا كان للنموذج القابل للفوترة طريقة دفع افتراضية مرتبطة بحسابه، استدعِ التابع `hasDefaultPaymentMethod`:

```php
if ($user->hasDefaultPaymentMethod()) {
    // ...
}
```

ويمكنك استخدام التابع `hasPaymentMethod` لمعرفة ما إذا كانت لدى النموذج القابل للفوترة طريقة دفع واحدة على الأقل مرتبطة بحسابه:

```php
if ($user->hasPaymentMethod()) {
    // ...
}
```

يتحقق هذا التابع مما إذا كانت للنموذج القابل للفوترة أي طريقة دفع على الإطلاق. ولمعرفة ما إذا كانت للنموذج طريقة دفع من نوع محدد، يمكنك تمرير `type` وسيطًا إلى التابع:

```php
if ($user->hasPaymentMethod('sepa_debit')) {
    // ...
}
```

<a name="updating-the-default-payment-method"></a>
### تحديث طريقة الدفع الافتراضية

يمكن استخدام التابع `updateDefaultPaymentMethod` لتحديث معلومات طريقة الدفع الافتراضية للعميل. يقبل هذا التابع معرّف طريقة دفع من Stripe ويعيّن طريقة الدفع الجديدة طريقةً افتراضية للفوترة:

```php
$user->updateDefaultPaymentMethod($paymentMethod);
```

ولمزامنة معلومات طريقة الدفع الافتراضية لديك مع معلومات طريقة الدفع الافتراضية للعميل في Stripe، يمكنك استخدام التابع `updateDefaultPaymentMethodFromStripe`:

```php
$user->updateDefaultPaymentMethodFromStripe();
```

> [!WARNING]
> لا يمكن استخدام طريقة الدفع الافتراضية للعميل إلا في إصدار الفواتير وإنشاء اشتراكات جديدة. وبسبب قيود تفرضها Stripe، لا يمكن استخدامها في عمليات الدفع الفردية.

<a name="adding-payment-methods"></a>
### إضافة طرق الدفع

لإضافة طريقة دفع جديدة، يمكنك استدعاء التابع `addPaymentMethod` على النموذج القابل للفوترة وتمرير معرّف طريقة الدفع:

```php
$user->addPaymentMethod($paymentMethod);
```

> [!NOTE]
> لمعرفة كيفية جلب معرّفات طرق الدفع، راجع [توثيق تخزين طرق الدفع](#storing-payment-methods).

<a name="deleting-payment-methods"></a>
### حذف طرق الدفع

لحذف طريقة دفع، يمكنك استدعاء التابع `delete` على نسخة `Laravel\Cashier\PaymentMethod` التي تريد حذفها:

```php
$paymentMethod->delete();
```

يحذف التابع `deletePaymentMethod` طريقة دفع محددة من النموذج القابل للفوترة:

```php
$user->deletePaymentMethod('pm_visa');
```

ويحذف التابع `deletePaymentMethods` جميع معلومات طرق الدفع الخاصة بالنموذج القابل للفوترة:

```php
$user->deletePaymentMethods();
```

افتراضيًا، يحذف هذا التابع طرق الدفع من جميع الأنواع. ولحذف طرق دفع من نوع محدد، يمكنك تمرير `type` وسيطًا إلى التابع:

```php
$user->deletePaymentMethods('sepa_debit');
```

> [!WARNING]
> إذا كان لدى المستخدم اشتراك نشط، فيجب ألا يسمح تطبيقك له بحذف طريقة الدفع الافتراضية.

<a name="subscriptions"></a>
## الاشتراكات

توفّر الاشتراكات طريقة لإعداد مدفوعات متكررة لعملائك. وتدعم اشتراكات Stripe التي يديرها Cashier تعدد أسعار الاشتراك، وكميات الاشتراك، والفترات التجريبية، وغير ذلك.

<a name="creating-subscriptions"></a>
### إنشاء الاشتراكات

لإنشاء اشتراك، اجلب أولًا نسخة من نموذجك القابل للفوترة، وستكون عادةً نسخة من `App\Models\User`. وبعد جلب نسخة النموذج، يمكنك استخدام التابع `newSubscription` لإنشاء اشتراك للنموذج:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $request->user()->newSubscription(
        'default', 'price_monthly'
    )->create($request->paymentMethodId);

    // ...
});
```

يجب أن يكون الوسيط الأول الممرَّر إلى التابع `newSubscription` هو النوع الداخلي للاشتراك. فإذا كان تطبيقك يقدّم اشتراكًا واحدًا فقط، فيمكنك تسميته `default` أو `primary`. هذا النوع مخصص للاستخدام الداخلي في التطبيق فقط ولا يُقصد عرضه للمستخدمين. وبالإضافة إلى ذلك، يجب ألا يحتوي على مسافات، ويجب ألا يُغيَّر أبدًا بعد إنشاء الاشتراك. أما الوسيط الثاني فهو السعر المحدد الذي يشترك فيه المستخدم. ويجب أن تطابق هذه القيمة معرّف السعر في Stripe.

يقبل التابع `create` [معرّف طريقة دفع من Stripe](#storing-payment-methods) أو كائن `PaymentMethod` من Stripe، ويبدأ الاشتراك ويحدّث قاعدة بياناتك بمعرّف عميل Stripe الخاص بالنموذج القابل للفوترة وبمعلومات الفوترة الأخرى ذات الصلة.

> [!WARNING]
> تمرير معرّف طريقة دفع مباشرةً إلى التابع `create` الخاص بالاشتراك سيضيفها أيضًا تلقائيًا إلى طرق الدفع المخزّنة للمستخدم.

<a name="collecting-recurring-payments-via-invoice-emails"></a>
#### تحصيل المدفوعات المتكررة عبر رسائل الفواتير

بدلًا من تحصيل المدفوعات المتكررة من العميل تلقائيًا، يمكنك توجيه Stripe إلى إرسال فاتورة بالبريد الإلكتروني إلى العميل في كل مرة يحين فيها موعد الدفعة المتكررة. ثم يمكن للعميل دفع الفاتورة يدويًا بعد استلامها. ولا يحتاج العميل إلى تقديم طريقة دفع مسبقًا عند تحصيل المدفوعات المتكررة عبر الفواتير:

```php
$user->newSubscription('default', 'price_monthly')->createAndSendInvoice();
```

يحدد الخيار `days_until_due` المدة المتاحة للعميل لدفع فاتورته قبل إلغاء اشتراكه. وهي 30 يومًا افتراضيًا، لكن يمكنك تمرير قيمة محددة لهذا الخيار إن شئت:

```php
$user->newSubscription('default', 'price_monthly')->createAndSendInvoice([], [
    'days_until_due' => 30
]);
```

<a name="subscription-quantities"></a>
#### الكميات

إذا أردت تحديد [كمية](https://stripe.com/docs/billing/subscriptions/quantities) معينة للسعر عند إنشاء الاشتراك، فيجب أن تستدعي التابع `quantity` على منشئ الاشتراك قبل إنشائه:

```php
$user->newSubscription('default', 'price_monthly')
    ->quantity(5)
    ->create($paymentMethod);
```

<a name="additional-details"></a>
#### تفاصيل إضافية

إذا أردت تحديد خيارات إضافية لـ[العميل](https://stripe.com/docs/api/customers/create) أو [الاشتراك](https://stripe.com/docs/api/subscriptions/create) تدعمها Stripe، فيمكنك تمريرها وسيطين ثانيًا وثالثًا إلى التابع `create`:

```php
$user->newSubscription('default', 'price_monthly')->create($paymentMethod, [
    'email' => $email,
], [
    'metadata' => ['note' => 'Some extra information.'],
]);
```

<a name="coupons"></a>
#### القسائم

إذا أردت تطبيق قسيمة عند إنشاء الاشتراك، فيمكنك استخدام التابع `withCoupon`:

```php
$user->newSubscription('default', 'price_monthly')
    ->withCoupon('code')
    ->create($paymentMethod);
```

أو، إذا أردت تطبيق [رمز ترويجي من Stripe](https://stripe.com/docs/billing/subscriptions/discounts/codes)، فيمكنك استخدام التابع `withPromotionCode`:

```php
$user->newSubscription('default', 'price_monthly')
    ->withPromotionCode('promo_code_id')
    ->create($paymentMethod);
```

يجب أن يكون معرّف الرمز الترويجي الممرَّر هو معرّف Stripe API المسند إلى الرمز الترويجي، وليس الرمز الترويجي الذي يراه العميل. وإذا احتجت إلى إيجاد معرّف رمز ترويجي انطلاقًا من الرمز الذي يراه العميل، فيمكنك استخدام التابع `findPromotionCode`:

```php
// Find a promotion code ID by its customer facing code...
$promotionCode = $user->findPromotionCode('SUMMERSALE');

// Find an active promotion code ID by its customer facing code...
$promotionCode = $user->findActivePromotionCode('SUMMERSALE');
```

في المثال أعلاه، الكائن `$promotionCode` المُرجَع هو نسخة من `Laravel\Cashier\PromotionCode`. يغلّف هذا الصنف كائن `Stripe\PromotionCode` الأصلي. ويمكنك جلب القسيمة المرتبطة بالرمز الترويجي باستدعاء التابع `coupon`:

```php
$coupon = $user->findPromotionCode('SUMMERSALE')->coupon();
```

تتيح لك نسخة القسيمة معرفة مقدار الخصم، وما إذا كانت القسيمة تمثّل خصمًا بمبلغ ثابت أو بنسبة مئوية:

```php
if ($coupon->isPercentage()) {
    return $coupon->percentOff().'%'; // 21.5%
} else {
    return $coupon->amountOff(); // $5.99
}
```

ويمكنك أيضًا جلب الخصومات المطبّقة حاليًا على عميل أو اشتراك:

```php
$discount = $billable->discount();

$discount = $subscription->discount();
```

تغلّف نسخ `Laravel\Cashier\Discount` المُرجَعة كائن `Stripe\Discount` الأصلي. ويمكنك جلب القسيمة المرتبطة بهذا الخصم باستدعاء التابع `coupon`:

```php
$coupon = $subscription->discount()->coupon();
```

وإذا أردت تطبيق قسيمة أو رمز ترويجي جديد على عميل أو اشتراك، فيمكنك فعل ذلك عبر التابعين `applyCoupon` أو `applyPromotionCode`:

```php
$billable->applyCoupon('coupon_id');
$billable->applyPromotionCode('promotion_code_id');

$subscription->applyCoupon('coupon_id');
$subscription->applyPromotionCode('promotion_code_id');
```

تذكّر أنه يجب استخدام معرّف Stripe API المسند إلى الرمز الترويجي، وليس الرمز الترويجي الذي يراه العميل. ولا يمكن تطبيق سوى قسيمة واحدة أو رمز ترويجي واحد على العميل أو الاشتراك في وقت معيّن.

لمزيد من المعلومات حول هذا الموضوع، يُرجى الرجوع إلى توثيق Stripe بشأن [القسائم](https://stripe.com/docs/billing/subscriptions/coupons) و[الرموز الترويجية](https://stripe.com/docs/billing/subscriptions/coupons/codes).

<a name="adding-subscriptions"></a>
#### إضافة اشتراكات

إذا أردت إضافة اشتراك إلى عميل لديه طريقة دفع افتراضية بالفعل، فيمكنك استدعاء التابع `add` على منشئ الاشتراك:

```php
use App\Models\User;

$user = User::find(1);

$user->newSubscription('default', 'price_monthly')->add();
```

<a name="creating-subscriptions-from-the-stripe-dashboard"></a>
#### إنشاء الاشتراكات من لوحة تحكم Stripe

يمكنك أيضًا إنشاء الاشتراكات من لوحة تحكم Stripe نفسها. وعند ذلك، سيزامن Cashier الاشتراكات المضافة حديثًا ويسند إليها النوع `default`. ولتخصيص نوع الاشتراك المسند إلى الاشتراكات المنشأة من لوحة التحكم، [عرّف معالجات أحداث webhook](#defining-webhook-event-handlers).

وبالإضافة إلى ذلك، لا يمكنك إنشاء إلا نوع واحد من الاشتراكات عبر لوحة تحكم Stripe. فإذا كان تطبيقك يقدّم عدة اشتراكات تستخدم أنواعًا مختلفة، فلا يمكن إضافة سوى نوع واحد منها عبر لوحة تحكم Stripe.

وأخيرًا، يجب أن تحرص دائمًا على إضافة اشتراك نشط واحد فقط لكل نوع من أنواع الاشتراك التي يقدّمها تطبيقك. فإذا كان لدى العميل اشتراكان من النوع `default`، فلن يستخدم Cashier سوى الاشتراك الأحدث إضافةً، مع أن كليهما سيُزامَن مع قاعدة بيانات تطبيقك.

<a name="checking-subscription-status"></a>
### التحقق من حالة الاشتراك

بعد أن يشترك العميل في تطبيقك، يمكنك بسهولة التحقق من حالة اشتراكه باستخدام توابع متعددة ملائمة. أولًا، يُرجع التابع `subscribed` القيمة `true` إذا كان للعميل اشتراك نشط، حتى لو كان الاشتراك حاليًا ضمن فترته التجريبية. ويقبل التابع `subscribed` نوع الاشتراك وسيطًا أول:

```php
if ($user->subscribed('default')) {
    // ...
}
```

والتابع `subscribed` مرشّح ممتاز أيضًا لاستخدامه في [برمجية وسيطة للمسارات](/docs/{{version}}/middleware)، مما يتيح لك تقييد الوصول إلى المسارات والمتحكّمات بحسب حالة اشتراك المستخدم:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsSubscribed
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && ! $request->user()->subscribed('default')) {
            // This user is not a paying customer...
            return redirect('/billing');
        }

        return $next($request);
    }
}
```

وإذا أردت معرفة ما إذا كان المستخدم لا يزال ضمن فترته التجريبية، فيمكنك استخدام التابع `onTrial`. ويفيد هذا التابع في تحديد ما إذا كان عليك عرض تحذير للمستخدم بأنه لا يزال في فترته التجريبية:

```php
if ($user->subscription('default')->onTrial()) {
    // ...
}
```

يمكن استخدام التابع `subscribedToProduct` لمعرفة ما إذا كان المستخدم مشتركًا في منتج معيّن، استنادًا إلى معرّف منتج Stripe. وفي Stripe، المنتجات هي مجموعات من الأسعار. وفي هذا المثال، سنتحقق مما إذا كان الاشتراك `default` للمستخدم مشتركًا فعليًا في منتج «premium» الخاص بالتطبيق. ويجب أن يطابق معرّف منتج Stripe الممرَّر أحد معرّفات منتجاتك في لوحة تحكم Stripe:

```php
if ($user->subscribedToProduct('prod_premium', 'default')) {
    // ...
}
```

وبتمرير مصفوفة إلى التابع `subscribedToProduct`، يمكنك معرفة ما إذا كان الاشتراك `default` للمستخدم مشتركًا فعليًا في منتج «basic» أو «premium» الخاص بالتطبيق:

```php
if ($user->subscribedToProduct(['prod_basic', 'prod_premium'], 'default')) {
    // ...
}
```

يمكن استخدام التابع `subscribedToPrice` لمعرفة ما إذا كان اشتراك العميل يطابق معرّف سعر معيّن:

```php
if ($user->subscribedToPrice('price_basic_monthly', 'default')) {
    // ...
}
```

ويمكن استخدام التابع `recurring` لمعرفة ما إذا كان المستخدم مشتركًا حاليًا وخرج من فترته التجريبية:

```php
if ($user->subscription('default')->recurring()) {
    // ...
}
```

> [!WARNING]
> إذا كان لدى المستخدم اشتراكان من النوع نفسه، فسيُرجع التابع `subscription` دائمًا أحدث اشتراك. فعلى سبيل المثال، قد يكون لدى المستخدم سجلا اشتراك من النوع `default`، أحدهما اشتراك قديم منتهي الصلاحية والآخر هو الاشتراك الحالي النشط. سيُرجَع دائمًا الاشتراك الأحدث، بينما تبقى الاشتراكات الأقدم في قاعدة البيانات للمراجعة التاريخية.

<a name="cancelled-subscription-status"></a>
#### حالة الاشتراك الملغى

لمعرفة ما إذا كان المستخدم مشتركًا نشطًا في السابق ثم ألغى اشتراكه، يمكنك استخدام التابع `canceled`:

```php
if ($user->subscription('default')->canceled()) {
    // ...
}
```

ويمكنك أيضًا معرفة ما إذا كان المستخدم قد ألغى اشتراكه لكنه لا يزال في «فترة السماح» حتى ينتهي الاشتراك تمامًا. فعلى سبيل المثال، إذا ألغى مستخدم اشتراكًا في 5 مارس كان مقررًا أصلًا أن ينتهي في 10 مارس، فإن المستخدم يكون في «فترة السماح» حتى 10 مارس. لاحظ أن التابع `subscribed` يظل يُرجع `true` خلال هذه الفترة:

```php
if ($user->subscription('default')->onGracePeriod()) {
    // ...
}
```

ولمعرفة ما إذا كان المستخدم قد ألغى اشتراكه ولم يعد ضمن «فترة السماح»، يمكنك استخدام التابع `ended`:

```php
if ($user->subscription('default')->ended()) {
    // ...
}
```

<a name="incomplete-and-past-due-status"></a>
#### حالتا عدم الاكتمال وتأخر السداد

إذا تطلّب الاشتراك إجراء دفع ثانويًا بعد إنشائه، فسيُعلَّم الاشتراك بالحالة `incomplete`. وتُخزَّن حالات الاشتراك في العمود `stripe_status` في جدول قاعدة البيانات `subscriptions` الخاص بـCashier.

وبالمثل، إذا تطلّب الأمر إجراء دفع ثانويًا عند تبديل الأسعار، فسيُعلَّم الاشتراك بالحالة `past_due`. وعندما يكون اشتراكك في إحدى هاتين الحالتين، فلن يكون نشطًا حتى يؤكد العميل دفعته. ويمكن معرفة ما إذا كان للاشتراك دفعة غير مكتملة باستخدام التابع `hasIncompletePayment` على النموذج القابل للفوترة أو على نسخة الاشتراك:

```php
if ($user->hasIncompletePayment('default')) {
    // ...
}

if ($user->subscription('default')->hasIncompletePayment()) {
    // ...
}
```

عندما يكون للاشتراك دفعة غير مكتملة، يجب أن توجّه المستخدم إلى صفحة تأكيد الدفع في Cashier، مع تمرير المعرّف `latestPayment`. ويمكنك استخدام التابع `latestPayment` المتاح على نسخة الاشتراك لجلب هذا المعرّف:

```html
<a href="{{ route('cashier.payment', $subscription->latestPayment()->id) }}">
    Please confirm your payment.
</a>
```

وإذا أردت أن يظل الاشتراك يُعتبر نشطًا عندما يكون في الحالة `past_due` أو `incomplete`، فيمكنك استخدام التابعين `keepPastDueSubscriptionsActive` و`keepIncompleteSubscriptionsActive` اللذين يوفّرهما Cashier. وعادةً يجب استدعاء هذين التابعين داخل التابع `register` في `App\Providers\AppServiceProvider`:

```php
use Laravel\Cashier\Cashier;

/**
 * Register any application services.
 */
public function register(): void
{
    Cashier::keepPastDueSubscriptionsActive();
    Cashier::keepIncompleteSubscriptionsActive();
}
```

> [!WARNING]
> عندما يكون الاشتراك في الحالة `incomplete`، لا يمكن تغييره حتى تُؤكَّد الدفعة. لذلك سيرمي التابعان `swap` و`updateQuantity` استثناءً عندما يكون الاشتراك في الحالة `incomplete`.

<a name="subscription-scopes"></a>
#### نطاقات الاشتراك

معظم حالات الاشتراك متاحة أيضًا في صورة نطاقات استعلام (query scopes)، لتتمكن بسهولة من الاستعلام في قاعدة بياناتك عن الاشتراكات التي في حالة معيّنة:

```php
// Get all active subscriptions...
$subscriptions = Subscription::query()->active()->get();

// Get all of the canceled subscriptions for a user...
$subscriptions = $user->subscriptions()->canceled()->get();
```

وفيما يلي قائمة كاملة بالنطاقات المتاحة:

```php
Subscription::query()->active();
Subscription::query()->canceled();
Subscription::query()->ended();
Subscription::query()->incomplete();
Subscription::query()->notCanceled();
Subscription::query()->notOnGracePeriod();
Subscription::query()->notOnTrial();
Subscription::query()->onGracePeriod();
Subscription::query()->onTrial();
Subscription::query()->pastDue();
Subscription::query()->recurring();
```

<a name="changing-prices"></a>
### تغيير الأسعار

بعد أن يشترك العميل في تطبيقك، قد يرغب أحيانًا في التحول إلى سعر اشتراك جديد. لتبديل العميل إلى سعر جديد، مرّر معرّف سعر Stripe إلى التابع `swap`. وعند تبديل الأسعار، يُفترض أن المستخدم يرغب في إعادة تفعيل اشتراكه إذا كان قد ألغاه سابقًا. ويجب أن يطابق معرّف السعر الممرَّر معرّف سعر في Stripe متاحًا في لوحة تحكم Stripe:

```php
use App\Models\User;

$user = App\Models\User::find(1);

$user->subscription('default')->swap('price_yearly');
```

إذا كان العميل في فترة تجريبية، فستبقى الفترة التجريبية كما هي. وبالإضافة إلى ذلك، إذا كانت هناك «كمية» للاشتراك، فستبقى هذه الكمية كما هي أيضًا.

وإذا أردت تبديل الأسعار وإلغاء أي فترة تجريبية يمر بها العميل حاليًا، فيمكنك استدعاء التابع `skipTrial`:

```php
$user->subscription('default')
    ->skipTrial()
    ->swap('price_yearly');
```

وإذا أردت تبديل الأسعار وإصدار فاتورة للعميل فورًا بدلًا من انتظار دورة الفوترة التالية، فيمكنك استخدام التابع `swapAndInvoice`:

```php
$user = User::find(1);

$user->subscription('default')->swapAndInvoice('price_yearly');
```

<a name="prorations"></a>
#### التوزيع النسبي للرسوم (Prorations)

افتراضيًا، توزّع Stripe الرسوم توزيعًا نسبيًا عند التبديل بين الأسعار. ويمكن استخدام التابع `noProrate` لتحديث سعر الاشتراك دون توزيع الرسوم نسبيًا:

```php
$user->subscription('default')->noProrate()->swap('price_yearly');
```

لمزيد من المعلومات حول التوزيع النسبي في الاشتراكات، راجع [توثيق Stripe](https://stripe.com/docs/billing/subscriptions/prorations).

> [!WARNING]
> تنفيذ التابع `noProrate` قبل التابع `swapAndInvoice` لن يكون له أي تأثير على التوزيع النسبي. وستُصدَر الفاتورة دائمًا.

<a name="subscription-quantity"></a>
### كمية الاشتراك

أحيانًا تتأثر الاشتراكات بـ«الكمية». فعلى سبيل المثال، قد يفرض تطبيق لإدارة المشاريع 10 دولارات شهريًا عن كل مشروع. يمكنك استخدام التابعين `incrementQuantity` و`decrementQuantity` لزيادة كمية اشتراكك أو إنقاصها بسهولة:

```php
use App\Models\User;

$user = User::find(1);

$user->subscription('default')->incrementQuantity();

// Add five to the subscription's current quantity...
$user->subscription('default')->incrementQuantity(5);

$user->subscription('default')->decrementQuantity();

// Subtract five from the subscription's current quantity...
$user->subscription('default')->decrementQuantity(5);
```

أو يمكنك تحديد كمية معينة باستخدام التابع `updateQuantity`:

```php
$user->subscription('default')->updateQuantity(10);
```

ويمكن استخدام التابع `noProrate` لتحديث كمية الاشتراك دون توزيع الرسوم نسبيًا:

```php
$user->subscription('default')->noProrate()->updateQuantity(10);
```

لمزيد من المعلومات حول كميات الاشتراك، راجع [توثيق Stripe](https://stripe.com/docs/subscriptions/quantities).

<a name="quantities-for-subscription-with-multiple-products"></a>
#### كميات الاشتراكات متعددة المنتجات

إذا كان اشتراكك [اشتراكًا متعدد المنتجات](#subscriptions-with-multiple-products)، فيجب أن تمرّر معرّف السعر الذي تريد زيادة كميته أو إنقاصها وسيطًا ثانيًا إلى توابع الزيادة / الإنقاص:

```php
$user->subscription('default')->incrementQuantity(1, 'price_chat');
```

<a name="subscriptions-with-multiple-products"></a>
### الاشتراكات متعددة المنتجات

تتيح لك [الاشتراكات متعددة المنتجات](https://stripe.com/docs/billing/subscriptions/multiple-products) إسناد عدة منتجات فوترة إلى اشتراك واحد. فعلى سبيل المثال، تخيّل أنك تبني تطبيق «مكتب مساعدة» لخدمة العملاء، سعر اشتراكه الأساسي 10 دولارات شهريًا، لكنه يقدّم منتج دردشة مباشرة إضافيًا مقابل 15 دولارًا أخرى شهريًا. تُخزَّن معلومات الاشتراكات متعددة المنتجات في جدول قاعدة البيانات `subscription_items` الخاص بـCashier.

يمكنك تحديد عدة منتجات لاشتراك معيّن بتمرير مصفوفة من الأسعار وسيطًا ثانيًا إلى التابع `newSubscription`:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $request->user()->newSubscription('default', [
        'price_monthly',
        'price_chat',
    ])->create($request->paymentMethodId);

    // ...
});
```

في المثال أعلاه، سيكون لدى العميل سعران مرتبطان باشتراكه `default`. وسيُحاسَب على كلا السعرين وفق فترة الفوترة الخاصة بكل منهما. وعند الحاجة، يمكنك استخدام التابع `quantity` لتحديد كمية معينة لكل سعر:

```php
$user = User::find(1);

$user->newSubscription('default', ['price_monthly', 'price_chat'])
    ->quantity(5, 'price_chat')
    ->create($paymentMethod);
```

وإذا أردت إضافة سعر آخر إلى اشتراك موجود، فيمكنك استدعاء التابع `addPrice` الخاص بالاشتراك:

```php
$user = User::find(1);

$user->subscription('default')->addPrice('price_chat');
```

سيضيف المثال أعلاه السعر الجديد، وسيُحاسَب العميل عليه في دورة الفوترة التالية. وإذا أردت محاسبة العميل فورًا، فيمكنك استخدام التابع `addPriceAndInvoice`:

```php
$user->subscription('default')->addPriceAndInvoice('price_chat');
```

وإذا أردت إضافة سعر بكمية معينة، فيمكنك تمرير الكمية وسيطًا ثانيًا إلى التابعين `addPrice` أو `addPriceAndInvoice`:

```php
$user = User::find(1);

$user->subscription('default')->addPrice('price_chat', 5);
```

ويمكنك إزالة أسعار من الاشتراكات باستخدام التابع `removePrice`:

```php
$user->subscription('default')->removePrice('price_chat');
```

> [!WARNING]
> لا يمكنك إزالة آخر سعر في الاشتراك. بل يجب عليك ببساطة إلغاء الاشتراك.

<a name="swapping-prices"></a>
#### تبديل الأسعار

يمكنك أيضًا تغيير الأسعار المرتبطة باشتراك متعدد المنتجات. فعلى سبيل المثال، تخيّل أن لدى عميل اشتراكًا `price_basic` مع منتج إضافي `price_chat`، وتريد ترقية العميل من السعر `price_basic` إلى السعر `price_pro`:

```php
use App\Models\User;

$user = User::find(1);

$user->subscription('default')->swap(['price_pro', 'price_chat']);
```

عند تنفيذ المثال أعلاه، يُحذف عنصر الاشتراك المرتبط بالسعر `price_basic` ويُحتفظ بالعنصر المرتبط بالسعر `price_chat`. وبالإضافة إلى ذلك، يُنشأ عنصر اشتراك جديد للسعر `price_pro`.

ويمكنك أيضًا تحديد خيارات عنصر الاشتراك بتمرير مصفوفة من أزواج المفتاح / القيمة إلى التابع `swap`. فعلى سبيل المثال، قد تحتاج إلى تحديد كميات أسعار الاشتراك:

```php
$user = User::find(1);

$user->subscription('default')->swap([
    'price_pro' => ['quantity' => 5],
    'price_chat'
]);
```

وإذا أردت تبديل سعر واحد في الاشتراك، فيمكنك فعل ذلك باستخدام التابع `swap` على عنصر الاشتراك نفسه. وهذا الأسلوب مفيد بشكل خاص إذا أردت الحفاظ على جميع البيانات الوصفية الموجودة على الأسعار الأخرى في الاشتراك:

```php
$user = User::find(1);

$user->subscription('default')
    ->findItemOrFail('price_basic')
    ->swap('price_pro');
```

<a name="proration"></a>
#### التوزيع النسبي

افتراضيًا، ستوزّع Stripe الرسوم توزيعًا نسبيًا عند إضافة أسعار إلى اشتراك متعدد المنتجات أو إزالتها منه. وإذا أردت إجراء تعديل على السعر دون توزيع نسبي، فيجب أن تضيف التابع `noProrate` إلى تسلسل استدعاءات عملية السعر:

```php
$user->subscription('default')->noProrate()->removePrice('price_chat');
```

<a name="swapping-quantities"></a>
#### الكميات

إذا أردت تحديث الكميات لأسعار الاشتراك كلًا على حدة، فيمكنك فعل ذلك باستخدام [توابع الكمية الموجودة](#subscription-quantity) بتمرير معرّف السعر وسيطًا إضافيًا إلى التابع:

```php
$user = User::find(1);

$user->subscription('default')->incrementQuantity(5, 'price_chat');

$user->subscription('default')->decrementQuantity(3, 'price_chat');

$user->subscription('default')->updateQuantity(10, 'price_chat');
```

> [!WARNING]
> عندما يكون للاشتراك عدة أسعار، ستكون السمتان `stripe_price` و`quantity` في النموذج `Subscription` بقيمة `null`. وللوصول إلى سمات كل سعر على حدة، يجب أن تستخدم العلاقة `items` المتاحة في النموذج `Subscription`.

<a name="subscription-items"></a>
#### عناصر الاشتراك

عندما يكون للاشتراك عدة أسعار، سيكون له عدة «عناصر» اشتراك مخزّنة في جدول `subscription_items` في قاعدة بياناتك. ويمكنك الوصول إليها عبر العلاقة `items` في الاشتراك:

```php
use App\Models\User;

$user = User::find(1);

$subscriptionItem = $user->subscription('default')->items->first();

// Retrieve the Stripe price and quantity for a specific item...
$stripePrice = $subscriptionItem->stripe_price;
$quantity = $subscriptionItem->quantity;
```

ويمكنك أيضًا جلب سعر محدد باستخدام التابع `findItemOrFail`:

```php
$user = User::find(1);

$subscriptionItem = $user->subscription('default')->findItemOrFail('price_chat');
```

<a name="multiple-subscriptions"></a>
### الاشتراكات المتعددة

تتيح Stripe لعملائك أن يكون لديهم عدة اشتراكات في الوقت نفسه. فعلى سبيل المثال، قد تدير ناديًا رياضيًا يقدّم اشتراك سباحة واشتراك رفع أثقال، ولكل اشتراك سعر مختلف. وبالطبع، ينبغي أن يتمكن العملاء من الاشتراك في إحدى الخطتين أو في كلتيهما.

عندما ينشئ تطبيقك اشتراكات، يمكنك تمرير نوع الاشتراك إلى التابع `newSubscription`. ويمكن أن يكون النوع أي سلسلة نصية تمثّل نوع الاشتراك الذي يبدؤه المستخدم:

```php
use Illuminate\Http\Request;

Route::post('/swimming/subscribe', function (Request $request) {
    $request->user()->newSubscription('swimming')
        ->price('price_swimming_monthly')
        ->create($request->paymentMethodId);

    // ...
});
```

في هذا المثال، بدأنا اشتراك سباحة شهريًا للعميل. لكنه قد يرغب في التبديل إلى اشتراك سنوي في وقت لاحق. وعند تعديل اشتراك العميل، يمكننا ببساطة تبديل السعر في الاشتراك `swimming`:

```php
$user->subscription('swimming')->swap('price_swimming_yearly');
```

وبالطبع، يمكنك أيضًا إلغاء الاشتراك بالكامل:

```php
$user->subscription('swimming')->cancel();
```

<a name="usage-based-billing"></a>
### الفوترة بحسب الاستخدام

تتيح لك [الفوترة بحسب الاستخدام](https://stripe.com/docs/billing/subscriptions/metered-billing) محاسبة العملاء بناءً على استخدامهم للمنتج خلال دورة الفوترة. فعلى سبيل المثال، يمكنك محاسبة العملاء بحسب عدد الرسائل النصية أو رسائل البريد الإلكتروني التي يرسلونها شهريًا.

للبدء في استخدام الفوترة بحسب الاستخدام، ستحتاج أولًا إلى إنشاء منتج جديد في لوحة تحكم Stripe بـ[نموذج فوترة بحسب الاستخدام](https://docs.stripe.com/billing/subscriptions/usage-based/implementation-guide) و[عدّاد (meter)](https://docs.stripe.com/billing/subscriptions/usage-based/recording-usage#configure-meter). وبعد إنشاء العدّاد، احفظ اسم الحدث المرتبط به ومعرّف العدّاد، فستحتاج إليهما للإبلاغ عن الاستخدام وجلبه. ثم استخدم التابع `meteredPrice` لإضافة معرّف السعر المحسوب حسب الاستهلاك (metered) إلى اشتراك العميل:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $request->user()->newSubscription('default')
        ->meteredPrice('price_metered')
        ->create($request->paymentMethodId);

    // ...
});
```

ويمكنك أيضًا بدء اشتراك محسوب حسب الاستهلاك عبر [Stripe Checkout](#checkout):

```php
$checkout = Auth::user()
    ->newSubscription('default', [])
    ->meteredPrice('price_metered')
    ->checkout();

return view('your-checkout-view', [
    'checkout' => $checkout,
]);
```

<a name="reporting-usage"></a>
#### الإبلاغ عن الاستخدام

أثناء استخدام عميلك لتطبيقك، ستبلغ Stripe باستخدامه لكي يُحاسَب بدقة. وللإبلاغ عن استخدام حدث محسوب حسب الاستهلاك، يمكنك استخدام التابع `reportMeterEvent` على نموذجك `Billable`:

```php
$user = User::find(1);

$user->reportMeterEvent('emails-sent');
```

افتراضيًا، تُضاف «كمية استخدام» قدرها 1 إلى فترة الفوترة. أو يمكنك تمرير مقدار محدد من «الاستخدام» ليُضاف إلى استخدام العميل في فترة الفوترة:

```php
$user = User::find(1);

$user->reportMeterEvent('emails-sent', quantity: 15);
```

ولجلب ملخص أحداث العميل لعدّاد معيّن، يمكنك استخدام التابع `meterEventSummaries` في نسخة `Billable`:

```php
$user = User::find(1);

$meterUsage = $user->meterEventSummaries($meterId);

$meterUsage->first()->aggregated_value; // 10
```

يُرجى الرجوع إلى [توثيق كائن Meter Event Summary](https://docs.stripe.com/api/billing/meter-event_summary/object) في Stripe لمزيد من المعلومات حول ملخصات أحداث العدّادات.

و[لسرد جميع العدّادات](https://docs.stripe.com/api/billing/meter/list)، يمكنك استخدام التابع `meters` في نسخة `Billable`:

```php
$user = User::find(1);

$user->meters();
```

<a name="subscription-taxes"></a>
### ضرائب الاشتراك

> [!NOTE]
> بدلًا من حساب معدلات الضرائب يدويًا، يمكنك [حساب الضرائب تلقائيًا باستخدام Stripe Tax](#tax-configuration)

لتحديد معدلات الضرائب التي يدفعها المستخدم على اشتراك، يجب أن تنفّذ (implement) التابع `taxRates` في نموذجك القابل للفوترة وتُرجع مصفوفة تحتوي على معرّفات معدلات الضرائب في Stripe. ويمكنك تعريف معدلات الضرائب هذه في [لوحة تحكم Stripe](https://dashboard.stripe.com/test/tax-rates):

```php
/**
 * The tax rates that should apply to the customer's subscriptions.
 *
 * @return array<int, string>
 */
public function taxRates(): array
{
    return ['txr_id'];
}
```

يتيح لك التابع `taxRates` تطبيق معدل ضريبي لكل عميل على حدة، وقد يفيد ذلك إذا كان مستخدموك موزّعين على عدة دول ومعدلات ضرائب.

وإذا كنت تقدّم اشتراكات متعددة المنتجات، فيمكنك تعريف معدلات ضرائب مختلفة لكل سعر بتنفيذ التابع `priceTaxRates` في نموذجك القابل للفوترة:

```php
/**
 * The tax rates that should apply to the customer's subscriptions.
 *
 * @return array<string, array<int, string>>
 */
public function priceTaxRates(): array
{
    return [
        'price_monthly' => ['txr_id'],
    ];
}
```

> [!WARNING]
> يُطبَّق التابع `taxRates` على رسوم الاشتراك فقط. وإذا استخدمت Cashier لتنفيذ عمليات دفع «لمرة واحدة»، فستحتاج إلى تحديد معدل الضريبة يدويًا في ذلك الوقت.

<a name="syncing-tax-rates"></a>
#### مزامنة معدلات الضرائب

عند تغيير معرّفات معدلات الضرائب المكتوبة مباشرةً في الشيفرة والتي يُرجعها التابع `taxRates`، ستبقى إعدادات الضرائب في أي اشتراكات موجودة للمستخدم كما هي. وإذا أردت تحديث قيمة الضريبة في الاشتراكات الموجودة بقيم `taxRates` الجديدة، فيجب أن تستدعي التابع `syncTaxRates` على نسخة اشتراك المستخدم:

```php
$user->subscription('default')->syncTaxRates();
```

سيزامن هذا أيضًا معدلات ضرائب العناصر في الاشتراك متعدد المنتجات. وإذا كان تطبيقك يقدّم اشتراكات متعددة المنتجات، فيجب أن تتأكد من أن نموذجك القابل للفوترة ينفّذ التابع `priceTaxRates` [المذكور أعلاه](#subscription-taxes).

<a name="tax-exemption"></a>
#### الإعفاء الضريبي

يوفّر Cashier أيضًا التوابع `isNotTaxExempt` و`isTaxExempt` و`reverseChargeApplies` لمعرفة ما إذا كان العميل معفى من الضرائب. تستدعي هذه التوابع Stripe API لتحديد حالة الإعفاء الضريبي للعميل:

```php
use App\Models\User;

$user = User::find(1);

$user->isTaxExempt();
$user->isNotTaxExempt();
$user->reverseChargeApplies();
```

> [!WARNING]
> هذه التوابع متاحة أيضًا على أي كائن `Laravel\Cashier\Invoice`. لكن عند استدعائها على كائن `Invoice`، ستحدد التوابع حالة الإعفاء وقت إنشاء الفاتورة.

<a name="subscription-anchor-date"></a>
### تاريخ بداية دورة فوترة الاشتراك

افتراضيًا، تكون بداية دورة الفوترة (billing cycle anchor) هي تاريخ إنشاء الاشتراك، أو تاريخ انتهاء الفترة التجريبية إن وُجدت. وإذا أردت تعديل تاريخ بداية دورة الفوترة، فيمكنك استخدام التابع `anchorBillingCycleOn`:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $anchor = Carbon::parse('first day of next month');

    $request->user()->newSubscription('default', 'price_monthly')
        ->anchorBillingCycleOn($anchor->startOfDay())
        ->create($request->paymentMethodId);

    // ...
});
```

لمزيد من المعلومات حول إدارة دورات فوترة الاشتراك، راجع [توثيق دورة الفوترة في Stripe](https://stripe.com/docs/billing/subscriptions/billing-cycle)

<a name="cancelling-subscriptions"></a>
### إلغاء الاشتراكات

لإلغاء اشتراك، استدعِ التابع `cancel` على اشتراك المستخدم:

```php
$user->subscription('default')->cancel();
```

عند إلغاء اشتراك، سيضبط Cashier تلقائيًا العمود `ends_at` في جدول `subscriptions` بقاعدة بياناتك. ويُستخدم هذا العمود لمعرفة متى يجب أن يبدأ التابع `subscribed` بإرجاع `false`.

فعلى سبيل المثال، إذا ألغى عميل اشتراكًا في 1 مارس، لكن الاشتراك لم يكن مقررًا أن ينتهي حتى 5 مارس، فسيستمر التابع `subscribed` في إرجاع `true` حتى 5 مارس. ويحدث هذا لأن المستخدم يُسمح له عادةً بمواصلة استخدام التطبيق حتى نهاية دورة فوترته.

ويمكنك معرفة ما إذا كان المستخدم قد ألغى اشتراكه لكنه لا يزال في «فترة السماح» باستخدام التابع `onGracePeriod`:

```php
if ($user->subscription('default')->onGracePeriod()) {
    // ...
}
```

وإذا أردت إلغاء اشتراك فورًا، فاستدعِ التابع `cancelNow` على اشتراك المستخدم:

```php
$user->subscription('default')->cancelNow();
```

وإذا أردت إلغاء اشتراك فورًا وإصدار فاتورة بأي استخدام متبقٍّ محسوب حسب الاستهلاك لم تصدر به فاتورة، أو بأي عناصر فاتورة جديدة / معلّقة ناتجة عن التوزيع النسبي، فاستدعِ التابع `cancelNowAndInvoice` على اشتراك المستخدم:

```php
$user->subscription('default')->cancelNowAndInvoice();
```

ويمكنك أيضًا اختيار إلغاء الاشتراك في لحظة زمنية محددة:

```php
$user->subscription('default')->cancelAt(
    now()->plus(days: 10)
);
```

وأخيرًا، يجب أن تلغي اشتراكات المستخدمين دائمًا قبل حذف نموذج المستخدم المرتبط بها:

```php
$user->subscription('default')->cancelNow();

$user->delete();
```

<a name="resuming-subscriptions"></a>
### استئناف الاشتراكات

إذا ألغى عميل اشتراكه وأردت استئنافه، فيمكنك استدعاء التابع `resume` على الاشتراك. ويجب أن يكون العميل لا يزال ضمن «فترة السماح» ليتمكن من استئناف الاشتراك:

```php
$user->subscription('default')->resume();
```

وإذا ألغى العميل اشتراكًا ثم استأنفه قبل أن ينتهي الاشتراك تمامًا، فلن يُحاسَب العميل فورًا. بل سيُعاد تفعيل اشتراكه وسيُحاسَب وفق دورة الفوترة الأصلية.

<a name="subscription-trials"></a>
## الفترات التجريبية للاشتراكات

<a name="with-payment-method-up-front"></a>
### مع طلب طريقة الدفع مسبقًا

إذا أردت تقديم فترات تجريبية لعملائك مع الاستمرار في جمع معلومات طريقة الدفع مسبقًا، فيجب أن تستخدم التابع `trialDays` عند إنشاء اشتراكاتك:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $request->user()->newSubscription('default', 'price_monthly')
        ->trialDays(10)
        ->create($request->paymentMethodId);

    // ...
});
```

يضبط هذا التابع تاريخ انتهاء الفترة التجريبية في سجل الاشتراك داخل قاعدة البيانات، ويوجّه Stripe إلى عدم بدء محاسبة العميل إلا بعد هذا التاريخ. وعند استخدام التابع `trialDays`، سيستبدل Cashier أي فترة تجريبية افتراضية مضبوطة للسعر في Stripe.

> [!WARNING]
> إذا لم يُلغَ اشتراك العميل قبل تاريخ انتهاء الفترة التجريبية، فسيُحاسَب بمجرد انتهائها، لذلك احرص على إخطار مستخدميك بتاريخ انتهاء فترتهم التجريبية.

يتيح لك التابع `trialUntil` تمرير نسخة `DateTime` تحدد وقت انتهاء الفترة التجريبية:

```php
use Illuminate\Support\Carbon;

$user->newSubscription('default', 'price_monthly')
    ->trialUntil(Carbon::now()->plus(days: 10))
    ->create($paymentMethod);
```

يمكنك معرفة ما إذا كان المستخدم ضمن فترته التجريبية باستخدام التابع `onTrial` في نسخة المستخدم أو التابع `onTrial` في نسخة الاشتراك. المثالان أدناه متكافئان:

```php
if ($user->onTrial('default')) {
    // ...
}

if ($user->subscription('default')->onTrial()) {
    // ...
}
```

ويمكنك استخدام التابع `endTrial` لإنهاء الفترة التجريبية للاشتراك فورًا:

```php
$user->subscription('default')->endTrial();
```

ولمعرفة ما إذا كانت فترة تجريبية موجودة قد انتهت، يمكنك استخدام التابع `hasExpiredTrial`:

```php
if ($user->hasExpiredTrial('default')) {
    // ...
}

if ($user->subscription('default')->hasExpiredTrial()) {
    // ...
}
```

<a name="defining-trial-days-in-stripe-cashier"></a>
#### تحديد أيام الفترة التجريبية في Stripe / Cashier

يمكنك اختيار تحديد عدد أيام الفترة التجريبية لأسعارك في لوحة تحكم Stripe، أو تمريرها دائمًا صراحةً باستخدام Cashier. وإذا اخترت تحديد أيام الفترة التجريبية لسعرك في Stripe، فاعلم أن الاشتراكات الجديدة، بما فيها الاشتراكات الجديدة لعميل كان له اشتراك سابقًا، ستحصل دائمًا على فترة تجريبية ما لم تستدعِ التابع `skipTrial()` صراحةً.

<a name="without-payment-method-up-front"></a>
### دون طلب طريقة الدفع مسبقًا

إذا أردت تقديم فترات تجريبية دون جمع معلومات طريقة دفع المستخدم مسبقًا، فيمكنك ضبط العمود `trial_ends_at` في سجل المستخدم على تاريخ انتهاء الفترة التجريبية الذي تريده. ويتم ذلك عادةً أثناء تسجيل المستخدم:

```php
use App\Models\User;

$user = User::create([
    // ...
    'trial_ends_at' => now()->plus(days: 10),
]);
```

> [!WARNING]
> احرص على إضافة [تحويل نوع التاريخ (date cast)](/docs/{{version}}/eloquent-mutators#date-casting) للسمة `trial_ends_at` داخل تعريف صنف نموذجك القابل للفوترة.

يسمي Cashier هذا النوع من الفترات التجريبية «فترة تجريبية عامة» (generic trial)، لأنها غير مرتبطة بأي اشتراك موجود. وسيُرجع التابع `onTrial` على نسخة النموذج القابل للفوترة القيمة `true` إذا لم يتجاوز التاريخ الحالي قيمة `trial_ends_at`:

```php
if ($user->onTrial()) {
    // User is within their trial period...
}
```

عندما تكون مستعدًا لإنشاء اشتراك فعلي للمستخدم، يمكنك استخدام التابع `newSubscription` كالمعتاد:

```php
$user = User::find(1);

$user->newSubscription('default', 'price_monthly')->create($paymentMethod);
```

لجلب تاريخ انتهاء الفترة التجريبية للمستخدم، يمكنك استخدام التابع `trialEndsAt`. يُرجع هذا التابع نسخة تاريخ Carbon إذا كان المستخدم في فترة تجريبية، أو `null` إذا لم يكن كذلك. ويمكنك أيضًا تمرير معامل اختياري لنوع الاشتراك إذا أردت جلب تاريخ انتهاء الفترة التجريبية لاشتراك محدد غير الاشتراك الافتراضي:

```php
if ($user->onTrial()) {
    $trialEndsAt = $user->trialEndsAt('main');
}
```

ويمكنك أيضًا استخدام التابع `onGenericTrial` إذا أردت أن تعرف تحديدًا أن المستخدم ضمن فترته التجريبية «العامة» ولم ينشئ اشتراكًا فعليًا بعد:

```php
if ($user->onGenericTrial()) {
    // User is within their "generic" trial period...
}
```

<a name="extending-trials"></a>
### تمديد الفترات التجريبية

يتيح لك التابع `extendTrial` تمديد الفترة التجريبية للاشتراك بعد إنشائه. وإذا كانت الفترة التجريبية قد انتهت بالفعل وكان العميل يُحاسَب على الاشتراك، فلا يزال بإمكانك منحه فترة تجريبية ممدّدة. وسيُخصم الوقت الذي قضاه ضمن الفترة التجريبية من فاتورة العميل التالية:

```php
use App\Models\User;

$subscription = User::find(1)->subscription('default');

// End the trial 7 days from now...
$subscription->extendTrial(
    now()->plus(days: 7)
);

// Add an additional 5 days to the trial...
$subscription->extendTrial(
    $subscription->trial_ends_at->plus(days: 5)
);
```

<a name="handling-stripe-webhooks"></a>
## معالجة webhooks الخاصة بـStripe

> [!NOTE]
> يمكنك استخدام [Stripe CLI](https://stripe.com/docs/stripe-cli) للمساعدة في اختبار webhooks أثناء التطوير المحلي.

يمكن لـStripe إشعار تطبيقك بمجموعة متنوعة من الأحداث عبر webhooks. افتراضيًا، يسجّل مزوّد الخدمة (service provider) الخاص بـCashier تلقائيًا مسارًا يشير إلى متحكّم webhook في Cashier. وسيعالج هذا المتحكّم جميع طلبات webhook الواردة.

افتراضيًا، سيعالج متحكّم webhook في Cashier تلقائيًا إلغاء الاشتراكات التي تتجاوز محاولات الدفع الفاشلة فيها الحد المسموح (كما تحدده إعدادات Stripe)، وتحديثات العملاء، وحذف العملاء، وتحديثات الاشتراكات، وتغييرات طرق الدفع. لكن، كما سنرى بعد قليل، يمكنك توسيع هذا المتحكّم لمعالجة أي حدث webhook من Stripe تريده.

لضمان قدرة تطبيقك على معالجة webhooks الخاصة بـStripe، احرص على ضبط رابط webhook في لوحة تحكم Stripe. افتراضيًا، يستجيب متحكّم webhook في Cashier لمسار الرابط `/stripe/webhook`. وفيما يلي القائمة الكاملة لجميع webhooks التي يجب أن تفعّلها في لوحة تحكم Stripe:

- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `customer.updated`
- `customer.deleted`
- `payment_method.automatically_updated`
- `invoice.payment_action_required`
- `invoice.payment_succeeded`

لتسهيل الأمر، يتضمن Cashier أمر Artisan `cashier:webhook`. ينشئ هذا الأمر webhook في Stripe يستمع إلى جميع الأحداث التي يتطلبها Cashier:

```shell
php artisan cashier:webhook
```

افتراضيًا، سيشير الـwebhook المُنشأ إلى الرابط المعرَّف في متغير البيئة `APP_URL` وإلى المسار `cashier.webhook` المضمَّن مع Cashier. ويمكنك تمرير الخيار `--url` عند استدعاء الأمر إذا أردت استخدام رابط مختلف:

```shell
php artisan cashier:webhook --url "https://example.com/stripe/webhook"
```

سيستخدم الـwebhook المُنشأ إصدار Stripe API نفسه الذي يستخدمه Cashier، والذي يتحدد بحسب النسخة المثبّتة لديك من `stripe/stripe-php`. وإذا أردت استخدام إصدار مختلف من Stripe، فيمكنك تمرير الخيار `--api-version`:

```shell
php artisan cashier:webhook --api-version="2019-12-03"
```

بعد الإنشاء، سيكون الـwebhook نشطًا فورًا. وإذا أردت إنشاء الـwebhook مع إبقائه معطّلًا حتى تصبح جاهزًا، فيمكنك تمرير الخيار `--disabled` عند استدعاء الأمر:

```shell
php artisan cashier:webhook --disabled
```

> [!WARNING]
> احرص على حماية طلبات webhook الواردة من Stripe بالبرمجية الوسيطة المضمَّنة في Cashier لـ[التحقق من توقيع webhook](#verifying-webhook-signatures).

<a name="webhooks-csrf-protection"></a>
#### webhooks وحماية CSRF

بما أن webhooks الخاصة بـStripe يجب أن تتجاوز [الحماية من CSRF](/docs/{{version}}/csrf) في Laravel، فيجب أن تتأكد من أن Laravel لا يحاول التحقق من رمز CSRF لطلبات webhook الواردة من Stripe. ولتحقيق ذلك، يجب أن تستثني `stripe/*` من الحماية من CSRF في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(except: [
        'stripe/*',
    ]);
})
```

<a name="defining-webhook-event-handlers"></a>
### تعريف معالجات أحداث webhook

يعالج Cashier تلقائيًا إلغاء الاشتراكات بسبب فشل الدفع وأحداث webhook الشائعة الأخرى من Stripe. لكن إذا كانت لديك أحداث webhook إضافية تريد معالجتها، فيمكنك فعل ذلك بالاستماع إلى الحدثين التاليين اللذين يطلقهما Cashier:

- `Laravel\Cashier\Events\WebhookReceived`
- `Laravel\Cashier\Events\WebhookHandled`

يحتوي كلا الحدثين على الحمولة (payload) الكاملة لـwebhook من Stripe. فعلى سبيل المثال، إذا أردت معالجة webhook `invoice.payment_succeeded`، فيمكنك تسجيل [مستمع (listener)](/docs/{{version}}/events#defining-listeners) يعالج الحدث:

```php
<?php

namespace App\Listeners;

use Laravel\Cashier\Events\WebhookReceived;

class StripeEventListener
{
    /**
     * Handle received Stripe webhooks.
     */
    public function handle(WebhookReceived $event): void
    {
        if ($event->payload['type'] === 'invoice.payment_succeeded') {
            // Handle the incoming event...
        }
    }
}
```

<a name="verifying-webhook-signatures"></a>
### التحقق من توقيعات webhook

لتأمين webhooks الخاصة بك، يمكنك استخدام [توقيعات webhook في Stripe](https://stripe.com/docs/webhooks/signatures). ولتسهيل الأمر، يتضمن Cashier تلقائيًا برمجية وسيطة تتحقق من صحة طلب webhook الوارد من Stripe.

لتفعيل التحقق من webhook، تأكد من ضبط متغير البيئة `STRIPE_WEBHOOK_SECRET` في ملف `.env` الخاص بتطبيقك. ويمكنك جلب `secret` الخاص بـwebhook من لوحة حساب Stripe.

<a name="single-charges"></a>
## عمليات الدفع الفردية

<a name="simple-charge"></a>
### عملية دفع بسيطة

إذا أردت تحصيل مبلغ من عميل لمرة واحدة باستخدام معرّف طريقة دفع، فيمكنك استخدام التابع `charge` على نسخة النموذج القابل للفوترة. وإذا كنت بحاجة إلى جمع بيانات الدفع من العميل قبل معالجة عملية الدفع لمرة واحدة، فراجع توثيق [Payment Element لعمليات الدفع الفردية](#payment-element-for-single-charges):

```php
use Illuminate\Http\Request;

Route::post('/purchase', function (Request $request) {
    $payment = $request->user()->charge(
        100, $request->paymentMethodId
    );

    // ...
});
```

يقبل التابع `charge` مصفوفة وسيطًا ثالثًا، مما يتيح لك تمرير أي خيارات تريدها إلى عملية إنشاء Payment Intent في Stripe. يمكنك الاطلاع على مزيد من المعلومات حول الخيارات المتاحة عند إنشاء Payment Intents في [توثيق Stripe](https://stripe.com/docs/api/payment_intents/create):

```php
$user->charge(100, $paymentMethod, [
    'custom_option' => $value,
]);
```

ويمكنك أيضًا استخدام التابع `charge` دون عميل أو مستخدم محدد. ولتحقيق ذلك، استدعِ التابع `charge` على نسخة جديدة من النموذج القابل للفوترة في تطبيقك:

```php
use App\Models\User;

$payment = (new User)->charge(100, $paymentMethod);
```

سيرمي التابع `charge` استثناءً إذا فشلت عملية الدفع. وإذا نجحت، فسيُرجع التابع نسخة من `Laravel\Cashier\Payment`:

```php
try {
    $payment = $user->charge(100, $paymentMethod);
} catch (Exception $e) {
    // ...
}
```

> [!WARNING]
> يقبل التابع `charge` مبلغ الدفع بأصغر وحدة في العملة التي يستخدمها تطبيقك. فعلى سبيل المثال، إذا كان العملاء يدفعون بالدولار الأمريكي، فيجب تحديد المبالغ بالسنتات.

<a name="charge-with-invoice"></a>
### الدفع مع فاتورة

أحيانًا قد تحتاج إلى إجراء عملية دفع لمرة واحدة وتقديم فاتورة بصيغة PDF لعميلك. يتيح لك التابع `invoicePrice` فعل ذلك تمامًا. فعلى سبيل المثال، لنُصدر فاتورة لعميل مقابل خمسة قمصان جديدة:

```php
$user->invoicePrice('price_tshirt', 5);
```

ستُحصَّل الفاتورة فورًا من طريقة الدفع الافتراضية للمستخدم. ويقبل التابع `invoicePrice` أيضًا مصفوفة وسيطًا ثالثًا، وتحتوي هذه المصفوفة على خيارات الفوترة لعنصر الفاتورة. أما الوسيط الرابع الذي يقبله التابع فهو أيضًا مصفوفة تحتوي على خيارات الفوترة للفاتورة نفسها:

```php
$user->invoicePrice('price_tshirt', 5, [
    'discounts' => [
        ['coupon' => 'SUMMER21SALE']
    ],
], [
    'default_tax_rates' => ['txr_id'],
]);
```

وعلى غرار `invoicePrice`، يمكنك استخدام التابع `tabPrice` لإجراء عملية دفع لمرة واحدة عن عدة عناصر (حتى 250 عنصرًا في الفاتورة الواحدة) بإضافتها إلى «حساب» العميل (tab) ثم إصدار فاتورة له. فعلى سبيل المثال، يمكننا إصدار فاتورة لعميل مقابل خمسة قمصان وكوبين:

```php
$user->tabPrice('price_tshirt', 5);
$user->tabPrice('price_mug', 2);
$user->invoice();
```

أو يمكنك استخدام التابع `invoiceFor` لإجراء عملية دفع «لمرة واحدة» من طريقة الدفع الافتراضية للعميل:

```php
$user->invoiceFor('One Time Fee', 500);
```

ومع أن التابع `invoiceFor` متاح للاستخدام، فيُنصح باستخدام التابعين `invoicePrice` و`tabPrice` مع أسعار معرّفة مسبقًا. وبذلك ستتاح لك تحليلات وبيانات أفضل في لوحة تحكم Stripe عن مبيعاتك على مستوى كل منتج.

> [!WARNING]
> ستنشئ التوابع `invoice` و`invoicePrice` و`invoiceFor` فاتورة في Stripe تعيد محاولة عمليات الدفع الفاشلة. وإذا كنت لا تريد أن تعيد الفواتير محاولة الدفع الفاشل، فستحتاج إلى إغلاقها باستخدام Stripe API بعد أول عملية دفع فاشلة.

<a name="creating-payment-intents"></a>
### إنشاء Payment Intents

يمكنك إنشاء Payment Intent جديد في Stripe باستدعاء التابع `pay` على نسخة النموذج القابل للفوترة. سينشئ استدعاء هذا التابع Payment Intent مغلَّفًا في نسخة `Laravel\Cashier\Payment`:

```php
use Illuminate\Http\Request;

Route::post('/pay', function (Request $request) {
    $payment = $request->user()->pay(
        $request->get('amount')
    );

    return $payment->client_secret;
});
```

بعد إنشاء Payment Intent، يمكنك إرجاع سر العميل (client secret) إلى واجهة تطبيقك الأمامية ليتمكن المستخدم من إكمال الدفع في متصفحه. ولقراءة المزيد عن بناء مسارات دفع كاملة باستخدام Payment Intents من Stripe، يُرجى الرجوع إلى [توثيق Stripe](https://stripe.com/docs/payments/accept-a-payment?platform=web).

عند استخدام التابع `pay`، ستكون طرق الدفع الافتراضية المفعّلة في لوحة تحكم Stripe متاحة للعميل. أو، إذا أردت السماح باستخدام بعض طرق الدفع المحددة فقط، فيمكنك استخدام التابع `payWith`:

```php
use Illuminate\Http\Request;

Route::post('/pay', function (Request $request) {
    $payment = $request->user()->payWith(
        $request->get('amount'), ['card', 'bancontact']
    );

    return $payment->client_secret;
});
```

> [!WARNING]
> يقبل التابعان `pay` و`payWith` مبلغ الدفع بأصغر وحدة في العملة التي يستخدمها تطبيقك. فعلى سبيل المثال، إذا كان العملاء يدفعون بالدولار الأمريكي، فيجب تحديد المبالغ بالسنتات.

<a name="refunding-charges"></a>
### ردّ المبالغ المدفوعة

إذا احتجت إلى ردّ مبلغ دفعة في Stripe، فيمكنك استخدام التابع `refund`. يقبل هذا التابع معرّف Payment Intent في Stripe وسيطًا أول:

```php
$payment = $user->charge(100, $paymentMethodId);

$user->refund($payment->id);
```

<a name="invoices"></a>
## الفواتير

<a name="retrieving-invoices"></a>
### جلب الفواتير

يمكنك بسهولة جلب مصفوفة من فواتير نموذج قابل للفوترة باستخدام التابع `invoices`. يُرجع التابع `invoices` مجموعة (collection) من نسخ `Laravel\Cashier\Invoice`:

```php
$invoices = $user->invoices();
```

وإذا أردت تضمين الفواتير المعلّقة في النتائج، فيمكنك استخدام التابع `invoicesIncludingPending`:

```php
$invoices = $user->invoicesIncludingPending();
```

ويمكنك استخدام التابع `findInvoice` لجلب فاتورة محددة بمعرّفها:

```php
$invoice = $user->findInvoice($invoiceId);
```

<a name="displaying-invoice-information"></a>
#### عرض معلومات الفاتورة

عند عرض قائمة فواتير العميل، يمكنك استخدام توابع الفاتورة لعرض المعلومات ذات الصلة بها. فعلى سبيل المثال، قد ترغب في سرد كل فاتورة في جدول، بحيث يتمكن المستخدم من تنزيل أي منها بسهولة:

```blade
<table>
    @foreach ($invoices as $invoice)
        <tr>
            <td>{{ $invoice->date()->toFormattedDateString() }}</td>
            <td>{{ $invoice->total() }}</td>
            <td><a href="/user/invoice/{{ $invoice->id }}">Download</a></td>
        </tr>
    @endforeach
</table>
```

<a name="upcoming-invoices"></a>
### الفواتير القادمة

لجلب الفاتورة القادمة لعميل، يمكنك استخدام التابع `upcomingInvoice`:

```php
$invoice = $user->upcomingInvoice();
```

وبالمثل، إذا كان للعميل عدة اشتراكات، فيمكنك أيضًا جلب الفاتورة القادمة لاشتراك محدد:

```php
$invoice = $user->subscription('default')->upcomingInvoice();
```

<a name="previewing-subscription-invoices"></a>
### معاينة فواتير الاشتراك

باستخدام التابع `previewInvoice`، يمكنك معاينة فاتورة قبل إجراء تغييرات على الأسعار. وهذا يتيح لك معرفة شكل فاتورة العميل عند إجراء تغيير معيّن في السعر:

```php
$invoice = $user->subscription('default')->previewInvoice('price_yearly');
```

ويمكنك تمرير مصفوفة من الأسعار إلى التابع `previewInvoice` لمعاينة فواتير تتضمن عدة أسعار جديدة:

```php
$invoice = $user->subscription('default')->previewInvoice(['price_yearly', 'price_metered']);
```

<a name="generating-invoice-pdfs"></a>
### إنشاء فواتير PDF

قبل إنشاء فواتير PDF، يجب أن تستخدم Composer لتثبيت مكتبة Dompdf، وهي مصيّر (renderer) الفواتير الافتراضي في Cashier:

```shell
composer require dompdf/dompdf
```

من داخل مسار أو متحكّم، يمكنك استخدام التابع `downloadInvoice` لإنشاء ملف PDF قابل للتنزيل لفاتورة معيّنة. سينشئ هذا التابع تلقائيًا استجابة HTTP المناسبة اللازمة لتنزيل الفاتورة:

```php
use Illuminate\Http\Request;

Route::get('/user/invoice/{invoice}', function (Request $request, string $invoiceId) {
    return $request->user()->downloadInvoice($invoiceId);
});
```

افتراضيًا، تُستمد جميع بيانات الفاتورة من بيانات العميل والفاتورة المخزّنة في Stripe. ويعتمد اسم الملف على قيمة الإعداد `app.name`. لكن يمكنك تخصيص بعض هذه البيانات بتمرير مصفوفة وسيطًا ثانيًا إلى التابع `downloadInvoice`. تتيح لك هذه المصفوفة تخصيص معلومات مثل بيانات شركتك ومنتجك:

```php
return $request->user()->downloadInvoice($invoiceId, [
    'vendor' => 'Your Company',
    'product' => 'Your Product',
    'street' => 'Main Str. 1',
    'location' => '2000 Antwerp, Belgium',
    'phone' => '+32 499 00 00 00',
    'email' => 'info@example.com',
    'url' => 'https://example.com',
    'vendorVat' => 'BE123456789',
]);
```

ويتيح التابع `downloadInvoice` أيضًا تحديد اسم ملف مخصص عبر وسيطه الثالث. وستُلحَق بهذا الاسم تلقائيًا اللاحقة `.pdf`:

```php
return $request->user()->downloadInvoice($invoiceId, [], 'my-invoice');
```

<a name="custom-invoice-render"></a>
#### مصيّر فواتير مخصص

يتيح Cashier أيضًا استخدام مصيّر فواتير مخصص. افتراضيًا، يستخدم Cashier التنفيذ `DompdfInvoiceRenderer` الذي يعتمد على مكتبة PHP [dompdf](https://github.com/dompdf/dompdf) لإنشاء فواتير Cashier. لكن يمكنك استخدام أي مصيّر تريده بتنفيذ الواجهة (interface) `Laravel\Cashier\Contracts\InvoiceRenderer`. فعلى سبيل المثال، قد ترغب في تصيير فاتورة PDF عبر استدعاء API لخدمة تصيير PDF تابعة لجهة خارجية:

```php
use Illuminate\Support\Facades\Http;
use Laravel\Cashier\Contracts\InvoiceRenderer;
use Laravel\Cashier\Invoice;

class ApiInvoiceRenderer implements InvoiceRenderer
{
    /**
     * Render the given invoice and return the raw PDF bytes.
     */
    public function render(Invoice $invoice, array $data = [], array $options = []): string
    {
        $html = $invoice->view($data)->render();

        return Http::get('https://example.com/html-to-pdf', ['html' => $html])->get()->body();
    }
}
```

بعد تنفيذ عقد (contract) مصيّر الفواتير، يجب أن تحدّث قيمة الإعداد `cashier.invoices.renderer` في ملف الإعدادات `config/cashier.php` الخاص بتطبيقك. ويجب ضبط هذه القيمة على اسم صنف تنفيذ المصيّر المخصص لديك.

<a name="checkout"></a>
## الدفع (Checkout)

يدعم Cashier Stripe أيضًا [Stripe Checkout](https://stripe.com/payments/checkout). يزيل Stripe Checkout عناء تنفيذ صفحات مخصصة لقبول المدفوعات، إذ يوفّر صفحة دفع مستضافة وجاهزة.

يحتوي التوثيق التالي على معلومات حول كيفية البدء في استخدام Stripe Checkout مع Cashier. ولمعرفة المزيد عن Stripe Checkout، يُستحسن أيضًا مراجعة [توثيق Stripe الخاص بـCheckout](https://stripe.com/docs/payments/checkout).

<a name="product-checkouts"></a>
### الدفع للمنتجات

يمكنك إجراء عملية دفع لمنتج موجود أُنشئ في لوحة تحكم Stripe باستخدام التابع `checkout` على نموذج قابل للفوترة. سيبدأ التابع `checkout` جلسة Stripe Checkout جديدة. وافتراضيًا، يُطلب منك تمرير معرّف سعر (Price ID) من Stripe:

```php
use Illuminate\Http\Request;

Route::get('/product-checkout', function (Request $request) {
    return $request->user()->checkout('price_tshirt');
});
```

وعند الحاجة، يمكنك أيضًا تحديد كمية المنتج:

```php
use Illuminate\Http\Request;

Route::get('/product-checkout', function (Request $request) {
    return $request->user()->checkout(['price_tshirt' => 15]);
});
```

عندما يزور العميل هذا المسار، سيُعاد توجيهه إلى صفحة Checkout الخاصة بـStripe. وافتراضيًا، عندما يُكمل المستخدم عملية الشراء بنجاح أو يلغيها، سيُعاد توجيهه إلى المسار `home` في تطبيقك، لكن يمكنك تحديد روابط رد نداء (callback) مخصصة باستخدام الخيارين `success_url` و`cancel_url`:

```php
use Illuminate\Http\Request;

Route::get('/product-checkout', function (Request $request) {
    return $request->user()->checkout(['price_tshirt' => 1], [
        'success_url' => route('your-success-route'),
        'cancel_url' => route('your-cancel-route'),
    ]);
});
```

عند تعريف خيار `success_url` للدفع، يمكنك توجيه Stripe إلى إضافة معرّف جلسة الدفع معاملًا في سلسلة الاستعلام عند استدعاء رابطك. ولفعل ذلك، أضف السلسلة النصية الحرفية `{CHECKOUT_SESSION_ID}` إلى سلسلة استعلام `success_url`. وستستبدل Stripe هذا العنصر النائب بمعرّف جلسة الدفع الفعلي:

```php
use Illuminate\Http\Request;
use Stripe\Checkout\Session;
use Stripe\Customer;

Route::get('/product-checkout', function (Request $request) {
    return $request->user()->checkout(['price_tshirt' => 1], [
        'success_url' => route('checkout-success').'?session_id={CHECKOUT_SESSION_ID}',
        'cancel_url' => route('checkout-cancel'),
    ]);
});

Route::get('/checkout-success', function (Request $request) {
    $checkoutSession = $request->user()->stripe()->checkout->sessions->retrieve($request->get('session_id'));

    return view('checkout.success', ['checkoutSession' => $checkoutSession]);
})->name('checkout-success');
```

<a name="checkout-promotion-codes"></a>
#### الرموز الترويجية

افتراضيًا، لا يسمح Stripe Checkout بـ[الرموز الترويجية التي يمكن للمستخدم إدخالها](https://stripe.com/docs/billing/subscriptions/discounts/codes). ولحسن الحظ، توجد طريقة سهلة لتفعيلها في صفحة Checkout الخاصة بك. ولفعل ذلك، يمكنك استدعاء التابع `allowPromotionCodes`:

```php
use Illuminate\Http\Request;

Route::get('/product-checkout', function (Request $request) {
    return $request->user()
        ->allowPromotionCodes()
        ->checkout('price_tshirt');
});
```

<a name="single-charge-checkouts"></a>
### الدفع لعملية فردية

يمكنك أيضًا إجراء عملية دفع بسيطة لمنتج مخصص لم يُنشأ في لوحة تحكم Stripe. ولفعل ذلك، يمكنك استخدام التابع `checkoutCharge` على نموذج قابل للفوترة وتمرير مبلغ قابل للتحصيل، واسم منتج، وكمية اختيارية. وعندما يزور العميل هذا المسار، سيُعاد توجيهه إلى صفحة Checkout الخاصة بـStripe:

```php
use Illuminate\Http\Request;

Route::get('/charge-checkout', function (Request $request) {
    return $request->user()->checkoutCharge(1200, 'T-Shirt', 5);
});
```

> [!WARNING]
> عند استخدام التابع `checkoutCharge`، ستنشئ Stripe دائمًا منتجًا وسعرًا جديدين في لوحة تحكم Stripe. لذلك نوصي بإنشاء المنتجات مسبقًا في لوحة تحكم Stripe واستخدام التابع `checkout` بدلًا من ذلك.

<a name="subscription-checkouts"></a>
### الدفع للاشتراكات

> [!WARNING]
> يتطلب استخدام Stripe Checkout للاشتراكات تفعيل webhook `customer.subscription.created` في لوحة تحكم Stripe. سينشئ هذا الـwebhook سجل الاشتراك في قاعدة بياناتك ويخزّن جميع عناصر الاشتراك ذات الصلة.

يمكنك أيضًا استخدام Stripe Checkout لبدء الاشتراكات. بعد تعريف اشتراكك باستخدام توابع منشئ الاشتراك في Cashier، يمكنك استدعاء التابع `checkout`. وعندما يزور العميل هذا المسار، سيُعاد توجيهه إلى صفحة Checkout الخاصة بـStripe:

```php
use Illuminate\Http\Request;

Route::get('/subscription-checkout', function (Request $request) {
    return $request->user()
        ->newSubscription('default', 'price_monthly')
        ->checkout();
});
```

وكما في الدفع للمنتجات، يمكنك تخصيص رابطي النجاح والإلغاء:

```php
use Illuminate\Http\Request;

Route::get('/subscription-checkout', function (Request $request) {
    return $request->user()
        ->newSubscription('default', 'price_monthly')
        ->checkout([
            'success_url' => route('your-success-route'),
            'cancel_url' => route('your-cancel-route'),
        ]);
});
```

وبالطبع، يمكنك أيضًا تفعيل الرموز الترويجية في الدفع للاشتراكات:

```php
use Illuminate\Http\Request;

Route::get('/subscription-checkout', function (Request $request) {
    return $request->user()
        ->newSubscription('default', 'price_monthly')
        ->allowPromotionCodes()
        ->checkout();
});
```

> [!WARNING]
> للأسف، لا يدعم Stripe Checkout جميع خيارات فوترة الاشتراكات عند بدء الاشتراكات. فاستخدام التابع `anchorBillingCycleOn` على منشئ الاشتراك، أو ضبط سلوك التوزيع النسبي، أو ضبط سلوك الدفع، لن يكون له أي تأثير أثناء جلسات Stripe Checkout. يُرجى مراجعة [توثيق واجهة Stripe Checkout Session API](https://stripe.com/docs/api/checkout/sessions/create) لمعرفة المعاملات المتاحة.

<a name="stripe-checkout-trial-periods"></a>
#### Stripe Checkout والفترات التجريبية

وبالطبع، يمكنك تحديد فترة تجريبية عند بناء اشتراك سيُكمَل عبر Stripe Checkout:

```php
$checkout = Auth::user()->newSubscription('default', 'price_monthly')
    ->trialDays(3)
    ->checkout();
```

لكن يجب ألا تقل الفترة التجريبية عن 48 ساعة، وهي أقل مدة تجريبية يدعمها Stripe Checkout.

<a name="stripe-checkout-subscriptions-and-webhooks"></a>
#### الاشتراكات وwebhooks

تذكّر أن Stripe وCashier يحدّثان حالات الاشتراك عبر webhooks، لذلك قد لا يكون الاشتراك نشطًا بعد عندما يعود العميل إلى التطبيق بعد إدخال بيانات الدفع. وللتعامل مع هذا السيناريو، قد ترغب في عرض رسالة تُعلم المستخدم بأن دفعته أو اشتراكه قيد المعالجة.

<a name="collecting-tax-ids"></a>
### جمع المعرّفات الضريبية

يدعم Checkout أيضًا جمع المعرّف الضريبي للعميل. ولتفعيل ذلك في جلسة دفع، استدعِ التابع `collectTaxIds` عند إنشاء الجلسة:

```php
$checkout = $user->collectTaxIds()->checkout('price_tshirt');
```

عند استدعاء هذا التابع، سيتوفر للعميل مربع اختيار جديد يتيح له الإشارة إلى أنه يشتري بصفته شركة. وإذا فعل ذلك، فستتاح له فرصة إدخال رقم معرّفه الضريبي.

> [!NOTE]
> إذا كنت قد ضبطت [التحصيل التلقائي للضرائب](#tax-configuration) في مزوّد الخدمة الخاص بتطبيقك، فستُفعَّل هذه الميزة تلقائيًا ولن تحتاج إلى استدعاء التابع `collectTaxIds`.

<a name="guest-checkouts"></a>
### دفع الزوار

باستخدام التابع `Checkout::guest`، يمكنك بدء جلسات دفع لزوار تطبيقك الذين ليس لديهم «حساب»:

```php
use Illuminate\Http\Request;
use Laravel\Cashier\Checkout;

Route::get('/product-checkout', function (Request $request) {
    return Checkout::guest()->create('price_tshirt', [
        'success_url' => route('your-success-route'),
        'cancel_url' => route('your-cancel-route'),
    ]);
});
```

وكما هو الحال عند إنشاء جلسات دفع للمستخدمين الموجودين، يمكنك استخدام توابع إضافية متاحة في نسخة `Laravel\Cashier\CheckoutBuilder` لتخصيص جلسة الدفع للزائر:

```php
use Illuminate\Http\Request;
use Laravel\Cashier\Checkout;

Route::get('/product-checkout', function (Request $request) {
    return Checkout::guest()
        ->withPromotionCode('promo-code')
        ->create('price_tshirt', [
            'success_url' => route('your-success-route'),
            'cancel_url' => route('your-cancel-route'),
        ]);
});
```

بعد إكمال الزائر عملية الدفع، يمكن لـStripe إطلاق حدث webhook `checkout.session.completed`، لذلك احرص على [ضبط webhook في Stripe](https://dashboard.stripe.com/webhooks) ليرسل هذا الحدث فعلًا إلى تطبيقك. وبعد تفعيل الـwebhook في لوحة تحكم Stripe، يمكنك [معالجته باستخدام Cashier](#handling-stripe-webhooks). وسيكون الكائن الموجود في حمولة الـwebhook [كائن Checkout](https://stripe.com/docs/api/checkout/sessions/object) يمكنك فحصه لتنفيذ طلب عميلك.

<a name="handling-failed-payments"></a>
## معالجة المدفوعات الفاشلة

أحيانًا قد تفشل مدفوعات الاشتراكات أو العمليات الفردية. وعندما يحدث ذلك، سيرمي Cashier استثناء `Laravel\Cashier\Exceptions\IncompletePayment` يُعلمك بحدوث ذلك. وبعد التقاط هذا الاستثناء، أمامك خياران للمتابعة.

أولًا، يمكنك إعادة توجيه عميلك إلى صفحة تأكيد الدفع المخصصة المضمَّنة مع Cashier. لهذه الصفحة بالفعل مسار مسمّى (named route) مسجَّل عبر مزوّد خدمة Cashier. لذلك يمكنك التقاط الاستثناء `IncompletePayment` وإعادة توجيه المستخدم إلى صفحة تأكيد الدفع:

```php
use Laravel\Cashier\Exceptions\IncompletePayment;

try {
    $subscription = $user->newSubscription('default', 'price_monthly')
        ->create($paymentMethod);
} catch (IncompletePayment $exception) {
    return redirect()->route(
        'cashier.payment',
        [$exception->payment->id, 'redirect' => route('home')]
    );
}
```

في صفحة تأكيد الدفع، سيُطلب من العميل إدخال معلومات بطاقته الائتمانية مجددًا وتنفيذ أي إجراءات إضافية تطلبها Stripe، مثل تأكيد «3D Secure». وبعد تأكيد الدفع، سيُعاد توجيه المستخدم إلى الرابط المحدد في المعامل `redirect` أعلاه. وعند إعادة التوجيه، سيُضاف المتغيران `message` (سلسلة نصية) و`success` (عدد صحيح) إلى سلسلة استعلام الرابط. تدعم صفحة الدفع حاليًا أنواع طرق الدفع التالية:

<div class="content-list" markdown="1">

- بطاقات الائتمان
- Alipay
- Bancontact
- BECS Direct Debit
- EPS
- Giropay
- iDEAL
- SEPA Direct Debit

</div>

أو يمكنك ترك Stripe تتولى تأكيد الدفع نيابةً عنك. في هذه الحالة، بدلًا من إعادة التوجيه إلى صفحة تأكيد الدفع، يمكنك [إعداد رسائل الفوترة التلقائية في Stripe](https://dashboard.stripe.com/account/billing/automatic) في لوحة تحكم Stripe. لكن إذا التُقط استثناء `IncompletePayment`، فيجب أن تُعلم المستخدم بأنه سيتلقى رسالة بريد إلكتروني تتضمن تعليمات إضافية لتأكيد الدفع.

قد تُرمى استثناءات الدفع من التوابع التالية: `charge` و`invoiceFor` و`invoice` في النماذج التي تستخدم السمة (trait) `Billable`. وعند التعامل مع الاشتراكات، قد يرمي التابع `create` في `SubscriptionBuilder`، والتابعان `incrementAndInvoice` و`swapAndInvoice` في النموذجين `Subscription` و`SubscriptionItem`، استثناءات الدفع غير المكتمل.

ويمكن معرفة ما إذا كان لاشتراك موجود دفعة غير مكتملة باستخدام التابع `hasIncompletePayment` على النموذج القابل للفوترة أو على نسخة الاشتراك:

```php
if ($user->hasIncompletePayment('default')) {
    // ...
}

if ($user->subscription('default')->hasIncompletePayment()) {
    // ...
}
```

ويمكنك معرفة الحالة المحددة للدفعة غير المكتملة بفحص الخاصية `payment` في نسخة الاستثناء:

```php
use Laravel\Cashier\Exceptions\IncompletePayment;

try {
    $user->charge(1000, 'pm_card_threeDSecure2Required');
} catch (IncompletePayment $exception) {
    // Get the payment intent status...
    $exception->payment->status;

    // Check specific conditions...
    if ($exception->payment->requiresPaymentMethod()) {
        // ...
    } elseif ($exception->payment->requiresConfirmation()) {
        // ...
    }
}
```

<a name="confirming-payments"></a>
### تأكيد المدفوعات

تتطلب بعض طرق الدفع بيانات إضافية لتأكيد المدفوعات. فعلى سبيل المثال، تتطلب طرق دفع SEPA بيانات «تفويض» (mandate) إضافية أثناء عملية الدفع. يمكنك تمرير هذه البيانات إلى Cashier باستخدام التابع `withPaymentConfirmationOptions`:

```php
$subscription->withPaymentConfirmationOptions([
    'mandate_data' => '...',
])->swap('price_xxx');
```

يمكنك مراجعة [توثيق Stripe API](https://stripe.com/docs/api/payment_intents/confirm) للاطلاع على جميع الخيارات المقبولة عند تأكيد المدفوعات.

<a name="strong-customer-authentication"></a>
## المصادقة القوية للعملاء

إذا كان نشاطك التجاري أو أحد عملائك مقيمًا في أوروبا، فسيتعين عليك الالتزام بلوائح المصادقة القوية للعملاء (SCA) في الاتحاد الأوروبي. فرض الاتحاد الأوروبي هذه اللوائح في سبتمبر 2019 لمنع الاحتيال في المدفوعات. ولحسن الحظ، فإن Stripe وCashier مهيآن لبناء تطبيقات متوافقة مع SCA.

> [!NOTE]
> قبل البدء، راجع [دليل Stripe حول PSD2 وSCA](https://stripe.com/guides/strong-customer-authentication) وكذلك [توثيقها حول واجهات SCA الجديدة](https://stripe.com/docs/strong-customer-authentication).

<a name="payments-requiring-additional-confirmation"></a>
### المدفوعات التي تتطلب تأكيدًا إضافيًا

غالبًا ما تتطلب لوائح SCA تحققًا إضافيًا لتأكيد الدفعة ومعالجتها. وعند حدوث ذلك، سيرمي Cashier استثناء `Laravel\Cashier\Exceptions\IncompletePayment` يُعلمك بأن هناك حاجة إلى تحقق إضافي. يمكنك الاطلاع على مزيد من المعلومات حول كيفية التعامل مع هذه الاستثناءات في التوثيق الخاص بـ[معالجة المدفوعات الفاشلة](#handling-failed-payments).

قد تكون شاشات تأكيد الدفع التي تعرضها Stripe أو Cashier مصممة وفق مسار الدفع الخاص ببنك أو جهة مصدرة لبطاقة معيّنة، وقد تتضمن تأكيدًا إضافيًا للبطاقة، أو خصمًا صغيرًا مؤقتًا، أو مصادقة عبر جهاز منفصل، أو أشكالًا أخرى من التحقق.

<a name="incomplete-and-past-due-state"></a>
#### حالتا عدم الاكتمال وتأخر السداد

عندما تحتاج الدفعة إلى تأكيد إضافي، يبقى الاشتراك في الحالة `incomplete` أو `past_due` كما يشير إليه العمود `stripe_status` في قاعدة البيانات. وسيفعّل Cashier اشتراك العميل تلقائيًا بمجرد اكتمال تأكيد الدفع وإشعار Stripe لتطبيقك باكتماله عبر webhook.

لمزيد من المعلومات حول الحالتين `incomplete` و`past_due`، يُرجى الرجوع إلى [توثيقنا الإضافي حول هاتين الحالتين](#incomplete-and-past-due-status).

<a name="off-session-payment-notifications"></a>
### إشعارات الدفع خارج الجلسة

بما أن لوائح SCA تتطلب من العملاء التحقق من بيانات الدفع الخاصة بهم من وقت لآخر حتى أثناء نشاط اشتراكهم، يستطيع Cashier إرسال إشعار إلى العميل عندما يلزم تأكيد الدفع خارج الجلسة (off-session). وقد يحدث ذلك مثلًا عند تجديد اشتراك. ويمكن تفعيل إشعار الدفع في Cashier بضبط متغير البيئة `CASHIER_PAYMENT_NOTIFICATION` على صنف إشعار. وهذا الإشعار معطّل افتراضيًا. وبالطبع، يتضمن Cashier صنف إشعار يمكنك استخدامه لهذا الغرض، لكن لك حرية توفير صنف إشعار خاص بك إن شئت:

```ini
CASHIER_PAYMENT_NOTIFICATION=Laravel\Cashier\Notifications\ConfirmPayment
```

ولضمان تسليم إشعارات تأكيد الدفع خارج الجلسة، تحقق من [ضبط webhooks الخاصة بـStripe](#handling-stripe-webhooks) لتطبيقك ومن تفعيل webhook `invoice.payment_action_required` في لوحة تحكم Stripe. وبالإضافة إلى ذلك، يجب أن يستخدم نموذجك `Billable` أيضًا السمة (trait) `Illuminate\Notifications\Notifiable` من Laravel.

> [!WARNING]
> ستُرسَل الإشعارات حتى عندما ينفّذ العملاء يدويًا دفعة تتطلب تأكيدًا إضافيًا. وللأسف، لا توجد طريقة تعرف بها Stripe أن الدفعة نُفّذت يدويًا أو «خارج الجلسة». لكن العميل سيرى ببساطة رسالة «تم الدفع بنجاح» إذا زار صفحة الدفع بعد أن أكّد دفعته بالفعل. ولن يُسمح للعميل بتأكيد الدفعة نفسها مرتين عن طريق الخطأ وتحمّل خصم ثانٍ غير مقصود.

<a name="stripe-sdk"></a>
## Stripe SDK

كثير من كائنات Cashier هي أغلفة (wrappers) حول كائنات Stripe SDK. وإذا أردت التعامل مع كائنات Stripe مباشرةً، فيمكنك جلبها بسهولة باستخدام التابع `asStripe`:

```php
$stripeSubscription = $subscription->asStripeSubscription();

$stripeSubscription->application_fee_percent = 5;

$stripeSubscription->save();
```

ويمكنك أيضًا استخدام التابع `updateStripeSubscription` لتحديث اشتراك Stripe مباشرةً:

```php
$subscription->updateStripeSubscription(['application_fee_percent' => 5]);
```

ويمكنك استدعاء التابع `stripe` على الصنف `Cashier` إذا أردت استخدام العميل `Stripe\StripeClient` مباشرةً. فعلى سبيل المثال، يمكنك استخدام هذا التابع للوصول إلى نسخة `StripeClient` وجلب قائمة بالأسعار من حسابك في Stripe:

```php
use Laravel\Cashier\Cashier;

$prices = Cashier::stripe()->prices->all();
```

<a name="testing"></a>
## الاختبار

عند اختبار تطبيق يستخدم Cashier، يمكنك محاكاة (mock) طلبات HTTP الفعلية إلى Stripe API، لكن هذا يتطلب منك إعادة تنفيذ جزء من سلوك Cashier نفسه. لذلك نوصي بالسماح لاختباراتك بالوصول إلى Stripe API الفعلية. ومع أن ذلك أبطأ، فإنه يمنحك ثقة أكبر بأن تطبيقك يعمل كما هو متوقع، ويمكن وضع أي اختبارات بطيئة في مجموعة اختبار Pest / PHPUnit خاصة بها.

وعند الاختبار، تذكّر أن Cashier نفسه لديه بالفعل مجموعة اختبارات ممتازة، لذلك يجب أن تركّز فقط على اختبار مسار الاشتراك والدفع في تطبيقك، لا على كل سلوك أساسي في Cashier.

للبدء، أضف نسخة **الاختبار** من مفتاح Stripe السري إلى ملف `phpunit.xml`:

```xml
<env name="STRIPE_SECRET" value="sk_test_<your-key>"/>
```

الآن، كلما تعاملت مع Cashier أثناء الاختبار، سيرسل طلبات API فعلية إلى بيئة الاختبار في Stripe. ولتسهيل الأمر، يجب أن تملأ حساب الاختبار في Stripe مسبقًا باشتراكات / أسعار يمكنك استخدامها أثناء الاختبار.

> [!NOTE]
> لاختبار مجموعة متنوعة من سيناريوهات الفوترة، مثل رفض البطاقات الائتمانية وفشلها، يمكنك استخدام المجموعة الواسعة من [أرقام البطاقات والرموز التجريبية](https://stripe.com/docs/testing) التي توفّرها Stripe.
