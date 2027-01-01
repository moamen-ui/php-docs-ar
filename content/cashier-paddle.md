# Laravel Cashier (Paddle)

- [مقدمة](#introduction)
- [ترقية Cashier](#upgrading-cashier)
- [التثبيت](#installation)
    - [بيئة Paddle التجريبية (Sandbox)](#paddle-sandbox)
- [الإعدادات](#configuration)
    - [الـ model القابل للفوترة](#billable-model)
    - [مفاتيح الـ API](#api-keys)
    - [Paddle JS](#paddle-js)
    - [إعداد العملة](#currency-configuration)
    - [تجاوز الـ models الافتراضية](#overriding-default-models)
- [بداية سريعة](#quickstart)
    - [بيع المنتجات](#quickstart-selling-products)
    - [بيع الاشتراكات](#quickstart-selling-subscriptions)
- [جلسات الدفع](#checkout-sessions)
    - [الدفع بنمط الطبقة العلوية (Overlay Checkout)](#overlay-checkout)
    - [الدفع المضمّن (Inline Checkout)](#inline-checkout)
    - [دفع الزوار](#guest-checkouts)
- [معاينة الأسعار](#price-previews)
    - [معاينة الأسعار للعميل](#customer-price-previews)
    - [الخصومات](#price-discounts)
- [العملاء](#customers)
    - [القيم الافتراضية للعميل](#customer-defaults)
    - [جلب العملاء](#retrieving-customers)
    - [إنشاء العملاء](#creating-customers)
- [الاشتراكات](#subscriptions)
    - [إنشاء الاشتراكات](#creating-subscriptions)
    - [التحقق من حالة الاشتراك](#checking-subscription-status)
    - [عمليات الدفع الفردية على الاشتراك](#subscription-single-charges)
    - [تحديث معلومات الدفع](#updating-payment-information)
    - [تغيير الخطط](#changing-plans)
    - [كمية الاشتراك](#subscription-quantity)
    - [الاشتراكات متعددة المنتجات](#subscriptions-with-multiple-products)
    - [الاشتراكات المتعددة](#multiple-subscriptions)
    - [إيقاف الاشتراكات مؤقتًا](#pausing-subscriptions)
    - [إلغاء الاشتراكات](#canceling-subscriptions)
- [الفترات التجريبية للاشتراكات](#subscription-trials)
    - [مع طلب طريقة الدفع مسبقًا](#with-payment-method-up-front)
    - [دون طلب طريقة الدفع مسبقًا](#without-payment-method-up-front)
    - [تمديد الفترة التجريبية أو تفعيلها](#extend-or-activate-a-trial)
- [معالجة webhooks الخاصة بـ Paddle](#handling-paddle-webhooks)
    - [تعريف معالجات أحداث webhook](#defining-webhook-event-handlers)
    - [التحقق من توقيعات webhook](#verifying-webhook-signatures)
- [عمليات الدفع الفردية](#single-charges)
    - [المحاسبة على المنتجات](#charging-for-products)
    - [ردّ مبالغ المعاملات](#refunding-transactions)
    - [إضافة رصيد للمعاملات](#crediting-transactions)
- [المعاملات](#transactions)
    - [المدفوعات السابقة والقادمة](#past-and-upcoming-payments)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

> [!WARNING]
> هذا التوثيق خاص بتكامل Cashier Paddle 2.x مع Paddle Billing. وإذا كنت ما تزال تستخدم Paddle Classic، فعليك استخدام [Cashier Paddle 1.x](https://github.com/laravel/cashier-paddle/tree/1.x).

يوفّر [Laravel Cashier Paddle](https://github.com/laravel/cashier-paddle) واجهة (interface) سلسة (fluent) معبّرة للتعامل مع خدمات فوترة الاشتراكات في [Paddle](https://paddle.com). فهو يتولى عنك تقريبًا كل شيفرة الـ boilerplate الخاصة بفوترة الاشتراكات، التي تتهيّب كتابتها. وإضافةً إلى إدارة الاشتراكات الأساسية، يستطيع Cashier التعامل مع: تبديل الاشتراكات، و«كميات» الاشتراك، وإيقاف الاشتراك مؤقتًا، وفترات السماح بعد الإلغاء، وغير ذلك.

قبل التعمق في Cashier Paddle، ننصحك أيضًا بمراجعة [أدلة المفاهيم](https://developer.paddle.com/concepts/overview) و[توثيق الـ API](https://developer.paddle.com/api-reference/overview) الخاص بـ Paddle.

<a name="upgrading-cashier"></a>
## ترقية Cashier

عند الترقية إلى إصدار جديد من Cashier، من المهم أن تراجع [دليل الترقية](https://github.com/laravel/cashier-paddle/blob/master/UPGRADE.md) بعناية.

<a name="installation"></a>
## التثبيت

أولًا، ثبّت الـ package الخاص بـ Cashier لمنصة Paddle باستخدام مدير الـ packages المسمى Composer:

```shell
composer require laravel/cashier-paddle
```

بعد ذلك، ينبغي لك نشر ملفات الـ migrations الخاصة بـ Cashier باستخدام أمر Artisan المسمى `vendor:publish`:

```shell
php artisan vendor:publish --tag="cashier-migrations"
```

ثم شغّل الـ migrations الخاصة بقاعدة بيانات تطبيقك. ستنشئ الـ migrations الخاصة بـ Cashier جدولًا جديدًا باسم `customers`. كما ستنشئ جدولين جديدين هما `subscriptions` و`subscription_items` لتخزين جميع اشتراكات عملائك. وأخيرًا سيُنشأ جدول جديد باسم `transactions` لتخزين جميع معاملات Paddle المرتبطة بعملائك:

```shell
php artisan migrate
```

> [!WARNING]
> لضمان أن يعالج Cashier جميع أحداث (event) Paddle معالجة صحيحة، تذكّر أن [تضبط معالجة webhook في Cashier](#handling-paddle-webhooks).

<a name="paddle-sandbox"></a>
### بيئة Paddle التجريبية (Sandbox)

أثناء التطوير المحلي وفي بيئة الاختبار المرحلية (staging)، ينبغي لك [تسجيل حساب Paddle Sandbox](https://sandbox-login.paddle.com/signup). يمنحك هذا الحساب بيئة معزولة لاختبار تطبيقاتك وتطويرها دون إجراء مدفوعات حقيقية. ويمكنك استخدام [أرقام البطاقات التجريبية](https://developer.paddle.com/concepts/payment-methods/credit-debit-card#test-payment-method) من Paddle لمحاكاة سيناريوهات دفع مختلفة.

عند استخدام بيئة Paddle Sandbox، ينبغي لك ضبط متغير البيئة `PADDLE_SANDBOX` على `true` في ملف `.env` الخاص بتطبيقك:

```ini
PADDLE_SANDBOX=true
```

وبعد أن تنتهي من تطوير تطبيقك، يمكنك [التقدم بطلب للحصول على حساب بائع في Paddle](https://paddle.com). وقبل أن يُنقل تطبيقك إلى بيئة الإنتاج، ستحتاج Paddle إلى الموافقة على نطاق (domain) تطبيقك.

<a name="configuration"></a>
## الإعدادات

<a name="billable-model"></a>
### الـ model القابل للفوترة

قبل استخدام Cashier، يجب أن تضيف الـ trait المسمى `Billable` إلى تعريف الـ model الخاص بالمستخدم لديك. يوفّر هذا الـ trait مجموعة من دوال الصنف (method) تتيح لك تنفيذ مهام الفوترة الشائعة، مثل إنشاء الاشتراكات وتحديث معلومات طريقة الدفع:

```php
use Laravel\Paddle\Billable;

class User extends Authenticatable
{
    use Billable;
}
```

وإذا كانت لديك كيانات قابلة للفوترة ليست مستخدمين، فيمكنك أيضًا إضافة الـ trait إلى تلك الأصناف (class):

```php
use Illuminate\Database\Eloquent\Model;
use Laravel\Paddle\Billable;

class Team extends Model
{
    use Billable;
}
```

<a name="api-keys"></a>
### مفاتيح الـ API

بعد ذلك، ينبغي لك ضبط مفاتيح Paddle في ملف `.env` الخاص بتطبيقك. يمكنك جلب مفاتيح الـ API الخاصة بـ Paddle من لوحة تحكم Paddle:

```ini
PADDLE_CLIENT_SIDE_TOKEN=your-paddle-client-side-token
PADDLE_API_KEY=your-paddle-api-key
PADDLE_RETAIN_KEY=your-paddle-retain-key
PADDLE_WEBHOOK_SECRET="your-paddle-webhook-secret"
PADDLE_SANDBOX=true
```

ينبغي ضبط متغير البيئة `PADDLE_SANDBOX` على `true` عندما تستخدم [بيئة Paddle التجريبية](#paddle-sandbox). وينبغي ضبطه على `false` إذا كنت تنشر تطبيقك في بيئة الإنتاج وتستخدم بيئة البائع الحية في Paddle.

المتغير `PADDLE_RETAIN_KEY` اختياري، ولا ينبغي ضبطه إلا إذا كنت تستخدم Paddle مع [Retain](https://developer.paddle.com/concepts/retain/overview).

<a name="paddle-js"></a>
### Paddle JS

تعتمد Paddle على مكتبة JavaScript خاصة بها لتشغيل أداة الدفع (checkout widget). يمكنك تحميل مكتبة JavaScript بوضع الـ directive المسمى `@paddleJS` من Blade قبل وسم الإغلاق `</head>` في الـ layout الخاص بتطبيقك مباشرة:

```blade
<head>
    ...

    @paddleJS
</head>
```

<a name="currency-configuration"></a>
### إعداد العملة

يمكنك تحديد لغة محلية (locale) تُستخدم عند تنسيق القيم المالية لعرضها في الفواتير. يستخدم Cashier داخليًا [الصنف `NumberFormatter` في PHP](https://www.php.net/manual/en/class.numberformatter.php) لضبط اللغة المحلية للعملة:

```ini
CASHIER_CURRENCY_LOCALE=nl_BE
```

> [!WARNING]
> لاستخدام لغات محلية غير `en`، تأكد من تثبيت امتداد PHP المسمى `ext-intl` وإعداده على خادمك (server).

<a name="overriding-default-models"></a>
### تجاوز الـ models الافتراضية

يمكنك توسيع الـ models التي يستخدمها Cashier داخليًا بتعريف الـ model الخاص بك وتوسيع الـ model المقابل في Cashier:

```php
use Laravel\Paddle\Subscription as CashierSubscription;

class Subscription extends CashierSubscription
{
    // ...
}
```

وبعد تعريف الـ model، يمكنك توجيه Cashier إلى استخدام الـ model المخصص عبر الصنف `Laravel\Paddle\Cashier`. وعادةً ما ينبغي لك إخبار Cashier بالـ models المخصصة في الدالة `boot` من الصنف `App\Providers\AppServiceProvider` في تطبيقك:

```php
use App\Models\Cashier\Subscription;
use App\Models\Cashier\Transaction;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Cashier::useSubscriptionModel(Subscription::class);
    Cashier::useTransactionModel(Transaction::class);
}
```

<a name="quickstart"></a>
## بداية سريعة

<a name="quickstart-selling-products"></a>
### بيع المنتجات

> [!NOTE]
> قبل استخدام Paddle Checkout، ينبغي لك تعريف المنتجات ذات الأسعار الثابتة في لوحة تحكم Paddle. وينبغي لك أيضًا [ضبط معالجة webhook في Paddle](#handling-paddle-webhooks).

قد يبدو تقديم الفوترة للمنتجات والاشتراكات عبر تطبيقك أمرًا مخيفًا. لكن بفضل Cashier و[Checkout Overlay من Paddle](https://developer.paddle.com/concepts/sell/overlay-checkout)، يمكنك بسهولة بناء تكاملات دفع حديثة ومتينة.

لمحاسبة العملاء على المنتجات غير المتكررة التي تُشترى بدفعة واحدة، سنستخدم Cashier لمحاسبة العملاء عبر Paddle Checkout Overlay، حيث يُدخل العميل بيانات الدفع ويؤكد عملية الشراء. وبعد إتمام الدفع عبر Checkout Overlay، سيعمل Paddle redirect للعميل إلى رابط نجاح تختاره داخل تطبيقك:

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $request->user()->checkout('pri_deluxe_album')
        ->returnTo(route('dashboard'));

    return view('buy', ['checkout' => $checkout]);
})->name('checkout');
```

كما ترى في المثال أعلاه، سنستخدم الدالة `checkout` التي يوفّرها Cashier لإنشاء كائن (object) الدفع (checkout) الذي نعرض به للعميل Paddle Checkout Overlay من أجل «معرّف سعر» (price identifier) معيّن. وعند استخدام Paddle، تشير «الأسعار» إلى [أسعار معرّفة لمنتجات محددة](https://developer.paddle.com/build/products/create-products-prices).

وعند الحاجة، ستنشئ الدالة `checkout` عميلًا في Paddle تلقائيًا وتربط سجل عميل Paddle هذا بالمستخدم المقابل في قاعدة بيانات تطبيقك. وبعد إتمام جلسة الدفع، سيعمل Paddle redirect للعميل إلى صفحة نجاح مخصصة يمكنك أن تعرض فيها رسالة إعلامية له.

في الـ view المسمى `buy`، سنضع زرًا لعرض Checkout Overlay. يأتي الـ Blade component المسمى `paddle-button` ضمن Cashier Paddle؛ ومع ذلك يمكنك أيضًا [عمل render للدفع بنمط الطبقة العلوية يدويًا](#manually-rendering-an-overlay-checkout):

```html
<x-paddle-button :checkout="$checkout" class="px-8 py-4">
    Buy Product
</x-paddle-button>
```

<a name="providing-meta-data-to-paddle-checkout"></a>
#### تمرير الـ metadata إلى Paddle Checkout

عند بيع المنتجات، من الشائع تتبّع الطلبات المكتملة والمنتجات المشتراة عبر الـ models المسماة `Cart` و`Order` التي يعرّفها تطبيقك. وعند عمل redirect للعملاء إلى Paddle Checkout Overlay لإتمام الشراء، قد تحتاج إلى تمرير معرّف طلب موجود، كي تربط عملية الشراء المكتملة بالطلب المقابل عندما يعود العميل إلى تطبيقك عبر الـ redirect.

لتحقيق ذلك، يمكنك تمرير مصفوفة (array) من البيانات المخصصة إلى الدالة `checkout`. لنفترض أن طلبًا `Order` معلّقًا يُنشأ داخل تطبيقنا عندما يبدأ المستخدم عملية الدفع. تذكّر أن الـ models المسماة `Cart` و`Order` في هذا المثال توضيحية فقط ولا يوفّرها Cashier. وأنت حر في تنفيذ هذه المفاهيم بحسب احتياجات تطبيقك:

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

    $checkout = $request->user()->checkout($order->price_ids)
        ->customData(['order_id' => $order->id]);

    return view('billing', ['checkout' => $checkout]);
})->name('checkout');
```

كما ترى في المثال أعلاه، عندما يبدأ المستخدم عملية الدفع، سنمرر إلى الدالة `checkout` جميع معرّفات أسعار Paddle المرتبطة بالسلة / الطلب. وبالطبع، يقع على عاتق تطبيقك ربط هذه العناصر بـ«سلة التسوق» أو بالطلب أثناء إضافة العميل لها. كما نمرر معرّف الطلب إلى Paddle Checkout Overlay عبر الدالة `customData`.

وبالطبع ستحتاج على الأرجح إلى وسم الطلب بأنه «مكتمل» بعد أن ينهي العميل عملية الدفع. ولتحقيق ذلك، يمكنك الاستماع إلى webhooks التي ترسلها Paddle والتي يحوّلها Cashier إلى أحداث (event)، لتخزين معلومات الطلب في قاعدة بياناتك.

للبدء، استمع إلى الحدث `TransactionCompleted` الذي يعمل Cashier dispatch له. وعادةً ما ينبغي لك تسجيل الـ listener الخاص بالحدث في الدالة `boot` من `AppServiceProvider` في تطبيقك:

```php
use App\Listeners\CompleteOrder;
use Illuminate\Support\Facades\Event;
use Laravel\Paddle\Events\TransactionCompleted;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Event::listen(TransactionCompleted::class, CompleteOrder::class);
}
```

في هذا المثال، قد يبدو الـ listener المسمى `CompleteOrder` كما يلي:

```php
namespace App\Listeners;

use App\Models\Order;
use Laravel\Paddle\Cashier;
use Laravel\Paddle\Events\TransactionCompleted;

class CompleteOrder
{
    /**
     * Handle the incoming Cashier webhook event.
     */
    public function handle(TransactionCompleted $event): void
    {
        $orderId = $event->payload['data']['custom_data']['order_id'] ?? null;

        $order = Order::findOrFail($orderId);

        $order->update(['status' => 'completed']);
    }
}
```

يرجى الرجوع إلى توثيق Paddle لمزيد من المعلومات عن [البيانات التي يحتويها الحدث `transaction.completed`](https://developer.paddle.com/webhooks/transactions/transaction-completed).

<a name="quickstart-selling-subscriptions"></a>
### بيع الاشتراكات

> [!NOTE]
> قبل استخدام Paddle Checkout، ينبغي لك تعريف المنتجات ذات الأسعار الثابتة في لوحة تحكم Paddle. وينبغي لك أيضًا [ضبط معالجة webhook في Paddle](#handling-paddle-webhooks).

قد يبدو تقديم الفوترة للمنتجات والاشتراكات عبر تطبيقك أمرًا مخيفًا. لكن بفضل Cashier و[Checkout Overlay من Paddle](https://developer.paddle.com/concepts/sell/overlay-checkout)، يمكنك بسهولة بناء تكاملات دفع حديثة ومتينة.

لنتعلم كيف نبيع الاشتراكات باستخدام Cashier وPaddle Checkout Overlay، لنتأمل سيناريو بسيطًا لخدمة اشتراك لها خطة شهرية أساسية (`price_basic_monthly`) وخطة سنوية (`price_basic_yearly`). يمكن تجميع هذين السعرين تحت منتج «Basic» (`pro_basic`) في لوحة تحكم Paddle. وقد تقدّم خدمة الاشتراك لدينا أيضًا خطة «Expert» بالمعرّف `pro_expert`.

أولًا، لنكتشف كيف يستطيع العميل الاشتراك في خدماتنا. بالطبع، يمكنك أن تتخيل أن العميل قد ينقر زر «اشترك» للخطة الأساسية في صفحة الأسعار بتطبيقنا. سيستدعي هذا الزر Paddle Checkout Overlay للخطة التي اختارها. وللبدء، لننشئ جلسة دفع عبر الدالة `checkout`:

```php
use Illuminate\Http\Request;

Route::get('/subscribe', function (Request $request) {
    $checkout = $request->user()->checkout('price_basic_monthly')
        ->returnTo(route('dashboard'));

    return view('subscribe', ['checkout' => $checkout]);
})->name('subscribe');
```

في الـ view المسمى `subscribe`، سنضع زرًا لعرض Checkout Overlay. يأتي الـ Blade component المسمى `paddle-button` ضمن Cashier Paddle؛ ومع ذلك يمكنك أيضًا [عمل render للدفع بنمط الطبقة العلوية يدويًا](#manually-rendering-an-overlay-checkout):

```html
<x-paddle-button :checkout="$checkout" class="px-8 py-4">
    Subscribe
</x-paddle-button>
```

الآن، عند النقر على زر الاشتراك، سيتمكن العميل من إدخال بيانات الدفع وبدء اشتراكه. ولمعرفة متى بدأ اشتراكه فعليًا (إذ تحتاج بعض طرق الدفع إلى بضع ثوانٍ للمعالجة)، ينبغي لك أيضًا [ضبط معالجة webhook في Cashier](#handling-paddle-webhooks).

وبعد أن صار بإمكان العملاء بدء الاشتراكات، نحتاج إلى تقييد أجزاء معينة من تطبيقنا بحيث لا يصل إليها إلا المستخدمون المشتركون. وبالطبع، يمكننا دائمًا معرفة حالة اشتراك المستخدم الحالية عبر الدالة `subscribed` التي يوفرها الـ trait المسمى `Billable` في Cashier:

```blade
@if ($user->subscribed())
    <p>You are subscribed.</p>
@endif
```

بل يمكننا بسهولة معرفة ما إذا كان المستخدم مشتركًا في منتج أو سعر محدد:

```blade
@if ($user->subscribedToProduct('pro_basic'))
    <p>You are subscribed to our Basic product.</p>
@endif

@if ($user->subscribedToPrice('price_basic_monthly'))
    <p>You are subscribed to our monthly Basic plan.</p>
@endif
```

<a name="quickstart-building-a-subscribed-middleware"></a>
#### بناء الـ middleware الخاص بالمشتركين

للتسهيل، قد ترغب في إنشاء [middleware](/docs/{{version}}/middleware) يحدد ما إذا كان الطلب (request) الوارد من مستخدم مشترك. وبعد تعريف هذا الـ middleware، يمكنك بسهولة إسناده إلى route لمنع المستخدمين غير المشتركين من الوصول إليه:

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
            return redirect('/subscribe');
        }

        return $next($request);
    }
}
```

وبعد تعريف الـ middleware، يمكنك إسناده إلى route:

```php
use App\Http\Middleware\Subscribed;

Route::get('/dashboard', function () {
    // ...
})->middleware([Subscribed::class]);
```

<a name="quickstart-allowing-customers-to-manage-their-billing-plan"></a>
#### السماح للعملاء بإدارة خطة الفوترة الخاصة بهم

بالطبع، قد يرغب العملاء في تغيير خطة اشتراكهم إلى منتج آخر أو «مستوى» آخر. في مثالنا أعلاه، سنريد أن نتيح للعميل تغيير خطته من اشتراك شهري إلى اشتراك سنوي. ولهذا ستحتاج إلى تنفيذ شيء مثل زر يقود إلى الـ route التالي:

```php
use Illuminate\Http\Request;

Route::put('/subscription/{price}/swap', function (Request $request, $price) {
    $user->subscription()->swap($price); // With "$price" being "price_basic_yearly" for this example.

    return redirect()->route('dashboard');
})->name('subscription.swap');
```

وإضافةً إلى تبديل الخطط، ستحتاج أيضًا إلى السماح لعملائك بإلغاء اشتراكهم. وكما في تبديل الخطط، وفّر زرًا يقود إلى الـ route التالي:

```php
use Illuminate\Http\Request;

Route::put('/subscription/cancel', function (Request $request, $price) {
    $user->subscription()->cancel();

    return redirect()->route('dashboard');
})->name('subscription.cancel');
```

وبهذا سيُلغى اشتراكك عند نهاية فترة الفوترة الحالية.

> [!NOTE]
> ما دمت قد ضبطت معالجة webhook في Cashier، فسيحافظ Cashier تلقائيًا على تزامن جداول قاعدة بيانات تطبيقك المتعلقة به، وذلك بفحص webhooks الواردة من Paddle. فمثلًا، عندما تلغي اشتراك عميل عبر لوحة تحكم Paddle، سيستقبل Cashier الـ webhook المقابل ويضع على الاشتراك علامة «ملغى» في قاعدة بيانات تطبيقك.

<a name="checkout-sessions"></a>
## جلسات الدفع

تُنفَّذ معظم عمليات محاسبة العملاء عبر «جلسات الدفع» (checkouts) باستخدام [أداة Checkout Overlay](https://developer.paddle.com/build/checkout/build-overlay-checkout) من Paddle أو باستخدام [الدفع المضمّن (inline checkout)](https://developer.paddle.com/build/checkout/build-branded-inline-checkout).

قبل معالجة مدفوعات جلسات الدفع عبر Paddle، ينبغي لك تعريف [رابط الدفع الافتراضي](https://developer.paddle.com/build/transactions/default-payment-link#set-default-link) لتطبيقك في لوحة إعدادات الدفع في Paddle.

<a name="overlay-checkout"></a>
### الدفع بنمط الطبقة العلوية (Overlay Checkout)

قبل عرض أداة Checkout Overlay، يجب أن تنشئ جلسة دفع باستخدام Cashier. تُعلِم جلسة الدفع أداةَ الدفع بعملية الفوترة المطلوب تنفيذها:

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $user->checkout('pri_34567')
        ->returnTo(route('dashboard'));

    return view('billing', ['checkout' => $checkout]);
});
```

يتضمن Cashier [Blade component](/docs/{{version}}/blade#components) باسم `paddle-button`. يمكنك تمرير جلسة الدفع إلى هذا الـ component بوصفه prop. وعند النقر على هذا الزر، ستظهر أداة الدفع من Paddle:

```html
<x-paddle-button :checkout="$checkout" class="px-8 py-4">
    Subscribe
</x-paddle-button>
```

افتراضيًا ستُعرض الأداة بتنسيق Paddle الافتراضي. ويمكنك تخصيص الأداة بإضافة [السمات (attribute) التي تدعمها Paddle](https://developer.paddle.com/paddlejs/html-data-attributes) إلى الـ component، مثل السمة `data-theme='light'`:

```html
<x-paddle-button :checkout="$checkout" class="px-8 py-4" data-theme="light">
    Subscribe
</x-paddle-button>
```

أداة الدفع في Paddle غير متزامنة (asynchronous). فبعد أن ينشئ المستخدم اشتراكًا داخل الأداة، سترسل Paddle webhook إلى تطبيقك كي تتمكن من تحديث حالة (state) الاشتراك في قاعدة بيانات تطبيقك تحديثًا صحيحًا. لذلك من المهم أن [تضبط webhooks](#handling-paddle-webhooks) ضبطًا صحيحًا لاستيعاب تغيّرات الحالة القادمة من Paddle.

> [!WARNING]
> بعد تغيّر حالة الاشتراك، يكون التأخير في تلقّي الـ webhook المقابل عادةً ضئيلًا، لكن عليك أن تراعي ذلك في تطبيقك، بافتراض أن اشتراك المستخدم قد لا يكون متاحًا فور إتمام الدفع.

<a name="manually-rendering-an-overlay-checkout"></a>
#### عمل render للدفع بنمط الطبقة العلوية يدويًا

يمكنك أيضًا عمل render للدفع بنمط الطبقة العلوية يدويًا دون استخدام الـ Blade components المضمّنة في Laravel. للبدء، أنشئ جلسة الدفع [كما في الأمثلة السابقة](#overlay-checkout):

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $user->checkout('pri_34567')
        ->returnTo(route('dashboard'));

    return view('billing', ['checkout' => $checkout]);
});
```

بعد ذلك، يمكنك استخدام Paddle.js لتهيئة الدفع. في هذا المثال، سننشئ رابطًا نسند إليه صنف (class) CSS المسمى `paddle_button`. ستكتشف Paddle.js هذا الصنف وتعرض الدفع بنمط الطبقة العلوية عند النقر على الرابط:

```blade
<?php
$items = $checkout->getItems();
$customer = $checkout->getCustomer();
$custom = $checkout->getCustomData();
?>

<a
    href='#!'
    class='paddle_button'
    data-items='{!! json_encode($items) !!}'
    @if ($customer) data-customer-id='{{ $customer->paddle_id }}' @endif
    @if ($custom) data-custom-data='{{ json_encode($custom) }}' @endif
    @if ($returnUrl = $checkout->getReturnUrl()) data-success-url='{{ $returnUrl }}' @endif
>
    Buy Product
</a>
```

<a name="inline-checkout"></a>
### الدفع المضمّن (Inline Checkout)

إذا كنت لا تريد استخدام أداة الدفع بنمط «الطبقة العلوية» من Paddle، فإن Paddle توفر أيضًا خيار عرض الأداة داخل الصفحة. ورغم أن هذا الأسلوب لا يتيح لك تعديل أي من حقول HTML في صفحة الدفع، فإنه يتيح لك تضمين الأداة داخل تطبيقك.

لتسهيل البدء بالدفع المضمّن، يتضمن Cashier Blade component باسم `paddle-checkout`. وللبدء، ينبغي لك [إنشاء جلسة دفع](#overlay-checkout):

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $user->checkout('pri_34567')
        ->returnTo(route('dashboard'));

    return view('billing', ['checkout' => $checkout]);
});
```

ثم يمكنك تمرير جلسة الدفع إلى السمة `checkout` في الـ component:

```blade
<x-paddle-checkout :checkout="$checkout" class="w-full" />
```

ولضبط ارتفاع الـ component الخاص بالدفع المضمّن، يمكنك تمرير السمة `height` إلى الـ Blade component:

```blade
<x-paddle-checkout :checkout="$checkout" class="w-full" height="500" />
```

يرجى الاطلاع على [دليل الدفع المضمّن](https://developer.paddle.com/build/checkout/build-branded-inline-checkout) و[إعدادات الدفع المتاحة](https://developer.paddle.com/build/checkout/set-up-checkout-default-settings) من Paddle لمزيد من التفاصيل حول خيارات تخصيص الدفع المضمّن.

<a name="manually-rendering-an-inline-checkout"></a>
#### عمل render للدفع المضمّن يدويًا

يمكنك أيضًا عمل render للدفع المضمّن يدويًا دون استخدام الـ Blade components المضمّنة في Laravel. للبدء، أنشئ جلسة الدفع [كما في الأمثلة السابقة](#inline-checkout):

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $user->checkout('pri_34567')
        ->returnTo(route('dashboard'));

    return view('billing', ['checkout' => $checkout]);
});
```

بعد ذلك، يمكنك استخدام Paddle.js لتهيئة الدفع. في هذا المثال سنوضح ذلك باستخدام [Alpine.js](https://github.com/alpinejs/alpine)؛ ومع ذلك يمكنك تعديل هذا المثال ليناسب الـ frontend الذي تستخدمه:

```blade
<?php
$options = $checkout->options();

$options['settings']['frameTarget'] = 'paddle-checkout';
$options['settings']['frameInitialHeight'] = 366;
?>

<div class="paddle-checkout" x-data="{}" x-init="
    Paddle.Checkout.open(@json($options));
">
</div>
```

<a name="guest-checkouts"></a>
### دفع الزوار

قد تحتاج أحيانًا إلى إنشاء جلسة دفع لمستخدمين لا يحتاجون إلى حساب في تطبيقك. ولفعل ذلك، يمكنك استخدام الدالة `guest`:

```php
use Illuminate\Http\Request;
use Laravel\Paddle\Checkout;

Route::get('/buy', function (Request $request) {
    $checkout = Checkout::guest(['pri_34567'])
        ->returnTo(route('home'));

    return view('billing', ['checkout' => $checkout]);
});
```

ثم يمكنك تمرير جلسة الدفع إلى الـ Blade components الخاصة بـ[زر Paddle](#overlay-checkout) أو [الدفع المضمّن](#inline-checkout).

<a name="price-previews"></a>
## معاينة الأسعار

تتيح لك Paddle تخصيص الأسعار لكل عملة، أي إنها تتيح فعليًا ضبط أسعار مختلفة لبلدان مختلفة. ويتيح لك Cashier Paddle جلب كل هذه الأسعار باستخدام الدالة `previewPrices`. تقبل هذه الدالة معرّفات الأسعار التي تريد جلبها:

```php
use Laravel\Paddle\Cashier;

$prices = Cashier::previewPrices(['pri_123', 'pri_456']);
```

تُحدَّد العملة بحسب عنوان IP الخاص بالطلب (request)؛ ومع ذلك يمكنك اختياريًا تحديد بلد معيّن لجلب الأسعار الخاصة به:

```php
use Laravel\Paddle\Cashier;

$prices = Cashier::previewPrices(['pri_123', 'pri_456'], ['address' => [
    'country_code' => 'BE',
    'postal_code' => '1234',
]]);
```

وبعد جلب الأسعار يمكنك عرضها بالطريقة التي تريدها:

```blade
<ul>
    @foreach ($prices as $price)
        <li>{{ $price->product['name'] }} - {{ $price->total() }}</li>
    @endforeach
</ul>
```

ويمكنك أيضًا عرض السعر قبل الضريبة (subtotal) ومبلغ الضريبة كلًّا على حدة:

```blade
<ul>
    @foreach ($prices as $price)
        <li>{{ $price->product['name'] }} - {{ $price->subtotal() }} (+ {{ $price->tax() }} tax)</li>
    @endforeach
</ul>
```

لمزيد من المعلومات، [راجع توثيق الـ API الخاص بـ Paddle بشأن معاينة الأسعار](https://developer.paddle.com/api-reference/pricing-preview/preview-prices).

<a name="customer-price-previews"></a>
### معاينة الأسعار للعميل

إذا كان المستخدم عميلًا بالفعل وتريد عرض الأسعار المطبّقة عليه، فيمكنك ذلك بجلب الأسعار مباشرة من نسخة (instance) العميل:

```php
use App\Models\User;

$prices = User::find(1)->previewPrices(['pri_123', 'pri_456']);
```

داخليًا، سيستخدم Cashier معرّف العميل لدى المستخدم لجلب الأسعار بعملته. فمثلًا، سيرى المستخدم المقيم في الولايات المتحدة الأسعار بالدولار الأمريكي، بينما سيراها المستخدم في بلجيكا باليورو. وإذا لم يُعثر على عملة مطابقة، فستُستخدم العملة الافتراضية للمنتج. ويمكنك تخصيص جميع أسعار منتج أو خطة اشتراك في لوحة تحكم Paddle.

<a name="price-discounts"></a>
### الخصومات

يمكنك أيضًا اختيار عرض الأسعار بعد الخصم. عند استدعاء الدالة `previewPrices`، مرّر معرّف الخصم عبر الخيار `discount_id`:

```php
use Laravel\Paddle\Cashier;

$prices = Cashier::previewPrices(['pri_123', 'pri_456'], [
    'discount_id' => 'dsc_123'
]);
```

ثم اعرض الأسعار المحسوبة:

```blade
<ul>
    @foreach ($prices as $price)
        <li>{{ $price->product['name'] }} - {{ $price->total() }}</li>
    @endforeach
</ul>
```

<a name="customers"></a>
## العملاء

<a name="customer-defaults"></a>
### القيم الافتراضية للعميل

يتيح لك Cashier تعريف بعض القيم الافتراضية المفيدة لعملائك عند إنشاء جلسات الدفع. يتيح لك ضبط هذه القيم تعبئة البريد الإلكتروني للعميل واسمه مسبقًا، كي ينتقل مباشرة إلى جزء الدفع في أداة الدفع. ويمكنك ضبط هذه القيم الافتراضية بتجاوز (override) دوال الصنف (method) التالية في الـ model القابل للفوترة لديك:

```php
/**
 * Get the customer's name to associate with Paddle.
 */
public function paddleName(): string|null
{
    return $this->name;
}

/**
 * Get the customer's email address to associate with Paddle.
 */
public function paddleEmail(): string|null
{
    return $this->email;
}
```

ستُستخدم هذه القيم الافتراضية في كل إجراء في Cashier يولّد [جلسة دفع](#checkout-sessions).

<a name="retrieving-customers"></a>
### جلب العملاء

يمكنك جلب عميل بحسب معرّف عميل Paddle (Paddle Customer ID) باستخدام الدالة `Cashier::findBillable`. تُرجع هذه الدالة نسخة (instance) من الـ model القابل للفوترة:

```php
use Laravel\Paddle\Cashier;

$user = Cashier::findBillable($customerId);
```

<a name="creating-customers"></a>
### إنشاء العملاء

قد ترغب أحيانًا في إنشاء عميل في Paddle دون بدء اشتراك. ويمكنك تحقيق ذلك باستخدام الدالة `createAsCustomer`:

```php
$customer = $user->createAsCustomer();
```

تُرجَع نسخة (instance) من `Laravel\Paddle\Customer`. وبعد إنشاء العميل في Paddle، يمكنك بدء اشتراك في وقت لاحق. ويمكنك تمرير مصفوفة (array) `$options` اختيارية لتمرير أي [معاملات (parameter) إنشاء عميل إضافية يدعمها الـ API الخاص بـ Paddle](https://developer.paddle.com/api-reference/customers/create-customer):

```php
$customer = $user->createAsCustomer($options);
```

<a name="subscriptions"></a>
## الاشتراكات

<a name="creating-subscriptions"></a>
### إنشاء الاشتراكات

لإنشاء اشتراك، اجلب أولًا نسخة (instance) من الـ model القابل للفوترة من قاعدة بياناتك، وستكون عادةً نسخة من `App\Models\User`. وبعد جلب نسخة الـ model، يمكنك استخدام الدالة `subscribe` لإنشاء جلسة الدفع الخاصة بالـ model:

```php
use Illuminate\Http\Request;

Route::get('/user/subscribe', function (Request $request) {
    $checkout = $request->user()->subscribe($premium = 'pri_123', 'default')
        ->returnTo(route('home'));

    return view('billing', ['checkout' => $checkout]);
});
```

الوسيط (argument) الأول الممرَّر إلى الدالة `subscribe` هو السعر المحدد الذي يشترك فيه المستخدم، وينبغي أن تطابق قيمته معرّف السعر في Paddle. وتقبل الدالة `returnTo` رابطًا يُوجَّه إليه المستخدم عبر redirect بعد إتمامه الدفع بنجاح. أما الوسيط الثاني الممرَّر إلى الدالة `subscribe` فينبغي أن يكون «نوع» الاشتراك الداخلي. وإذا كان تطبيقك يقدّم اشتراكًا واحدًا فقط، فقد تسميه `default` أو `primary`. نوع الاشتراك هذا مخصص للاستخدام الداخلي في التطبيق فقط، ولا يُقصد عرضه للمستخدمين. كما ينبغي ألا يحتوي على مسافات، وألا يُغيَّر أبدًا بعد إنشاء الاشتراك.

ويمكنك أيضًا تمرير مصفوفة (array) من الـ metadata المخصص عن الاشتراك باستخدام الدالة `customData`:

```php
$checkout = $request->user()->subscribe($premium = 'pri_123', 'default')
    ->customData(['key' => 'value'])
    ->returnTo(route('home'));
```

وبعد إنشاء جلسة دفع للاشتراك، يمكن تمريرها إلى [Blade component](#overlay-checkout) المسمى `paddle-button` المضمّن مع Cashier Paddle:

```blade
<x-paddle-button :checkout="$checkout" class="px-8 py-4">
    Subscribe
</x-paddle-button>
```

بعد أن ينهي المستخدم عملية الدفع، سترسل Paddle webhook باسم `subscription_created`. سيستقبل Cashier هذا الـ webhook ويهيّئ الاشتراك لعميلك. ولضمان أن يستقبل تطبيقك جميع webhooks ويعالجها معالجة صحيحة، تأكد من أنك [ضبطت معالجة webhook](#handling-paddle-webhooks) ضبطًا صحيحًا.

<a name="checking-subscription-status"></a>
### التحقق من حالة الاشتراك

بعد أن يشترك المستخدم في تطبيقك، يمكنك التحقق من حالة اشتراكه باستخدام مجموعة من دوال الصنف (method) المريحة. أولًا، تُرجع الدالة `subscribed` القيمة `true` إذا كان للمستخدم اشتراك صالح، حتى لو كان الاشتراك حاليًا ضمن فترته التجريبية:

```php
if ($user->subscribed()) {
    // ...
}
```

وإذا كان تطبيقك يقدّم عدة اشتراكات، فيمكنك تحديد الاشتراك عند استدعاء الدالة `subscribed`:

```php
if ($user->subscribed('default')) {
    // ...
}
```

كما أن الدالة `subscribed` مرشّحة ممتازة لاستخدامها في [route middleware](/docs/{{version}}/middleware)، فتتيح لك تصفية الوصول إلى الـ routes والـ controllers بحسب حالة اشتراك المستخدم:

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
        if ($request->user() && ! $request->user()->subscribed()) {
            // This user is not a paying customer...
            return redirect('/billing');
        }

        return $next($request);
    }
}
```

وإذا أردت معرفة ما إذا كان المستخدم لا يزال ضمن فترته التجريبية، فيمكنك استخدام الدالة `onTrial`. قد تفيد هذه الدالة في تحديد ما إذا كان ينبغي عرض تحذير للمستخدم بأنه لا يزال في فترته التجريبية:

```php
if ($user->subscription()->onTrial()) {
    // ...
}
```

ويمكن استخدام الدالة `subscribedToPrice` لمعرفة ما إذا كان المستخدم مشتركًا في خطة معيّنة بحسب معرّف سعر Paddle المعطى. في هذا المثال، سنحدد ما إذا كان اشتراك المستخدم `default` نشطًا على السعر الشهري:

```php
if ($user->subscribedToPrice($monthly = 'pri_123', 'default')) {
    // ...
}
```

ويمكن استخدام الدالة `recurring` لمعرفة ما إذا كان لدى المستخدم حاليًا اشتراك نشط، ولم يعد ضمن فترته التجريبية ولا ضمن فترة السماح:

```php
if ($user->subscription()->recurring()) {
    // ...
}
```

<a name="canceled-subscription-status"></a>
#### حالة الاشتراك الملغى

لمعرفة ما إذا كان المستخدم مشتركًا نشطًا في السابق لكنه ألغى اشتراكه، يمكنك استخدام الدالة `canceled`:

```php
if ($user->subscription()->canceled()) {
    // ...
}
```

ويمكنك أيضًا معرفة ما إذا كان المستخدم قد ألغى اشتراكه لكنه لا يزال ضمن «فترة السماح» حتى ينتهي الاشتراك تمامًا. فمثلًا، إذا ألغى مستخدم في 5 مارس اشتراكًا كان مقررًا أصلًا أن ينتهي في 10 مارس، فإن المستخدم يكون ضمن «فترة السماح» حتى 10 مارس. وإضافةً إلى ذلك، ستظل الدالة `subscribed` تُرجع `true` خلال هذه الفترة:

```php
if ($user->subscription()->onGracePeriod()) {
    // ...
}
```

<a name="past-due-status"></a>
#### حالة التأخر في السداد

إذا فشلت دفعة اشتراك، فسيوسَم الاشتراك بالحالة `past_due`. وعندما يكون اشتراكك في هذه الحالة (state) فلن يكون نشطًا إلى أن يحدّث العميل معلومات الدفع. ويمكنك معرفة ما إذا كان الاشتراك متأخرًا في السداد باستخدام الدالة `pastDue` على نسخة (instance) الاشتراك:

```php
if ($user->subscription()->pastDue()) {
    // ...
}
```

وعندما يكون الاشتراك متأخرًا في السداد، ينبغي لك توجيه المستخدم إلى [تحديث معلومات الدفع](#updating-payment-information).

وإذا أردت أن تبقى الاشتراكات صالحة حتى وهي في الحالة `past_due`، فيمكنك استخدام الدالة `keepPastDueSubscriptionsActive` التي يوفرها Cashier. وعادةً ما ينبغي استدعاء هذه الدالة في الدالة `register` من `AppServiceProvider`:

```php
use Laravel\Paddle\Cashier;

/**
 * Register any application services.
 */
public function register(): void
{
    Cashier::keepPastDueSubscriptionsActive();
}
```

> [!WARNING]
> عندما يكون الاشتراك في الحالة `past_due`، لا يمكن تغييره إلى أن تُحدَّث معلومات الدفع. لذلك سترمي الدالتان `swap` و`updateQuantity` استثناءً (exception) عندما يكون الاشتراك في الحالة `past_due`.

<a name="subscription-scopes"></a>
#### الـ scopes الخاصة بالاشتراك

معظم حالات (state) الاشتراك متاحة أيضًا بوصفها query scopes، بحيث يمكنك بسهولة تنفيذ query على قاعدة بياناتك لجلب الاشتراكات التي هي في حالة معيّنة:

```php
// Get all valid subscriptions...
$subscriptions = Subscription::query()->valid()->get();

// Get all of the canceled subscriptions for a user...
$subscriptions = $user->subscriptions()->canceled()->get();
```

وفيما يلي القائمة الكاملة بالـ scopes المتاحة:

```php
Subscription::query()->valid();
Subscription::query()->onTrial();
Subscription::query()->expiredTrial();
Subscription::query()->notOnTrial();
Subscription::query()->active();
Subscription::query()->recurring();
Subscription::query()->pastDue();
Subscription::query()->paused();
Subscription::query()->notPaused();
Subscription::query()->onPausedGracePeriod();
Subscription::query()->notOnPausedGracePeriod();
Subscription::query()->canceled();
Subscription::query()->notCanceled();
Subscription::query()->onGracePeriod();
Subscription::query()->notOnGracePeriod();
```

<a name="subscription-single-charges"></a>
### عمليات الدفع الفردية على الاشتراك

تتيح لك عمليات الدفع الفردية على الاشتراك محاسبة المشتركين برسم لمرة واحدة فوق اشتراكاتهم. يجب أن تمرر معرّف سعر واحدًا أو عدة معرّفات عند استدعاء الدالة `charge`:

```php
// Charge a single price...
$response = $user->subscription()->charge('pri_123');

// Charge multiple prices at once...
$response = $user->subscription()->charge(['pri_123', 'pri_456']);
```

لن تحاسب الدالة `charge` العميل فعليًا إلا عند فترة الفوترة التالية لاشتراكه. وإذا أردت محاسبة العميل فورًا، فيمكنك استخدام الدالة `chargeAndInvoice` بدلًا منها:

```php
$response = $user->subscription()->chargeAndInvoice('pri_123');
```

<a name="updating-payment-information"></a>
### تحديث معلومات الدفع

تحفظ Paddle دائمًا طريقة دفع لكل اشتراك. وإذا أردت تحديث طريقة الدفع الافتراضية لاشتراك ما، فينبغي لك أن تعمل redirect لعميلك إلى صفحة تحديث طريقة الدفع التي تستضيفها Paddle، باستخدام الدالة `redirectToUpdatePaymentMethod` على الـ model الخاص بالاشتراك:

```php
use Illuminate\Http\Request;

Route::get('/update-payment-method', function (Request $request) {
    $user = $request->user();

    return $user->subscription()->redirectToUpdatePaymentMethod();
});
```

وعندما ينهي المستخدم تحديث معلوماته، سترسل Paddle webhook باسم `subscription_updated` وستُحدَّث تفاصيل الاشتراك في قاعدة بيانات تطبيقك.

<a name="changing-plans"></a>
### تغيير الخطط

بعد أن يشترك المستخدم في تطبيقك، قد يرغب أحيانًا في التحول إلى خطة اشتراك جديدة. ولتحديث خطة اشتراك المستخدم، ينبغي لك تمرير معرّف سعر Paddle إلى الدالة `swap` في الاشتراك:

```php
use App\Models\User;

$user = User::find(1);

$user->subscription()->swap($premium = 'pri_456');
```

وإذا أردت تبديل الخطط وإصدار فاتورة للمستخدم فورًا بدلًا من انتظار دورة الفوترة التالية، فيمكنك استخدام الدالة `swapAndInvoice`:

```php
$user = User::find(1);

$user->subscription()->swapAndInvoice($premium = 'pri_456');
```

<a name="prorations"></a>
#### التوزيع النسبي للرسوم (Prorations)

افتراضيًا، توزّع Paddle الرسوم توزيعًا نسبيًا (prorate) عند التبديل بين الخطط. ويمكن استخدام الدالة `noProrate` لتحديث الاشتراكات دون توزيع الرسوم نسبيًا:

```php
$user->subscription('default')->noProrate()->swap($premium = 'pri_456');
```

وإذا أردت تعطيل التوزيع النسبي وإصدار فواتير للعملاء فورًا، فيمكنك استخدام الدالة `swapAndInvoice` مع `noProrate`:

```php
$user->subscription('default')->noProrate()->swapAndInvoice($premium = 'pri_456');
```

أو، لعدم محاسبة عميلك على تغيير الاشتراك، يمكنك استخدام الدالة `doNotBill`:

```php
$user->subscription('default')->doNotBill()->swap($premium = 'pri_456');
```

لمزيد من المعلومات عن سياسات التوزيع النسبي في Paddle، راجع [توثيق التوزيع النسبي](https://developer.paddle.com/concepts/subscriptions/proration) لدى Paddle.

<a name="subscription-quantity"></a>
### كمية الاشتراك

تتأثر الاشتراكات أحيانًا بـ«الكمية». فمثلًا، قد يتقاضى تطبيق لإدارة المشاريع 10 دولارات شهريًا عن كل مشروع. ولزيادة كمية اشتراكك أو إنقاصها بسهولة، استخدم الدالتين `incrementQuantity` و`decrementQuantity`:

```php
$user = User::find(1);

$user->subscription()->incrementQuantity();

// Add five to the subscription's current quantity...
$user->subscription()->incrementQuantity(5);

$user->subscription()->decrementQuantity();

// Subtract five from the subscription's current quantity...
$user->subscription()->decrementQuantity(5);
```

وبدلًا من ذلك، يمكنك ضبط كمية محددة باستخدام الدالة `updateQuantity`:

```php
$user->subscription()->updateQuantity(10);
```

ويمكن استخدام الدالة `noProrate` لتحديث كمية الاشتراك دون توزيع الرسوم نسبيًا:

```php
$user->subscription()->noProrate()->updateQuantity(10);
```

<a name="quantities-for-subscription-with-multiple-products"></a>
#### كميات الاشتراكات متعددة المنتجات

إذا كان اشتراكك [اشتراكًا متعدد المنتجات](#subscriptions-with-multiple-products)، فينبغي لك تمرير معرّف السعر الذي تريد زيادة كميته أو إنقاصها وسيطًا (argument) ثانيًا إلى دالتَي الزيادة / الإنقاص:

```php
$user->subscription()->incrementQuantity(1, 'price_chat');
```

<a name="subscriptions-with-multiple-products"></a>
### الاشتراكات متعددة المنتجات

تتيح لك [الاشتراكات متعددة المنتجات](https://developer.paddle.com/build/subscriptions/add-remove-products-prices-addons) إسناد عدة منتجات فوترة إلى اشتراك واحد. فمثلًا، تخيّل أنك تبني تطبيق «مكتب مساعدة» (helpdesk) لخدمة العملاء، سعر اشتراكه الأساسي 10 دولارات شهريًا، لكنه يقدّم منتجًا إضافيًا للدردشة المباشرة مقابل 15 دولارًا إضافية شهريًا.

عند إنشاء جلسات دفع للاشتراكات، يمكنك تحديد عدة منتجات لاشتراك معيّن بتمرير مصفوفة (array) من الأسعار وسيطًا (argument) أول إلى الدالة `subscribe`:

```php
use Illuminate\Http\Request;

Route::post('/user/subscribe', function (Request $request) {
    $checkout = $request->user()->subscribe([
        'price_monthly',
        'price_chat',
    ]);

    return view('billing', ['checkout' => $checkout]);
});
```

في المثال أعلاه، سيكون للعميل سعران مرتبطان باشتراكه `default`. وسيُحاسَب على كلا السعرين عند فترة الفوترة الخاصة بكل منهما. وعند الحاجة، يمكنك تمرير مصفوفة ترابطية (associative array) من أزواج مفتاح / قيمة لتحديد كمية معيّنة لكل سعر:

```php
$user = User::find(1);

$checkout = $user->subscribe(['price_monthly', 'price_chat' => 5]);
```

وإذا أردت إضافة سعر آخر إلى اشتراك قائم، فعليك استخدام الدالة `swap` في الاشتراك. وعند استدعاء الدالة `swap`، ينبغي أن تضمّن أيضًا الأسعار والكميات الحالية للاشتراك:

```php
$user = User::find(1);

$user->subscription()->swap(['price_chat', 'price_original' => 2]);
```

سيضيف المثال أعلاه السعر الجديد، لكن العميل لن يُحاسَب عليه إلا في دورة الفوترة التالية. وإذا أردت محاسبة العميل فورًا، فيمكنك استخدام الدالة `swapAndInvoice`:

```php
$user->subscription()->swapAndInvoice(['price_chat', 'price_original' => 2]);
```

ويمكنك إزالة أسعار من الاشتراكات باستخدام الدالة `swap` مع حذف السعر الذي تريد إزالته:

```php
$user->subscription()->swap(['price_original' => 2]);
```

> [!WARNING]
> لا يمكنك إزالة آخر سعر في الاشتراك. وبدلًا من ذلك، ينبغي لك ببساطة إلغاء الاشتراك.

<a name="multiple-subscriptions"></a>
### الاشتراكات المتعددة

تتيح Paddle لعملائك أن يكون لديهم عدة اشتراكات في وقت واحد. فمثلًا، قد تدير ناديًا رياضيًا يقدّم اشتراكًا في السباحة واشتراكًا في رفع الأثقال، ولكل اشتراك سعر مختلف. وبالطبع ينبغي أن يتمكن العملاء من الاشتراك في إحدى الخطتين أو في كلتيهما.

عندما ينشئ تطبيقك الاشتراكات، يمكنك تمرير نوع الاشتراك إلى الدالة `subscribe` وسيطًا (argument) ثانيًا. ويمكن أن يكون النوع أي سلسلة نصية (string) تمثّل نوع الاشتراك الذي يبدؤه المستخدم:

```php
use Illuminate\Http\Request;

Route::post('/swimming/subscribe', function (Request $request) {
    $checkout = $request->user()->subscribe($swimmingMonthly = 'pri_123', 'swimming');

    return view('billing', ['checkout' => $checkout]);
});
```

في هذا المثال، بدأنا للعميل اشتراكًا شهريًا في السباحة. لكنه قد يرغب في التحول إلى اشتراك سنوي في وقت لاحق. وعند تعديل اشتراك العميل، يمكننا ببساطة تبديل السعر في الاشتراك `swimming`:

```php
$user->subscription('swimming')->swap($swimmingYearly = 'pri_456');
```

وبالطبع، يمكنك أيضًا إلغاء الاشتراك كليًا:

```php
$user->subscription('swimming')->cancel();
```

<a name="pausing-subscriptions"></a>
### إيقاف الاشتراكات مؤقتًا

لإيقاف اشتراك مؤقتًا، استدعِ الدالة `pause` على اشتراك المستخدم:

```php
$user->subscription()->pause();
```

عند إيقاف اشتراك مؤقتًا، سيضبط Cashier تلقائيًا العمود `paused_at` في قاعدة بياناتك. يُستخدم هذا العمود لتحديد متى تبدأ الدالة `paused` بإرجاع `true`. فمثلًا، إذا أوقف عميل اشتراكًا مؤقتًا في 1 مارس، بينما لم يكن من المقرر أن يتجدد الاشتراك حتى 5 مارس، فستستمر الدالة `paused` في إرجاع `false` حتى 5 مارس. وذلك لأنه يُسمح للمستخدم عادةً بمواصلة استخدام التطبيق حتى نهاية دورة الفوترة.

افتراضيًا، يحدث الإيقاف المؤقت عند فترة الفوترة التالية، ليتمكن العميل من استخدام ما تبقى من المدة التي دفع ثمنها. وإذا أردت إيقاف اشتراك مؤقتًا على الفور، فيمكنك استخدام الدالة `pauseNow`:

```php
$user->subscription()->pauseNow();
```

وباستخدام الدالة `pauseUntil` يمكنك إيقاف الاشتراك مؤقتًا حتى لحظة زمنية محددة:

```php
$user->subscription()->pauseUntil(now()->plus(months: 1));
```

أو يمكنك استخدام الدالة `pauseNowUntil` لإيقاف الاشتراك مؤقتًا على الفور حتى نقطة زمنية معينة:

```php
$user->subscription()->pauseNowUntil(now()->plus(months: 1));
```

ويمكنك معرفة ما إذا كان المستخدم قد أوقف اشتراكه مؤقتًا لكنه لا يزال ضمن «فترة السماح» باستخدام الدالة `onPausedGracePeriod`:

```php
if ($user->subscription()->onPausedGracePeriod()) {
    // ...
}
```

ولاستئناف اشتراك موقوف مؤقتًا، يمكنك استدعاء الدالة `resume` على الاشتراك:

```php
$user->subscription()->resume();
```

> [!WARNING]
> لا يمكن تعديل الاشتراك وهو موقوف مؤقتًا. وإذا أردت التحول إلى خطة مختلفة أو تحديث الكميات، فعليك أولًا استئناف الاشتراك.

<a name="canceling-subscriptions"></a>
### إلغاء الاشتراكات

لإلغاء اشتراك، استدعِ الدالة `cancel` على اشتراك المستخدم:

```php
$user->subscription()->cancel();
```

عند إلغاء اشتراك، سيضبط Cashier تلقائيًا العمود `ends_at` في قاعدة بياناتك. يُستخدم هذا العمود لتحديد متى تبدأ الدالة `subscribed` بإرجاع `false`. فمثلًا، إذا ألغى عميل اشتراكًا في 1 مارس، بينما لم يكن من المقرر أن ينتهي الاشتراك حتى 5 مارس، فستستمر الدالة `subscribed` في إرجاع `true` حتى 5 مارس. ويحدث ذلك لأنه يُسمح للمستخدم عادةً بمواصلة استخدام التطبيق حتى نهاية دورة الفوترة.

ويمكنك معرفة ما إذا كان المستخدم قد ألغى اشتراكه لكنه لا يزال ضمن «فترة السماح» باستخدام الدالة `onGracePeriod`:

```php
if ($user->subscription()->onGracePeriod()) {
    // ...
}
```

وإذا أردت إلغاء اشتراك فورًا، فيمكنك استدعاء الدالة `cancelNow` على الاشتراك:

```php
$user->subscription()->cancelNow();
```

ولمنع إلغاء اشتراك في فترة السماح، يمكنك استدعاء الدالة `stopCancelation`:

```php
$user->subscription()->stopCancelation();
```

> [!WARNING]
> لا يمكن استئناف اشتراكات Paddle بعد إلغائها. وإذا رغب عميلك في استئناف اشتراكه، فسيتعين عليه إنشاء اشتراك جديد.

<a name="subscription-trials"></a>
## الفترات التجريبية للاشتراكات

<a name="with-payment-method-up-front"></a>
### مع طلب طريقة الدفع مسبقًا

إذا أردت تقديم فترات تجريبية لعملائك مع جمع معلومات طريقة الدفع مسبقًا، فينبغي لك تحديد مدة تجريبية في لوحة تحكم Paddle للسعر الذي يشترك فيه عميلك. ثم ابدأ جلسة الدفع كالمعتاد:

```php
use Illuminate\Http\Request;

Route::get('/user/subscribe', function (Request $request) {
    $checkout = $request->user()
        ->subscribe('pri_monthly')
        ->returnTo(route('home'));

    return view('billing', ['checkout' => $checkout]);
});
```

عندما يستقبل تطبيقك الحدث `subscription_created`، سيضبط Cashier تاريخ انتهاء الفترة التجريبية في سجل الاشتراك داخل قاعدة بيانات تطبيقك، كما سيوجّه Paddle إلى ألّا تبدأ محاسبة العميل إلا بعد هذا التاريخ.

> [!WARNING]
> إذا لم يُلغَ اشتراك العميل قبل تاريخ انتهاء الفترة التجريبية، فسيُحاسَب فور انتهائها، لذا احرص على إبلاغ مستخدميك بتاريخ انتهاء فترتهم التجريبية.

يمكنك معرفة ما إذا كان المستخدم ضمن فترته التجريبية باستخدام الدالة `onTrial` في نسخة (instance) المستخدم:

```php
if ($user->onTrial()) {
    // ...
}
```

ولمعرفة ما إذا كانت فترة تجريبية قائمة قد انتهت، يمكنك استخدام الدالة `hasExpiredTrial`:

```php
if ($user->hasExpiredTrial()) {
    // ...
}
```

ولمعرفة ما إذا كان المستخدم في فترة تجريبية لنوع اشتراك معيّن، يمكنك تمرير النوع إلى الدالة `onTrial` أو `hasExpiredTrial`:

```php
if ($user->onTrial('default')) {
    // ...
}

if ($user->hasExpiredTrial('default')) {
    // ...
}
```

<a name="without-payment-method-up-front"></a>
### دون طلب طريقة الدفع مسبقًا

إذا أردت تقديم فترات تجريبية دون جمع معلومات طريقة دفع المستخدم مسبقًا، فيمكنك ضبط العمود `trial_ends_at` في سجل العميل المرتبط بالمستخدم على تاريخ انتهاء الفترة التجريبية الذي تريده. ويتم ذلك عادةً أثناء تسجيل المستخدم:

```php
use App\Models\User;

$user = User::create([
    // ...
]);

$user->createAsCustomer([
    'trial_ends_at' => now()->plus(days: 10)
]);
```

يسمي Cashier هذا النوع من الفترات التجريبية «فترة تجريبية عامة» (generic trial)، لأنها غير مرتبطة بأي اشتراك قائم. وستُرجع الدالة `onTrial` في نسخة (instance) `User` القيمة `true` إذا لم يتجاوز التاريخ الحالي قيمة `trial_ends_at`:

```php
if ($user->onTrial()) {
    // User is within their trial period...
}
```

وعندما تصبح جاهزًا لإنشاء اشتراك فعلي للمستخدم، يمكنك استخدام الدالة `subscribe` كالمعتاد:

```php
use Illuminate\Http\Request;

Route::get('/user/subscribe', function (Request $request) {
    $checkout = $request->user()
        ->subscribe('pri_monthly')
        ->returnTo(route('home'));

    return view('billing', ['checkout' => $checkout]);
});
```

ولجلب تاريخ انتهاء الفترة التجريبية للمستخدم، يمكنك استخدام الدالة `trialEndsAt`. تُرجع هذه الدالة نسخة تاريخ من Carbon إذا كان المستخدم في فترة تجريبية، أو `null` إذا لم يكن. ويمكنك أيضًا تمرير معامل (parameter) اختياري لنوع الاشتراك إذا أردت جلب تاريخ انتهاء الفترة التجريبية لاشتراك محدد غير الاشتراك الافتراضي:

```php
if ($user->onTrial('default')) {
    $trialEndsAt = $user->trialEndsAt();
}
```

ويمكنك استخدام الدالة `onGenericTrial` إذا أردت أن تعرف تحديدًا أن المستخدم ضمن فترته التجريبية «العامة» ولم ينشئ اشتراكًا فعليًا بعد:

```php
if ($user->onGenericTrial()) {
    // User is within their "generic" trial period...
}
```

<a name="extend-or-activate-a-trial"></a>
### تمديد الفترة التجريبية أو تفعيلها

يمكنك تمديد فترة تجريبية قائمة في اشتراك باستدعاء الدالة `extendTrial` وتحديد اللحظة الزمنية التي ينبغي أن تنتهي عندها الفترة التجريبية:

```php
$user->subscription()->extendTrial(now()->plus(days: 5));
```

أو يمكنك تفعيل اشتراك فورًا بإنهاء فترته التجريبية عبر استدعاء الدالة `activate` على الاشتراك:

```php
$user->subscription()->activate();
```

<a name="handling-paddle-webhooks"></a>
## معالجة webhooks الخاصة بـ Paddle

تستطيع Paddle إبلاغ تطبيقك بمجموعة متنوعة من الأحداث (event) عبر webhooks. افتراضيًا، يسجّل الـ service provider الخاص بـ Cashier route يشير إلى الـ controller المخصص لمعالجة webhooks فيه. ويعالج هذا الـ controller جميع طلبات (request) webhook الواردة.

افتراضيًا، سيعالج هذا الـ controller تلقائيًا إلغاء الاشتراكات التي كثرت فيها عمليات المحاسبة الفاشلة، وتحديثات الاشتراكات، وتغييرات طريقة الدفع؛ ومع ذلك، كما سنرى بعد قليل، يمكنك توسيع هذا الـ controller لمعالجة أي حدث webhook من Paddle تريده.

ولضمان قدرة تطبيقك على معالجة webhooks الخاصة بـ Paddle، احرص على [ضبط رابط webhook في لوحة تحكم Paddle](https://vendors.paddle.com/notifications-v2). افتراضيًا يستجيب الـ controller المخصص لـ webhooks في Cashier لمسار الرابط `/paddle/webhook`. وفيما يلي القائمة الكاملة بجميع webhooks التي ينبغي لك تفعيلها في لوحة تحكم Paddle:

- Customer Updated
- Transaction Completed
- Transaction Updated
- Subscription Created
- Subscription Updated
- Subscription Paused
- Subscription Canceled

> [!WARNING]
> احرص على حماية الطلبات الواردة باستخدام الـ middleware المضمّن في Cashier الخاص بـ[التحقق من توقيع webhook](/docs/{{version}}/cashier-paddle#verifying-webhook-signatures).

<a name="webhooks-csrf-protection"></a>
#### الـ webhooks وحماية CSRF

بما أن webhooks الخاصة بـ Paddle يجب أن تتجاوز [الحماية من CSRF](/docs/{{version}}/csrf) في Laravel، فينبغي أن تتأكد من أن Laravel لا يحاول التحقق من الـ token الخاص بـ CSRF للـ webhooks الواردة من Paddle. ولتحقيق ذلك، ينبغي لك استثناء `paddle/*` من الحماية من CSRF في ملف `bootstrap/app.php` الخاص بتطبيقك:

```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->preventRequestForgery(except: [
        'paddle/*',
    ]);
})
```

<a name="webhooks-local-development"></a>
#### الـ webhooks والتطوير المحلي

كي تتمكن Paddle من إرسال webhooks إلى تطبيقك أثناء التطوير المحلي، ستحتاج إلى إتاحة تطبيقك عبر خدمة مشاركة المواقع مثل [Ngrok](https://ngrok.com/) أو [Expose](https://expose.dev/docs/introduction). وإذا كنت تطوّر تطبيقك محليًا باستخدام [Laravel Sail](/docs/{{version}}/sail)، فيمكنك استخدام [أمر مشاركة الموقع](/docs/{{version}}/sail#sharing-your-site) في Sail.

<a name="defining-webhook-event-handlers"></a>
### تعريف معالجات أحداث webhook

يعالج Cashier تلقائيًا إلغاء الاشتراك عند فشل المحاسبة، وغير ذلك من webhooks الشائعة في Paddle. ومع ذلك، إذا كانت لديك أحداث (event) webhook إضافية تريد معالجتها، فيمكنك ذلك بالاستماع إلى الأحداث التالية التي يعمل Cashier dispatch لها:

- `Laravel\Paddle\Events\WebhookReceived`
- `Laravel\Paddle\Events\WebhookHandled`

يحتوي كلا الحدثين على الـ payload الكامل لـ webhook من Paddle. فمثلًا، إذا أردت معالجة webhook المسمى `transaction.billed`، فيمكنك تسجيل [listener](/docs/{{version}}/events#defining-listeners) يعالج الحدث:

```php
<?php

namespace App\Listeners;

use Laravel\Paddle\Events\WebhookReceived;

class PaddleEventListener
{
    /**
     * Handle received Paddle webhooks.
     */
    public function handle(WebhookReceived $event): void
    {
        if ($event->payload['event_type'] === 'transaction.billed') {
            // Handle the incoming event...
        }
    }
}
```

كما يطلق Cashier أحداثًا مخصصة لنوع webhook المستقبَل. وإضافةً إلى الـ payload الكامل القادم من Paddle، تحتوي هذه الأحداث على الـ models ذات الصلة التي استُخدمت في معالجة webhook، مثل الـ model القابل للفوترة أو الاشتراك أو الإيصال:

<div class="content-list" markdown="1">

- `Laravel\Paddle\Events\CustomerUpdated`
- `Laravel\Paddle\Events\TransactionCompleted`
- `Laravel\Paddle\Events\TransactionUpdated`
- `Laravel\Paddle\Events\SubscriptionCreated`
- `Laravel\Paddle\Events\SubscriptionUpdated`
- `Laravel\Paddle\Events\SubscriptionPaused`
- `Laravel\Paddle\Events\SubscriptionCanceled`

</div>

ويمكنك أيضًا تجاوز الـ route الافتراضي المضمّن الخاص بـ webhook بتعريف متغير البيئة `CASHIER_WEBHOOK` في ملف `.env` الخاص بتطبيقك. ينبغي أن تكون قيمته الرابط الكامل للـ route الخاص بـ webhook لديك، وأن تطابق الرابط المضبوط في لوحة تحكم Paddle:

```ini
CASHIER_WEBHOOK=https://example.com/my-paddle-webhook-url
```

<a name="verifying-webhook-signatures"></a>
### التحقق من توقيعات webhook

لتأمين webhooks الخاصة بك، يمكنك استخدام [توقيعات webhook في Paddle](https://developer.paddle.com/webhooks/signature-verification). وللتسهيل، يتضمن Cashier تلقائيًا middleware يتحقق من صحة طلب (request) webhook الوارد من Paddle.

ولتفعيل التحقق من webhook، تأكد من تعريف متغير البيئة `PADDLE_WEBHOOK_SECRET` في ملف `.env` الخاص بتطبيقك. ويمكنك جلب السر الخاص بـ webhook من لوحة تحكم حسابك في Paddle.

<a name="single-charges"></a>
## عمليات الدفع الفردية

<a name="charging-for-products"></a>
### المحاسبة على المنتجات

إذا أردت بدء عملية شراء منتج لعميل، فيمكنك استخدام الدالة `checkout` على نسخة (instance) من الـ model القابل للفوترة لتوليد جلسة دفع لعملية الشراء. تقبل الدالة `checkout` معرّف سعر واحدًا أو عدة معرّفات. وعند الحاجة، يمكن استخدام مصفوفة ترابطية (associative array) لتحديد كمية المنتج المشترى:

```php
use Illuminate\Http\Request;

Route::get('/buy', function (Request $request) {
    $checkout = $request->user()->checkout(['pri_tshirt', 'pri_socks' => 5]);

    return view('buy', ['checkout' => $checkout]);
});
```

وبعد توليد جلسة الدفع، يمكنك استخدام [Blade component](#overlay-checkout) المسمى `paddle-button` الذي يوفره Cashier، ليتمكن المستخدم من عرض أداة الدفع في Paddle وإتمام الشراء:

```blade
<x-paddle-button :checkout="$checkout" class="px-8 py-4">
    Buy
</x-paddle-button>
```

لجلسة الدفع دالة باسم `customData`، تتيح لك تمرير أي بيانات مخصصة تريدها إلى عملية إنشاء المعاملة المرتبطة بها. راجع [توثيق Paddle](https://developer.paddle.com/build/transactions/custom-data) لمعرفة المزيد عن الخيارات المتاحة لك عند تمرير بيانات مخصصة:

```php
$checkout = $user->checkout('pri_tshirt')
    ->customData([
        'custom_option' => $value,
    ]);
```

<a name="refunding-transactions"></a>
### ردّ مبالغ المعاملات

عند ردّ مبالغ المعاملات، يُعاد المبلغ إلى طريقة الدفع الخاصة بعميلك التي استُخدمت وقت الشراء. وإذا احتجت إلى ردّ مبلغ عملية شراء في Paddle، فيمكنك استخدام الدالة `refund` على الـ model المسمى `Cashier\Paddle\Transaction`. تقبل هذه الدالة سبب ردّ المبلغ وسيطًا (argument) أول، ثم معرّف سعر واحدًا أو أكثر لردّ مبلغه مع مبالغ اختيارية في مصفوفة ترابطية (associative array). ويمكنك جلب معاملات model معيّن قابل للفوترة باستخدام الدالة `transactions`.

فمثلًا، تخيّل أننا نريد ردّ مبلغ معاملة محددة للسعرين `pri_123` و`pri_456`. نريد ردّ مبلغ `pri_123` كاملًا، ودولارين فقط من مبلغ `pri_456`:

```php
use App\Models\User;

$user = User::find(1);

$transaction = $user->transactions()->first();

$response = $transaction->refund('Accidental charge', [
    'pri_123', // Fully refund this price...
    'pri_456' => 200, // Only partially refund this price...
]);
```

يردّ المثال أعلاه مبالغ بنود محددة في المعاملة. وإذا أردت ردّ مبلغ المعاملة بأكمله، فما عليك سوى تمرير سبب:

```php
$response = $transaction->refund('Accidental charge');
```

لمزيد من المعلومات عن ردّ المبالغ، راجع [توثيق ردّ المبالغ لدى Paddle](https://developer.paddle.com/build/transactions/create-transaction-adjustments).

> [!WARNING]
> يجب أن توافق Paddle دائمًا على عمليات ردّ المبالغ قبل معالجتها بالكامل.

<a name="crediting-transactions"></a>
### إضافة رصيد للمعاملات

كما في ردّ المبالغ، يمكنك أيضًا إضافة رصيد (credit) للمعاملات. تضيف هذه العملية الأموال إلى رصيد العميل كي يمكن استخدامها في مشتريات لاحقة. ولا يمكن إضافة رصيد إلا للمعاملات المحصّلة يدويًا، لا للمعاملات المحصّلة تلقائيًا (مثل الاشتراكات)، لأن Paddle تتولى أرصدة الاشتراكات تلقائيًا:

```php
$transaction = $user->transactions()->first();

// Credit a specific line item fully...
$response = $transaction->credit('Compensation', 'pri_123');
```

لمزيد من المعلومات، [راجع توثيق Paddle عن إضافة الرصيد](https://developer.paddle.com/build/transactions/create-transaction-adjustments).

> [!WARNING]
> لا يمكن تطبيق الأرصدة إلا على المعاملات المحصّلة يدويًا. أما المعاملات المحصّلة تلقائيًا فتضيف Paddle الرصيد إليها بنفسها.

<a name="transactions"></a>
## المعاملات

يمكنك بسهولة جلب مصفوفة (array) من معاملات الـ model القابل للفوترة عبر الخاصية `transactions`:

```php
use App\Models\User;

$user = User::find(1);

$transactions = $user->transactions;
```

تمثّل المعاملات المدفوعات مقابل منتجاتك ومشترياتك، وترافقها فواتير. ولا تُخزَّن في قاعدة بيانات تطبيقك إلا المعاملات المكتملة.

عند عرض معاملات عميل، يمكنك استخدام دوال الصنف (method) المتاحة في نسخة (instance) المعاملة لعرض معلومات الدفع ذات الصلة. فمثلًا، قد ترغب في عرض كل معاملة في جدول، بحيث يستطيع المستخدم تنزيل أي فاتورة بسهولة:

```html
<table>
    @foreach ($transactions as $transaction)
        <tr>
            <td>{{ $transaction->billed_at->toFormattedDateString() }}</td>
            <td>{{ $transaction->total() }}</td>
            <td>{{ $transaction->tax() }}</td>
            <td><a href="{{ route('download-invoice', $transaction->id) }}" target="_blank">Download</a></td>
        </tr>
    @endforeach
</table>
```

وقد يبدو الـ route المسمى `download-invoice` كما يلي:

```php
use Illuminate\Http\Request;
use Laravel\Paddle\Transaction;

Route::get('/download-invoice/{transaction}', function (Request $request, Transaction $transaction) {
    return $transaction->redirectToInvoicePdf();
})->name('download-invoice');
```

<a name="past-and-upcoming-payments"></a>
### المدفوعات السابقة والقادمة

يمكنك استخدام الدالتين `lastPayment` و`nextPayment` لجلب مدفوعات العميل السابقة أو القادمة في الاشتراكات المتكررة وعرضها:

```php
use App\Models\User;

$user = User::find(1);

$subscription = $user->subscription();

$lastPayment = $subscription->lastPayment();
$nextPayment = $subscription->nextPayment();
```

تُرجع كلتا الدالتين نسخة (instance) من `Laravel\Paddle\Payment`؛ غير أن `lastPayment` تُرجع `null` عندما لا تكون المعاملات قد تزامنت بعد عبر webhooks، بينما تُرجع `nextPayment` القيمة `null` عندما تنتهي دورة الفوترة (مثلًا عندما يُلغى الاشتراك):

```blade
Next payment: {{ $nextPayment->amount() }} due on {{ $nextPayment->date()->format('d/m/Y') }}
```

<a name="testing"></a>
## الاختبار

أثناء الاختبار، ينبغي لك اختبار مسار الفوترة يدويًا للتأكد من أن تكاملك يعمل كما هو متوقع.

وللاختبارات الآلية، بما فيها تلك المنفّذة في بيئة CI، يمكنك استخدام [عميل (client) HTTP في Laravel](/docs/{{version}}/http-client#testing) لعمل fake لاستدعاءات HTTP المرسلة إلى Paddle. ورغم أن هذا لا يختبر استجابات Paddle الفعلية، فإنه يوفّر وسيلة لاختبار تطبيقك دون استدعاء الـ API الخاص بـ Paddle فعليًا.
