# Precognition

- [مقدمة](#introduction)
- [التحقق الفوري](#live-validation)
    - [استخدام Vue](#using-vue)
    - [استخدام React](#using-react)
    - [استخدام Alpine وBlade](#using-alpine)
    - [إعداد Axios](#configuring-axios)
- [التحقق من المصفوفات](#validating-arrays)
- [تخصيص قواعد التحقق](#customizing-validation-rules)
- [التعامل مع رفع الملفات](#handling-file-uploads)
- [إدارة الـ side effects](#managing-side-effects)
- [الاختبار](#testing)

<a name="introduction"></a>
## مقدمة

تتيح لك Laravel Precognition توقّع نتيجة طلب (request) HTTP مستقبلي. ومن أبرز حالات استخدامها توفير التحقق من الصحة (validation) «الفوري» لتطبيق JavaScript في الـ frontend، دون الحاجة إلى تكرار قواعد التحقق الموجودة في الـ backend الخاص بتطبيقك.

عندما يتلقى Laravel «طلبًا استباقيًا» (precognitive request)، فإنه ينفّذ جميع الـ middleware الخاصة بالـ route ويستخرج من الـ service container الـ dependencies الخاصة بالـ controller، بما في ذلك التحقق من [الـ form requests](/docs/{{version}}/validation#form-request-validation)، لكنه لا ينفّذ فعلًا دالة (method) الـ controller.

> [!NOTE]
> بدءًا من Inertia 2.3، أصبح دعم Precognition مضمّنًا فيها. يرجى الرجوع إلى [توثيق نماذج Inertia](https://inertiajs.com/forms) لمزيد من المعلومات. أما الإصدارات الأقدم من Inertia فتتطلب Precognition 0.x.

<a name="live-validation"></a>
## التحقق الفوري

<a name="using-vue"></a>
### استخدام Vue

باستخدام Laravel Precognition، يمكنك تقديم تجربة تحقق (validation) فوري لمستخدميك دون الحاجة إلى تكرار قواعد التحقق في تطبيق Vue في الـ frontend. ولتوضيح طريقة عملها، لنبنِ نموذجًا لإنشاء مستخدمين جدد في تطبيقنا.

أولًا، لتفعيل Precognition لأحد الـ routes، أضف الـ middleware `HandlePrecognitiveRequests` إلى تعريف الـ route. وأنشئ أيضًا [الـ form request](/docs/{{version}}/validation#form-request-validation) ليحتوي قواعد التحقق الخاصة بالـ route:

```php
use App\Http\Requests\StoreUserRequest;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;

Route::post('/users', function (StoreUserRequest $request) {
    // ...
})->middleware([HandlePrecognitiveRequests::class]);
```

بعد ذلك، ثبّت عبر NPM الـ helpers الخاصة بالـ frontend من Laravel Precognition لـ Vue:

```shell
npm install laravel-precognition-vue
```

بعد تثبيت الـ package الخاص بـ Laravel Precognition، يمكنك إنشاء كائن (object) نموذج باستخدام الدالة `useForm` من Precognition، مع تحديد طريقة HTTP (`post`) والـ URL الهدف (`/users`) والبيانات الأولية للنموذج.

ثم، لتفعيل التحقق الفوري، استدعِ الدالة `validate` الخاصة بالنموذج عند الحدث `change` لكل حقل إدخال، مع تمرير اسم الحقل:

```vue
<script setup>
import { useForm } from 'laravel-precognition-vue';

const form = useForm('post', '/users', {
    name: '',
    email: '',
});

const submit = () => form.submit();
</script>

<template>
    <form @submit.prevent="submit">
        <label for="name">Name</label>
        <input
            id="name"
            v-model="form.name"
            @change="form.validate('name')"
        />
        <div v-if="form.invalid('name')">
            {{ form.errors.name }}
        </div>

        <label for="email">Email</label>
        <input
            id="email"
            type="email"
            v-model="form.email"
            @change="form.validate('email')"
        />
        <div v-if="form.invalid('email')">
            {{ form.errors.email }}
        </div>

        <button :disabled="form.processing">
            Create User
        </button>
    </form>
</template>
```

الآن، وأثناء ملء المستخدم للنموذج، ستوفّر Precognition نتائج تحقق فوري مبنية على قواعد التحقق في الـ form request الخاص بالـ route. وعند تغيير مدخلات النموذج، يُرسل إلى تطبيق Laravel طلب (request) تحقق «استباقي» مؤجَّل (debounced). يمكنك ضبط الـ timeout الخاص بالتأجيل باستدعاء الدالة `setValidationTimeout` الخاصة بالنموذج:

```js
form.setValidationTimeout(3000);
```

وعندما يكون طلب التحقق قيد التنفيذ، تكون الخاصية `validating` في النموذج `true`:

```html
<div v-if="form.validating">
    Validating...
</div>
```

وتملأ أخطاء التحقق المُرجَعة أثناء طلب التحقق أو إرسال النموذج الكائنَ `errors` الخاص بالنموذج تلقائيًا:

```html
<div v-if="form.invalid('email')">
    {{ form.errors.email }}
</div>
```

ويمكنك معرفة ما إذا كان في النموذج أي أخطاء باستخدام الخاصية `hasErrors` الخاصة به:

```html
<div v-if="form.hasErrors">
    <!-- ... -->
</div>
```

ويمكنك أيضًا معرفة ما إذا كان حقل ما قد اجتاز التحقق أو فشل فيه، بتمرير اسم الحقل إلى الدالتين `valid` و`invalid` الخاصتين بالنموذج على التوالي:

```html
<span v-if="form.valid('email')">
    ✅
</span>

<span v-else-if="form.invalid('email')">
    ❌
</span>
```

> [!WARNING]
> لا يظهر حقل الإدخال صالحًا أو غير صالح إلا بعد تغيير قيمته واستلام استجابة (response) التحقق.

إذا كنت تتحقق من جزء من مدخلات النموذج باستخدام Precognition، فقد يفيدك مسح الأخطاء يدويًا. يمكنك تحقيق ذلك بالدالة `forgetError` الخاصة بالنموذج:

```html
<input
    id="avatar"
    type="file"
    @change="(e) => {
        form.avatar = e.target.files[0]

        form.forgetError('avatar')
    }"
>
```

كما رأينا، يمكنك الاستماع إلى الحدث `change` لحقل الإدخال والتحقق من كل حقل على حدة أثناء تفاعل المستخدم معه؛ لكنك قد تحتاج إلى التحقق من حقول لم يتفاعل معها المستخدم بعد. وهذا شائع عند بناء «معالج» (wizard)، حيث تريد التحقق من جميع الحقول الظاهرة، سواء تفاعل معها المستخدم أم لا، قبل الانتقال إلى الخطوة التالية.

للقيام بذلك باستخدام Precognition، استدعِ الدالة `validate` ومرّر أسماء الحقول التي تريد التحقق منها إلى مفتاح الإعداد `only`. ويمكنك معالجة نتيجة التحقق بالـ callbacks `onSuccess` أو `onValidationError`:

```html
<button
    type="button"
    @click="form.validate({
        only: ['name', 'email', 'phone'],
        onSuccess: (response) => nextStep(),
        onValidationError: (response) => /* ... */,
    })"
>Next Step</button>
```

وبالطبع، يمكنك أيضًا تنفيذ شيفرة استجابةً لنتيجة إرسال النموذج. تُرجع الدالة `submit` الخاصة بالنموذج promise طلب Axios. وهذا يمنحك طريقة مريحة للوصول إلى الـ payload الخاص بالاستجابة، أو إعادة ضبط مدخلات النموذج عند نجاح الإرسال، أو معالجة الطلب الفاشل:

```js
const submit = () => form.submit()
    .then(response => {
        form.reset();

        alert('User created.');
    })
    .catch(error => {
        alert('An error occurred.');
    });
```

ويمكنك معرفة ما إذا كان طلب إرسال النموذج قيد التنفيذ بفحص الخاصية `processing` الخاصة بالنموذج:

```html
<button :disabled="form.processing">
    Submit
</button>
```

<a name="using-react"></a>
### استخدام React

باستخدام Laravel Precognition، يمكنك تقديم تجربة تحقق (validation) فوري لمستخدميك دون الحاجة إلى تكرار قواعد التحقق في تطبيق React في الـ frontend. ولتوضيح طريقة عملها، لنبنِ نموذجًا لإنشاء مستخدمين جدد في تطبيقنا.

أولًا، لتفعيل Precognition لأحد الـ routes، أضف الـ middleware `HandlePrecognitiveRequests` إلى تعريف الـ route. وأنشئ أيضًا [الـ form request](/docs/{{version}}/validation#form-request-validation) ليحتوي قواعد التحقق الخاصة بالـ route:

```php
use App\Http\Requests\StoreUserRequest;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;

Route::post('/users', function (StoreUserRequest $request) {
    // ...
})->middleware([HandlePrecognitiveRequests::class]);
```

بعد ذلك، ثبّت عبر NPM الـ helpers الخاصة بالـ frontend من Laravel Precognition لـ React:

```shell
npm install laravel-precognition-react
```

بعد تثبيت الـ package الخاص بـ Laravel Precognition، يمكنك إنشاء كائن (object) نموذج باستخدام الدالة `useForm` من Precognition، مع تحديد طريقة HTTP (`post`) والـ URL الهدف (`/users`) والبيانات الأولية للنموذج.

لتفعيل التحقق الفوري، استمع إلى الحدثين `change` و`blur` لكل حقل إدخال. في معالج الحدث `change`، اضبط بيانات النموذج بالدالة `setData` مع تمرير اسم الحقل وقيمته الجديدة. ثم في معالج الحدث `blur` استدعِ الدالة `validate` الخاصة بالنموذج مع تمرير اسم الحقل:

```jsx
import { useForm } from 'laravel-precognition-react';

export default function Form() {
    const form = useForm('post', '/users', {
        name: '',
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        form.submit();
    };

    return (
        <form onSubmit={submit}>
            <label htmlFor="name">Name</label>
            <input
                id="name"
                value={form.data.name}
                onChange={(e) => form.setData('name', e.target.value)}
                onBlur={() => form.validate('name')}
            />
            {form.invalid('name') && <div>{form.errors.name}</div>}

            <label htmlFor="email">Email</label>
            <input
                id="email"
                value={form.data.email}
                onChange={(e) => form.setData('email', e.target.value)}
                onBlur={() => form.validate('email')}
            />
            {form.invalid('email') && <div>{form.errors.email}</div>}

            <button disabled={form.processing}>
                Create User
            </button>
        </form>
    );
};
```

الآن، وأثناء ملء المستخدم للنموذج، ستوفّر Precognition نتائج تحقق فوري مبنية على قواعد التحقق في الـ form request الخاص بالـ route. وعند تغيير مدخلات النموذج، يُرسل إلى تطبيق Laravel طلب (request) تحقق «استباقي» مؤجَّل (debounced). يمكنك ضبط الـ timeout الخاص بالتأجيل باستدعاء الدالة `setValidationTimeout` الخاصة بالنموذج:

```js
form.setValidationTimeout(3000);
```

وعندما يكون طلب التحقق قيد التنفيذ، تكون الخاصية `validating` في النموذج `true`:

```jsx
{form.validating && <div>Validating...</div>}
```

وتملأ أخطاء التحقق المُرجَعة أثناء طلب التحقق أو إرسال النموذج الكائنَ `errors` الخاص بالنموذج تلقائيًا:

```jsx
{form.invalid('email') && <div>{form.errors.email}</div>}
```

ويمكنك معرفة ما إذا كان في النموذج أي أخطاء باستخدام الخاصية `hasErrors` الخاصة به:

```jsx
{form.hasErrors && <div><!-- ... --></div>}
```

ويمكنك أيضًا معرفة ما إذا كان حقل ما قد اجتاز التحقق أو فشل فيه، بتمرير اسم الحقل إلى الدالتين `valid` و`invalid` الخاصتين بالنموذج على التوالي:

```jsx
{form.valid('email') && <span>✅</span>}

{form.invalid('email') && <span>❌</span>}
```

> [!WARNING]
> لا يظهر حقل الإدخال صالحًا أو غير صالح إلا بعد تغيير قيمته واستلام استجابة (response) التحقق.

إذا كنت تتحقق من جزء من مدخلات النموذج باستخدام Precognition، فقد يفيدك مسح الأخطاء يدويًا. يمكنك تحقيق ذلك بالدالة `forgetError` الخاصة بالنموذج:

```jsx
<input
    id="avatar"
    type="file"
    onChange={(e) => {
        form.setData('avatar', e.target.files[0]);

        form.forgetError('avatar');
    }}
>
```

كما رأينا، يمكنك الاستماع إلى الحدث `blur` لحقل الإدخال والتحقق من كل حقل على حدة أثناء تفاعل المستخدم معه؛ لكنك قد تحتاج إلى التحقق من حقول لم يتفاعل معها المستخدم بعد. وهذا شائع عند بناء «معالج» (wizard)، حيث تريد التحقق من جميع الحقول الظاهرة، سواء تفاعل معها المستخدم أم لا، قبل الانتقال إلى الخطوة التالية.

للقيام بذلك باستخدام Precognition، استدعِ الدالة `validate` ومرّر أسماء الحقول التي تريد التحقق منها إلى مفتاح الإعداد `only`. ويمكنك معالجة نتيجة التحقق بالـ callbacks `onSuccess` أو `onValidationError`:

```jsx
<button
    type="button"
    onClick={() => form.validate({
        only: ['name', 'email', 'phone'],
        onSuccess: (response) => nextStep(),
        onValidationError: (response) => /* ... */,
    })}
>Next Step</button>
```

وبالطبع، يمكنك أيضًا تنفيذ شيفرة استجابةً لنتيجة إرسال النموذج. تُرجع الدالة `submit` الخاصة بالنموذج promise طلب Axios. وهذا يمنحك طريقة مريحة للوصول إلى الـ payload الخاص بالاستجابة، أو إعادة ضبط مدخلات النموذج عند نجاح إرسال النموذج، أو معالجة الطلب الفاشل:

```js
const submit = (e) => {
    e.preventDefault();

    form.submit()
        .then(response => {
            form.reset();

            alert('User created.');
        })
        .catch(error => {
            alert('An error occurred.');
        });
};
```

ويمكنك معرفة ما إذا كان طلب إرسال النموذج قيد التنفيذ بفحص الخاصية `processing` الخاصة بالنموذج:

```html
<button disabled={form.processing}>
    Submit
</button>
```

<a name="using-alpine"></a>
### استخدام Alpine وBlade

باستخدام Laravel Precognition، يمكنك تقديم تجربة تحقق (validation) فوري لمستخدميك دون الحاجة إلى تكرار قواعد التحقق في تطبيق Alpine في الـ frontend. ولتوضيح طريقة عملها، لنبنِ نموذجًا لإنشاء مستخدمين جدد في تطبيقنا.

أولًا، لتفعيل Precognition لأحد الـ routes، أضف الـ middleware `HandlePrecognitiveRequests` إلى تعريف الـ route. وأنشئ أيضًا [الـ form request](/docs/{{version}}/validation#form-request-validation) ليحتوي قواعد التحقق الخاصة بالـ route:

```php
use App\Http\Requests\CreateUserRequest;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;

Route::post('/users', function (CreateUserRequest $request) {
    // ...
})->middleware([HandlePrecognitiveRequests::class]);
```

بعد ذلك، ثبّت عبر NPM الـ helpers الخاصة بالـ frontend من Laravel Precognition لـ Alpine:

```shell
npm install laravel-precognition-alpine
```

ثم سجّل الـ plugin الخاص بـ Precognition في Alpine داخل الملف `resources/js/app.js`:

```js
import Alpine from 'alpinejs';
import Precognition from 'laravel-precognition-alpine';

window.Alpine = Alpine;

Alpine.plugin(Precognition);
Alpine.start();
```

بعد تثبيت الـ package الخاص بـ Laravel Precognition وتسجيله، يمكنك إنشاء كائن (object) نموذج باستخدام «السحر» (magic) `$form` من Precognition، مع تحديد طريقة HTTP (`post`) والـ URL الهدف (`/users`) والبيانات الأولية للنموذج.

لتفعيل التحقق الفوري، اربط بيانات النموذج بحقل الإدخال المناسب ثم استمع إلى الحدث `change` لكل حقل. في معالج الحدث `change`، استدعِ الدالة `validate` الخاصة بالنموذج مع تمرير اسم الحقل:

```html
<form x-data="{
    form: $form('post', '/register', {
        name: '',
        email: '',
    }),
}">
    @csrf
    <label for="name">Name</label>
    <input
        id="name"
        name="name"
        x-model="form.name"
        @change="form.validate('name')"
    />
    <template x-if="form.invalid('name')">
        <div x-text="form.errors.name"></div>
    </template>

    <label for="email">Email</label>
    <input
        id="email"
        name="email"
        x-model="form.email"
        @change="form.validate('email')"
    />
    <template x-if="form.invalid('email')">
        <div x-text="form.errors.email"></div>
    </template>

    <button :disabled="form.processing">
        Create User
    </button>
</form>
```

الآن، وأثناء ملء المستخدم للنموذج، ستوفّر Precognition نتائج تحقق فوري مبنية على قواعد التحقق في الـ form request الخاص بالـ route. وعند تغيير مدخلات النموذج، يُرسل إلى تطبيق Laravel طلب (request) تحقق «استباقي» مؤجَّل (debounced). يمكنك ضبط الـ timeout الخاص بالتأجيل باستدعاء الدالة `setValidationTimeout` الخاصة بالنموذج:

```js
form.setValidationTimeout(3000);
```

وعندما يكون طلب التحقق قيد التنفيذ، تكون الخاصية `validating` في النموذج `true`:

```html
<template x-if="form.validating">
    <div>Validating...</div>
</template>
```

وتملأ أخطاء التحقق المُرجَعة أثناء طلب التحقق أو إرسال النموذج الكائنَ `errors` الخاص بالنموذج تلقائيًا:

```html
<template x-if="form.invalid('email')">
    <div x-text="form.errors.email"></div>
</template>
```

ويمكنك معرفة ما إذا كان في النموذج أي أخطاء باستخدام الخاصية `hasErrors` الخاصة به:

```html
<template x-if="form.hasErrors">
    <div><!-- ... --></div>
</template>
```

ويمكنك أيضًا معرفة ما إذا كان حقل ما قد اجتاز التحقق أو فشل فيه، بتمرير اسم الحقل إلى الدالتين `valid` و`invalid` الخاصتين بالنموذج على التوالي:

```html
<template x-if="form.valid('email')">
    <span>✅</span>
</template>

<template x-if="form.invalid('email')">
    <span>❌</span>
</template>
```

> [!WARNING]
> لا يظهر حقل الإدخال صالحًا أو غير صالح إلا بعد تغيير قيمته واستلام استجابة (response) التحقق.

كما رأينا، يمكنك الاستماع إلى الحدث `change` لحقل الإدخال والتحقق من كل حقل على حدة أثناء تفاعل المستخدم معه؛ لكنك قد تحتاج إلى التحقق من حقول لم يتفاعل معها المستخدم بعد. وهذا شائع عند بناء «معالج» (wizard)، حيث تريد التحقق من جميع الحقول الظاهرة، سواء تفاعل معها المستخدم أم لا، قبل الانتقال إلى الخطوة التالية.

للقيام بذلك باستخدام Precognition، استدعِ الدالة `validate` ومرّر أسماء الحقول التي تريد التحقق منها إلى مفتاح الإعداد `only`. ويمكنك معالجة نتيجة التحقق بالـ callbacks `onSuccess` أو `onValidationError`:

```html
<button
    type="button"
    @click="form.validate({
        only: ['name', 'email', 'phone'],
        onSuccess: (response) => nextStep(),
        onValidationError: (response) => /* ... */,
    })"
>Next Step</button>
```

ويمكنك معرفة ما إذا كان طلب إرسال النموذج قيد التنفيذ بفحص الخاصية `processing` الخاصة بالنموذج:

```html
<button :disabled="form.processing">
    Submit
</button>
```

<a name="repopulating-old-form-data"></a>
#### إعادة ملء بيانات النموذج القديمة

في مثال إنشاء المستخدم أعلاه، نستخدم Precognition لإجراء التحقق (validation) الفوري؛ لكننا نرسل النموذج إلى الخادم (server) بالطريقة التقليدية. لذلك ينبغي ملء النموذج بالمدخلات «القديمة» (old input) وأخطاء التحقق المُرجَعة من إرسال النموذج إلى الخادم:

```html
<form x-data="{
    form: $form('post', '/register', {
        name: '{{ old('name') }}',
        email: '{{ old('email') }}',
    }).setErrors({{ Js::from($errors->messages()) }}),
}">
```

وبدلًا من ذلك، إذا أردت إرسال النموذج عبر XHR، فيمكنك استخدام الدالة `submit` الخاصة بالنموذج، وهي تُرجع promise طلب (request) Axios:

```html
<form
    x-data="{
        form: $form('post', '/register', {
            name: '',
            email: '',
        }),
        submit() {
            this.form.submit()
                .then(response => {
                    this.form.reset();

                    alert('User created.')
                })
                .catch(error => {
                    alert('An error occurred.');
                });
        },
    }"
    @submit.prevent="submit"
>
```

<a name="configuring-axios"></a>
### إعداد Axios

تستخدم مكتبات التحقق (validation) في Precognition عميل (client) HTTP المسمى [Axios](https://github.com/axios/axios) لإرسال الطلبات (request) إلى الـ backend الخاص بتطبيقك. وتسهيلًا عليك، يمكن تخصيص نسخة (instance) Axios إذا احتاج تطبيقك إلى ذلك. فعلى سبيل المثال، عند استخدام المكتبة `laravel-precognition-vue`، يمكنك إضافة headers إضافية إلى كل طلب صادر من تطبيقك في الملف `resources/js/app.js`:

```js
import { client } from 'laravel-precognition-vue';

client.axios().defaults.headers.common['Authorization'] = authToken;
```

أو، إذا كانت لديك نسخة Axios مُعدّة مسبقًا في تطبيقك، فيمكنك أن تطلب من Precognition استخدامها بدلًا من ذلك:

```js
import Axios from 'axios';
import { client } from 'laravel-precognition-vue';

window.axios = Axios.create()
window.axios.defaults.headers.common['Authorization'] = authToken;

client.use(window.axios)
```

<a name="validating-arrays"></a>
## التحقق من المصفوفات

يمكنك استخدام المحارف البديلة (wildcard) للتحقق (validation) من الحقول داخل المصفوفات (array) أو الكائنات (object) المتداخلة (nested). ويطابق كل `*` جزءًا واحدًا من المسار:

```js
// Validate email for all users in an array...
form.validate('users.*.email');

// Validate all fields in a profile object...
form.validate('profile.*');

// Validate all fields for all users...
form.validate('users.*.*');
```

<a name="customizing-validation-rules"></a>
## تخصيص قواعد التحقق

يمكنك تخصيص قواعد التحقق (validation) المنفَّذة أثناء الطلب (request) الاستباقي باستخدام الدالة `isPrecognitive` الخاصة بالطلب.

فعلى سبيل المثال، في نموذج إنشاء مستخدم، قد نريد التحقق من أن كلمة المرور «غير مسرّبة» (uncompromised) عند الإرسال النهائي للنموذج فقط. أما في طلبات التحقق الاستباقية، فنكتفي بالتحقق من أن كلمة المرور مطلوبة وأن طولها 8 محارف على الأقل. وباستخدام الدالة `isPrecognitive` يمكننا تخصيص القواعد المعرَّفة في الـ form request:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        return [
            'password' => [
                'required',
                $this->isPrecognitive()
                    ? Password::min(8)
                    : Password::min(8)->uncompromised(),
            ],
            // ...
        ];
    }
}
```

<a name="handling-file-uploads"></a>
## التعامل مع رفع الملفات

افتراضيًا، لا ترفع Laravel Precognition الملفات ولا تتحقق منها أثناء طلب (request) التحقق (validation) الاستباقي. وهذا يضمن عدم رفع الملفات الكبيرة عدة مرات دون داعٍ.

وبسبب هذا السلوك، تأكد من أن تطبيقك [يخصص قواعد التحقق في الـ form request المقابل](#customizing-validation-rules) بحيث يكون الحقل مطلوبًا في عمليات الإرسال الكاملة للنموذج فقط:

```php
/**
 * Get the validation rules that apply to the request.
 *
 * @return array
 */
public function rules()
{
    return [
        'avatar' => [
            ...$this->isPrecognitive() ? [] : ['required'],
            'image',
            'mimes:jpg,png',
            'dimensions:ratio=3/2',
        ],
        // ...
    ];
}
```

وإذا أردت تضمين الملفات في كل طلب تحقق، فيمكنك استدعاء الدالة `validateFiles` على نسخة (instance) النموذج في جهة العميل (client):

```js
form.validateFiles();
```

<a name="managing-side-effects"></a>
## إدارة الـ side effects

عند إضافة الـ middleware `HandlePrecognitiveRequests` إلى أحد الـ routes، فكّر فيما إذا كانت هناك side effects في الـ middleware _الأخرى_ ينبغي تخطّيها أثناء الطلب (request) الاستباقي.

فعلى سبيل المثال، قد يكون لديك middleware يزيد العدد الإجمالي لـ«التفاعلات» التي يجريها كل مستخدم مع تطبيقك، لكنك قد لا ترغب في احتساب الطلبات الاستباقية تفاعلًا. ولتحقيق ذلك، يمكننا فحص الدالة `isPrecognitive` الخاصة بالطلب قبل زيادة عدّاد التفاعلات:

```php
<?php

namespace App\Http\Middleware;

use App\Facades\Interaction;
use Closure;
use Illuminate\Http\Request;

class InteractionMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): mixed
    {
        if (! $request->isPrecognitive()) {
            Interaction::incrementFor($request->user());
        }

        return $next($request);
    }
}
```

<a name="testing"></a>
## الاختبار

إذا أردت إرسال الطلبات (request) الاستباقية في اختباراتك، فإن الصنف `TestCase` في Laravel يتضمن الـ helper `withPrecognition` الذي يضيف header الطلب `Precognition`.

وإضافة إلى ذلك، إذا أردت التأكد من نجاح الطلب الاستباقي، أي أنه لم يُرجع أي أخطاء تحقق (validation)، فيمكنك استخدام الدالة `assertSuccessfulPrecognition` على الاستجابة (response):

```php tab=Pest
it('validates registration form with precognition', function () {
    $response = $this->withPrecognition()
        ->post('/register', [
            'name' => 'Taylor Otwell',
        ]);

    $response->assertSuccessfulPrecognition();

    expect(User::count())->toBe(0);
});
```

```php tab=PHPUnit
public function test_it_validates_registration_form_with_precognition()
{
    $response = $this->withPrecognition()
        ->post('/register', [
            'name' => 'Taylor Otwell',
        ]);

    $response->assertSuccessfulPrecognition();
    $this->assertSame(0, User::count());
}
```
