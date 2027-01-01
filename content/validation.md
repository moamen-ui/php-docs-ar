# التحقق من الصحة

- [مقدمة](#introduction)
- [بداية سريعة للتحقق من الصحة](#validation-quickstart)
    - [تعريف الـ routes](#quick-defining-the-routes)
    - [إنشاء الـ controller](#quick-creating-the-controller)
    - [كتابة منطق التحقق من الصحة](#quick-writing-the-validation-logic)
    - [عرض أخطاء التحقق](#quick-displaying-the-validation-errors)
    - [إعادة ملء نماذج HTML](#repopulating-forms)
    - [ملاحظة حول الحقول الاختيارية](#a-note-on-optional-fields)
    - [صيغة استجابة أخطاء التحقق](#validation-error-response-format)
- [التحقق باستخدام الـ form requests](#form-request-validation)
    - [إنشاء الـ form requests](#creating-form-requests)
    - [تفويض الـ form requests](#authorizing-form-requests)
    - [تخصيص رسائل الخطأ](#customizing-the-error-messages)
    - [تهيئة المدخلات للتحقق](#preparing-input-for-validation)
- [إنشاء الـ validators يدويًا](#manually-creating-validators)
    - [الـ redirect التلقائي](#automatic-redirection)
    - [الـ error bags المسمّاة](#named-error-bags)
    - [تخصيص رسائل الخطأ](#manual-customizing-the-error-messages)
    - [إجراء تحقق إضافي](#performing-additional-validation)
- [التعامل مع المدخلات التي جرى التحقق منها](#working-with-validated-input)
- [التعامل مع رسائل الخطأ](#working-with-error-messages)
    - [تحديد رسائل مخصصة في ملفات اللغة](#specifying-custom-messages-in-language-files)
    - [تحديد السمات في ملفات اللغة](#specifying-attribute-in-language-files)
    - [تحديد القيم في ملفات اللغة](#specifying-values-in-language-files)
- [قواعد التحقق المتاحة](#available-validation-rules)
    - [منشئات القواعد](#rule-builders)
- [إضافة القواعد بشكل مشروط](#conditionally-adding-rules)
- [التحقق من المصفوفات](#validating-arrays)
    - [التحقق من مدخلات المصفوفات المتداخلة](#validating-nested-array-input)
    - [فهارس رسائل الخطأ ومواضعها](#error-message-indexes-and-positions)
- [التحقق من الملفات](#validating-files)
- [التحقق من كلمات المرور](#validating-passwords)
- [اشتقاق القواعد من الـ JSON schemas](#deriving-rules-from-json-schemas)
- [قواعد التحقق المخصصة](#custom-validation-rules)
    - [استخدام كائنات القواعد](#using-rule-objects)
    - [استخدام الـ closures](#using-closures)
    - [القواعد الضمنية](#implicit-rules)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel عدة طرق مختلفة للتحقق (validation) من صحة البيانات الواردة إلى تطبيقك. وأكثر هذه الطرق شيوعًا استخدام الدالة `validate` المتاحة في جميع طلبات (request) HTTP الواردة. ومع ذلك، سنتناول أيضًا طرقًا أخرى للتحقق من الصحة.

يضم Laravel مجموعة واسعة من قواعد التحقق من الصحة المناسبة التي يمكنك تطبيقها على البيانات، ويتيح لك حتى التحقق من أن القيم فريدة في جدول معيّن في قاعدة البيانات. وسنشرح كل قاعدة من هذه القواعد بالتفصيل لتتعرّف على جميع ميزات التحقق من الصحة في Laravel.

<a name="validation-quickstart"></a>
## بداية سريعة للتحقق من الصحة

لتتعرّف على ميزات التحقق (validation) من الصحة القوية في Laravel، لنطّلع على مثال كامل للتحقق من صحة نموذج HTML وعرض رسائل الخطأ للمستخدم. بقراءة هذه النظرة العامة ستكوّن فهمًا جيدًا لكيفية التحقق من صحة بيانات الطلب (request) الواردة باستخدام Laravel:

<a name="quick-defining-the-routes"></a>
### تعريف الـ routes

لنفترض أولًا أن لدينا الـ routes التالية معرّفة في ملف `routes/web.php`:

```php
use App\Http\Controllers\PostController;

Route::get('/post/create', [PostController::class, 'create']);
Route::post('/post', [PostController::class, 'store']);
```

سيعرض الـ route `GET` نموذج HTML ليتمكن المستخدم من إنشاء منشور جديد في المدونة، بينما سيخزّن الـ route `POST` المنشور الجديد في قاعدة البيانات.

<a name="quick-creating-the-controller"></a>
### إنشاء الـ controller

لنلقِ الآن نظرة على controller بسيط يعالج الطلبات (request) الواردة إلى هذه الـ routes. سنترك الدالة `store` فارغة في الوقت الحالي:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PostController extends Controller
{
    /**
     * Show the form to create a new blog post.
     */
    public function create(): View
    {
        return view('post.create');
    }

    /**
     * Store a new blog post.
     */
    public function store(Request $request): RedirectResponse
    {
        // Validate and store the blog post...

        $post = /** ... */

        return to_route('post.show', ['post' => $post->id]);
    }
}
```

<a name="quick-writing-the-validation-logic"></a>
### كتابة منطق التحقق من الصحة

أصبحنا الآن جاهزين لملء الدالة `store` بالمنطق الذي يتحقق من صحة المنشور الجديد. للقيام بذلك، سنستخدم الدالة `validate` التي يوفّرها الكائن `Illuminate\Http\Request`. إذا نجحت قواعد التحقق (validation rule)، فسيستمر تنفيذ شيفرتك بشكل طبيعي. أما إذا فشل التحقق، فسيُرمى الاستثناء `Illuminate\Validation\ValidationException` وستُرسَل إلى المستخدم تلقائيًا استجابة (response) الخطأ المناسبة.

إذا فشل التحقق أثناء طلب (request) HTTP تقليدي، فستُنشأ استجابة redirect إلى الـ URL السابق. وإذا كان الطلب الوارد طلب XHR، فستُرجَع [استجابة JSON تتضمن رسائل أخطاء التحقق](#validation-error-response-format).

ولفهم الدالة `validate` بشكل أفضل، لنعد إلى الدالة `store`:

```php
/**
 * Store a new blog post.
 */
public function store(Request $request): RedirectResponse
{
    $validated = $request->validate([
        'title' => ['required', 'unique:posts', 'max:255'],
        'body' => ['required'],
    ]);

    // The blog post is valid...

    return redirect('/posts');
}
```

كما ترى، تُمرَّر قواعد التحقق إلى الدالة `validate`. لا تقلق، فجميع قواعد التحقق المتاحة [موثّقة](#available-validation-rules). ومرة أخرى، إذا فشل التحقق فستُنشأ الاستجابة المناسبة تلقائيًا. وإذا نجح، فسيواصل الـ controller تنفيذه بشكل طبيعي.

بالإضافة إلى ذلك، يمكنك استخدام الدالة `validateWithBag` للتحقق من صحة الطلب وتخزين أي رسائل خطأ داخل [error bag مسمّى](#named-error-bags):

```php
$validated = $request->validateWithBag('post', [
    'title' => ['required', 'unique:posts', 'max:255'],
    'body' => ['required'],
]);
```

<a name="stopping-on-first-validation-failure"></a>
#### التوقف عند أول فشل في التحقق

قد ترغب أحيانًا في إيقاف تشغيل قواعد التحقق (validation) على سمة (attribute) معيّنة بعد أول فشل. للقيام بذلك، أسند القاعدة `bail` إلى السمة:

```php
$request->validate([
    'title' => ['bail', 'required', 'unique:posts', 'max:255'],
    'body' => ['required'],
]);
```

في هذا المثال، إذا فشلت القاعدة `unique` على السمة `title`، فلن يجري فحص القاعدة `max`. وتُفحص القواعد بالترتيب الذي أُسندت به.

<a name="a-note-on-nested-attributes"></a>
#### ملاحظة حول السمات المتداخلة

إذا كان طلب (request) HTTP الوارد يحتوي على بيانات حقول «متداخلة» (nested)، فيمكنك تحديد هذه الحقول في قواعد التحقق (validation) باستخدام صياغة (syntax) «النقاط»:

```php
$request->validate([
    'title' => ['required', 'unique:posts', 'max:255'],
    'author.name' => ['required'],
    'author.description' => ['required'],
]);
```

من ناحية أخرى، إذا كان اسم الحقل يحتوي على نقطة حرفية، فيمكنك أن تمنع صراحةً تفسيرها على أنها صياغة «النقاط» بتهريبها (escape) بشرطة مائلة عكسية:

```php
$request->validate([
    'title' => ['required', 'unique:posts', 'max:255'],
    'v1\.0' => ['required'],
]);
```

<a name="quick-displaying-the-validation-errors"></a>
### عرض أخطاء التحقق

ماذا لو لم تجتز حقول الطلب (request) الوارد قواعد التحقق (validation) المحددة؟ كما ذكرنا سابقًا، سيعمل Laravel redirect للمستخدم تلقائيًا إلى موقعه السابق. بالإضافة إلى ذلك، ستُحفظ جميع أخطاء التحقق و[مدخلات الطلب](/docs/{{version}}/requests#retrieving-old-input) تلقائيًا [في الـ session بوصفها flash data](/docs/{{version}}/session#flash-data).

يُشارَك المتغير `$errors` مع جميع الـ views في تطبيقك بواسطة الـ middleware `Illuminate\View\Middleware\ShareErrorsFromSession`، الذي يوفّره الـ middleware group `web`. وعند تطبيق هذا الـ middleware سيكون المتغير `$errors` متاحًا دائمًا في الـ views لديك، مما يتيح لك افتراض أنه معرّف دائمًا واستخدامه بأمان. وسيكون المتغير `$errors` نسخة (instance) من `Illuminate\Support\MessageBag`. لمزيد من المعلومات حول التعامل مع هذا الكائن (object)، [اطّلع على توثيقه](#working-with-error-messages).

ففي مثالنا، سيعمل Laravel redirect للمستخدم إلى الدالة `create` في الـ controller عند فشل التحقق، مما يتيح لنا عرض رسائل الخطأ في الـ view:

```blade
<!-- /resources/views/post/create.blade.php -->

<h1>Create Post</h1>

@if ($errors->any())
    <div class="alert alert-danger">
        <ul>
            @foreach ($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
@endif

<!-- Create Post Form -->
```

<a name="quick-customizing-the-error-messages"></a>
#### تخصيص رسائل الخطأ

لكل قاعدة تحقق (validation rule) مدمجة في Laravel رسالة خطأ موجودة في الملف `lang/en/validation.php` في تطبيقك. وإذا لم يكن في تطبيقك مجلد `lang`، فيمكنك أن تطلب من Laravel إنشاءه باستخدام أمر Artisan `lang:publish`.

ستجد في الملف `lang/en/validation.php` إدخال ترجمة لكل قاعدة تحقق. ولك مطلق الحرية في تغيير هذه الرسائل أو تعديلها بحسب احتياجات تطبيقك.

بالإضافة إلى ذلك، يمكنك نسخ هذا الملف إلى مجلد لغة آخر لترجمة الرسائل إلى لغة تطبيقك. ولمعرفة المزيد عن التوطين (localization) في Laravel، اطّلع على [توثيق التوطين](/docs/{{version}}/localization) الكامل.

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel مجلد `lang`. وإذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها بواسطة أمر Artisan `lang:publish`.

<a name="quick-xhr-requests-and-validation"></a>
#### طلبات XHR والتحقق من الصحة

استخدمنا في هذا المثال نموذج HTML تقليديًا لإرسال البيانات إلى التطبيق. لكن كثيرًا من التطبيقات تستقبل طلبات (request) XHR من frontend يعمل بـ JavaScript. وعند استخدام الدالة `validate` أثناء طلب XHR، لن ينشئ Laravel استجابة (response) redirect، بل ينشئ [استجابة JSON تتضمن جميع أخطاء التحقق (validation)](#validation-error-response-format). وتُرسَل استجابة JSON هذه برمز حالة HTTP 422.

<a name="the-at-error-directive"></a>
#### الـ directive `@error`

يمكنك استخدام الـ directive `@error` في [Blade](/docs/{{version}}/blade) لتعرف بسرعة ما إذا كانت هناك رسائل أخطاء تحقق (validation) لسمة (attribute) معيّنة. وداخل الـ directive `@error` يمكنك طباعة المتغير `$message` لعرض رسالة الخطأ:

```blade
<!-- /resources/views/post/create.blade.php -->

<label for="title">Post Title</label>

<input
    id="title"
    type="text"
    name="title"
    class="@error('title') is-invalid @enderror"
/>

@error('title')
    <div class="alert alert-danger">{{ $message }}</div>
@enderror
```

وإذا كنت تستخدم [الـ error bags المسمّاة](#named-error-bags)، فيمكنك تمرير اسم الـ error bag وسيطًا (argument) ثانيًا إلى الـ directive `@error`:

```blade
<input ... class="@error('title', 'post') is-invalid @enderror">
```

<a name="repopulating-forms"></a>
### إعادة ملء نماذج HTML

عندما ينشئ Laravel استجابة (response) redirect بسبب خطأ في التحقق (validation)، يحفظ إطار العمل (framework) تلقائيًا [جميع مدخلات الطلب (request) في الـ session بوصفها flash data](/docs/{{version}}/session#flash-data). والغرض من ذلك أن تتمكن من الوصول إلى المدخلات بسهولة في الطلب التالي وإعادة ملء النموذج الذي حاول المستخدم إرساله.

لاسترجاع المدخلات المحفوظة بوصفها flash data من الطلب السابق، استدعِ الدالة `old` على نسخة (instance) من `Illuminate\Http\Request`. ستسحب الدالة `old` بيانات المدخلات المحفوظة سابقًا من [الـ session](/docs/{{version}}/session):

```php
$title = $request->old('title');
```

كما يوفّر Laravel الـ helper `old` العام. وإذا كنت تعرض المدخلات السابقة داخل [Blade template](/docs/{{version}}/blade)، فمن الأنسب استخدام الـ helper `old` لإعادة ملء النموذج. وإذا لم تكن هناك مدخلات سابقة للحقل المحدد، فستُرجَع القيمة `null`:

```blade
<input type="text" name="title" value="{{ old('title') }}">
```

<a name="a-note-on-optional-fields"></a>
### ملاحظة حول الحقول الاختيارية

افتراضيًا، يضم Laravel الـ middleware `TrimStrings` والـ middleware `ConvertEmptyStringsToNull` في الـ stack العام للـ middleware في تطبيقك. ولهذا ستحتاج في الغالب إلى وسم حقول الطلب (request) «الاختيارية» بالقاعدة `nullable` إذا كنت لا تريد أن يعدّ الـ validator القيم `null` غير صالحة. على سبيل المثال:

```php
$request->validate([
    'title' => ['required', 'unique:posts', 'max:255'],
    'body' => ['required'],
    'publish_at' => ['nullable', 'date'],
]);
```

في هذا المثال، نحدد أن الحقل `publish_at` قد يكون `null` أو تمثيلًا صالحًا لتاريخ. وإذا لم يُضَف المعدِّل `nullable` إلى تعريف القاعدة، فسيعدّ الـ validator القيمة `null` تاريخًا غير صالح.

<a name="validation-error-response-format"></a>
### صيغة استجابة أخطاء التحقق

عندما يرمي تطبيقك الاستثناء `Illuminate\Validation\ValidationException` ويكون طلب (request) HTTP الوارد ينتظر استجابة (response) JSON، سينسّق Laravel رسائل الخطأ تلقائيًا ويُرجع استجابة HTTP برمز `422 Unprocessable Entity`.

يمكنك أدناه الاطلاع على مثال لصيغة استجابة JSON لأخطاء التحقق (validation). لاحظ أن مفاتيح الأخطاء المتداخلة (nested) تُسطَّح إلى صيغة «النقاط»:

```json
{
    "message": "The team name field must be a string. (and 4 more errors)",
    "errors": {
        "team_name": [
            "The team name field must be a string.",
            "The team name field must be at least 1 characters."
        ],
        "authorization.role": [
            "The selected authorization.role is invalid."
        ],
        "users.0.email": [
            "The users.0.email field is required."
        ],
        "users.2.email": [
            "The users.2.email field must be a valid email address."
        ]
    }
}
```

<a name="form-request-validation"></a>
## التحقق باستخدام الـ form requests

<a name="creating-form-requests"></a>
### إنشاء الـ form requests

في سيناريوهات التحقق (validation) الأكثر تعقيدًا، قد ترغب في إنشاء «form request». الـ form requests أصناف (class) طلب (request) مخصصة تضم منطق التحقق والتفويض (authorization) الخاص بها. ولإنشاء صنف الـ form request، يمكنك استخدام أمر Artisan CLI `make:request`:

```shell
php artisan make:request StorePostRequest
```

سيوضع صنف الـ form request المُنشأ في المجلد `app/Http/Requests`. وإذا لم يكن هذا المجلد موجودًا، فسيُنشأ عند تشغيل الأمر `make:request`. ولكل form request ينشئه Laravel دالتان: `authorize` و`rules`.

وكما قد تتوقع، فالدالة `authorize` مسؤولة عن تحديد ما إذا كان بإمكان المستخدم المصادَق عليه حاليًا تنفيذ الإجراء الذي يمثّله الطلب، بينما تُرجع الدالة `rules` قواعد التحقق التي ينبغي تطبيقها على بيانات الطلب:

```php
/**
 * Get the validation rules that apply to the request.
 *
 * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
 */
public function rules(): array
{
    return [
        'title' => ['required', 'unique:posts', 'max:255'],
        'body' => ['required'],
    ];
}
```

> [!NOTE]
> يمكنك تحديد نوع (type-hint) أي dependencies تحتاجها في توقيع الدالة `rules`. وسيجري استخراجها تلقائيًا من [الـ service container](/docs/{{version}}/container) في Laravel.

إذن، كيف تُقيَّم قواعد التحقق؟ كل ما عليك فعله هو تحديد نوع الطلب في دالة الـ controller. يُتحقَّق من صحة الـ form request الوارد قبل استدعاء دالة الـ controller، أي أنك لست بحاجة إلى حشو الـ controller بأي منطق للتحقق:

```php
/**
 * Store a new blog post.
 */
public function store(StorePostRequest $request): RedirectResponse
{
    // The incoming request is valid...

    // Retrieve the validated input data...
    $validated = $request->validated();

    // Retrieve a portion of the validated input data...
    $validated = $request->safe()->only(['name', 'email']);
    $validated = $request->safe()->except(['name', 'email']);

    // Store the blog post...

    return redirect('/posts');
}
```

إذا فشل التحقق، فستُنشأ استجابة (response) redirect لإعادة المستخدم إلى موقعه السابق. وستُحفظ الأخطاء أيضًا في الـ session بوصفها flash data لتكون متاحة للعرض. وإذا كان الطلب طلب XHR، فستُرجَع إلى المستخدم استجابة HTTP برمز الحالة 422 تتضمن [تمثيلًا بصيغة JSON لأخطاء التحقق](#validation-error-response-format).

> [!NOTE]
> هل تحتاج إلى إضافة تحقق فوري من الـ form requests في الـ frontend لديك المبني على Inertia مع Laravel؟ اطّلع على [Laravel Precognition](/docs/{{version}}/precognition).

<a name="performing-additional-validation-on-form-requests"></a>
#### إجراء تحقق إضافي

تحتاج أحيانًا إلى إجراء تحقق (validation) إضافي بعد اكتمال التحقق الأولي. يمكنك تحقيق ذلك باستخدام الدالة `after` في الـ form request.

يجب أن تُرجع الدالة `after` مصفوفة (array) من الكائنات القابلة للاستدعاء (callable) أو الـ closures التي ستُستدعى بعد اكتمال التحقق. وستستقبل هذه الكائنات القابلة للاستدعاء نسخة (instance) من `Illuminate\Validation\Validator`، مما يتيح لك إضافة رسائل خطأ إضافية عند الحاجة:

```php
use Illuminate\Validation\Validator;

/**
 * Get the "after" validation callables for the request.
 */
public function after(): array
{
    return [
        function (Validator $validator) {
            if ($this->somethingElseIsInvalid()) {
                $validator->errors()->add(
                    'field',
                    'Something is wrong with this field!'
                );
            }
        }
    ];
}
```

وكما ذكرنا، قد تحتوي المصفوفة التي تُرجعها الدالة `after` أيضًا على أصناف (class) قابلة للاستدعاء (invokable). وستستقبل الدالة `__invoke` في هذه الأصناف نسخة من `Illuminate\Validation\Validator`:

```php
use App\Validation\ValidateShippingTime;
use App\Validation\ValidateUserStatus;
use Illuminate\Validation\Validator;

/**
 * Get the "after" validation callables for the request.
 */
public function after(): array
{
    return [
        new ValidateUserStatus,
        new ValidateShippingTime,
        function (Validator $validator) {
            //
        }
    ];
}
```

<a name="request-stopping-on-first-validation-rule-failure"></a>
#### التوقف عند أول فشل في التحقق

بإضافة سمة (attribute) PHP `StopOnFirstFailure` إلى صنف (class) الطلب (request)، يمكنك إبلاغ الـ validator بأن يتوقف عن التحقق (validation) من جميع السمات بمجرد حدوث أول فشل:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\StopOnFirstFailure;
use Illuminate\Foundation\Http\FormRequest;

#[StopOnFirstFailure]
class StorePostRequest extends FormRequest
{
    // ...
}
```

<a name="request-failing-on-unknown-fields"></a>
#### الفشل عند وجود حقول غير معروفة

بإضافة سمة (attribute) PHP `FailOnUnknownFields` إلى صنف (class) الطلب (request)، يمكنك أن تطلب من Laravel رفض أي حقول واردة لا تعرّفها قواعد التحقق (validation) في طلبك:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\FailOnUnknownFields;
use Illuminate\Foundation\Http\FormRequest;

#[FailOnUnknownFields]
class StorePostRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'title' => ['required', 'string'],
            'body' => ['required', 'string'],
        ];
    }
}
```

ويمكنك أيضًا تفعيل هذا السلوك على مستوى التطبيق لجميع الـ form requests من `AppServiceProvider`:

```php
use Illuminate\Foundation\Http\FormRequest;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    FormRequest::failOnUnknownFields();
}
```

وعند الحاجة، يمكنك تعطيل هذا السلوك لطلب معيّن بتمرير `false` إلى السمة:

```php
#[FailOnUnknownFields(false)]
class PublicWebhookRequest extends FormRequest
{
    // ...
}
```

قد يوفّر رفض الحقول غير المعروفة حماية إضافية من المشكلات الشبيهة بالـ mass assignment، إذ يمنع مفاتيح المدخلات غير المتوقعة من التسلل إلى أعماق تطبيقك. ومع ذلك، ما زال عليك ضبط الخاصيتين `$fillable` / `$guarded` في الـ model، وألّا تحفظ إلا المدخلات الموثوقة التي جرى التحقق منها.

<a name="customizing-the-redirect-location"></a>
#### تخصيص وجهة الـ redirect

عندما يفشل التحقق (validation) من الـ form request، تُنشأ استجابة (response) redirect لإعادة المستخدم إلى موقعه السابق. ومع ذلك، يمكنك تخصيص هذا السلوك. للقيام بذلك، يمكنك استخدام سمة (attribute) PHP `RedirectTo` على الـ form request:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\RedirectTo;
use Illuminate\Foundation\Http\FormRequest;

#[RedirectTo('/dashboard')]
class StorePostRequest extends FormRequest
{
    // ...
}
```

أو، إذا أردت عمل redirect للمستخدمين إلى named route، فيمكنك استخدام سمة PHP `RedirectToRoute` بدلًا من ذلك:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\RedirectToRoute;
use Illuminate\Foundation\Http\FormRequest;

#[RedirectToRoute('dashboard')]
class StorePostRequest extends FormRequest
{
    // ...
}
```

<a name="customizing-the-error-bag"></a>
#### تخصيص الـ error bag

عندما يفشل التحقق (validation) من الـ form request، تُحفظ الأخطاء بوصفها flash data في الـ error bag `default`. وإذا احتجت إلى تخزين الأخطاء في [error bag مسمّى](#named-error-bags) مختلف، فيمكنك استخدام سمة (attribute) PHP `ErrorBag` على الـ form request:

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\Attributes\ErrorBag;
use Illuminate\Foundation\Http\FormRequest;

#[ErrorBag('login')]
class LoginRequest extends FormRequest
{
    // ...
}
```

<a name="authorizing-form-requests"></a>
### تفويض الـ form requests

يحتوي صنف الـ form request أيضًا على الدالة `authorize`. ويمكنك داخل هذه الدالة تحديد ما إذا كان المستخدم المصادَق عليه يملك فعلًا صلاحية تحديث مورد معيّن. على سبيل المثال، يمكنك التحقق مما إذا كان المستخدم يملك فعلًا تعليقًا على المدونة يحاول تحديثه. وفي الغالب ستتعامل داخل هذه الدالة مع [الـ gates والـ policies الخاصة بالتفويض (authorization)](/docs/{{version}}/authorization):

```php
use App\Models\Comment;

/**
 * Determine if the user is authorized to make this request.
 */
public function authorize(): bool
{
    $comment = Comment::find($this->route('comment'));

    return $comment && $this->user()->can('update', $comment);
}
```

بما أن جميع الـ form requests توسّع صنف (class) الطلب (request) الأساسي في Laravel، فيمكننا استخدام الدالة `user` للوصول إلى المستخدم المصادَق عليه حاليًا. ولاحظ أيضًا استدعاء الدالة `route` في المثال أعلاه. تتيح لك هذه الدالة الوصول إلى معاملات (parameter) URI المعرّفة في الـ route الجاري استدعاؤه، مثل المعامل `{comment}` في المثال التالي:

```php
Route::post('/comment/{comment}');
```

وبالتالي، إذا كان تطبيقك يستفيد من [الـ route model binding](/docs/{{version}}/routing#route-model-binding)، فيمكن جعل شيفرتك أكثر إيجازًا بالوصول إلى الـ model المستخرج بوصفه خاصية (property) في الطلب:

```php
return $this->user()->can('update', $this->comment);
```

إذا أرجعت الدالة `authorize` القيمة `false`، فستُرجَع تلقائيًا استجابة (response) HTTP برمز الحالة 403 ولن تُنفَّذ دالة الـ controller.

وإذا كنت تخطط لمعالجة منطق التفويض الخاص بالطلب في جزء آخر من تطبيقك، فيمكنك حذف الدالة `authorize` تمامًا، أو الاكتفاء بإرجاع `true`:

```php
/**
 * Determine if the user is authorized to make this request.
 */
public function authorize(): bool
{
    return true;
}
```

> [!NOTE]
> يمكنك تحديد نوع (type-hint) أي dependencies تحتاجها في توقيع الدالة `authorize`. وسيجري استخراجها تلقائيًا من [الـ service container](/docs/{{version}}/container) في Laravel.

<a name="customizing-the-error-messages"></a>
### تخصيص رسائل الخطأ

يمكنك تخصيص رسائل الخطأ التي يستخدمها الـ form request بتجاوز (override) الدالة `messages`. ينبغي أن تُرجع هذه الدالة مصفوفة (array) من أزواج السمة (attribute) / القاعدة ورسائل الخطأ المقابلة لها:

```php
/**
 * Get the error messages for the defined validation rules.
 *
 * @return array<string, string>
 */
public function messages(): array
{
    return [
        'title.required' => 'A title is required',
        'body.required' => 'A message is required',
    ];
}
```

<a name="customizing-the-validation-attributes"></a>
#### تخصيص سمات التحقق

يحتوي كثير من رسائل الخطأ في قواعد التحقق (validation rule) المدمجة في Laravel على العنصر النائب `:attribute`. وإذا أردت استبدال العنصر النائب `:attribute` في رسالة التحقق باسم سمة (attribute) مخصص، فيمكنك تحديد الأسماء المخصصة بتجاوز (override) الدالة `attributes`. ينبغي أن تُرجع هذه الدالة مصفوفة (array) من أزواج السمة / الاسم:

```php
/**
 * Get custom attributes for validator errors.
 *
 * @return array<string, string>
 */
public function attributes(): array
{
    return [
        'email' => 'email address',
    ];
}
```

<a name="preparing-input-for-validation"></a>
### تهيئة المدخلات للتحقق

إذا احتجت إلى تهيئة أي بيانات من الطلب (request) أو تنقيتها قبل تطبيق قواعد التحقق (validation)، فيمكنك استخدام الدالة `prepareForValidation`:

```php
use Illuminate\Support\Str;

/**
 * Prepare the data for validation.
 */
protected function prepareForValidation(): void
{
    $this->merge([
        'slug' => Str::slug($this->slug),
    ]);
}
```

وبالمثل، إذا احتجت إلى توحيد صيغة أي بيانات في الطلب بعد اكتمال التحقق، فيمكنك استخدام الدالة `passedValidation`:

```php
/**
 * Handle a passed validation attempt.
 */
protected function passedValidation(): void
{
    $this->replace(['name' => 'Taylor']);
}
```

<a name="manually-creating-validators"></a>
## إنشاء الـ validators يدويًا

إذا كنت لا تريد استخدام الدالة `validate` في الطلب (request)، فيمكنك إنشاء نسخة (instance) من الـ validator يدويًا باستخدام [الـ facade](/docs/{{version}}/facades) `Validator`. تنشئ الدالة `make` في هذا الـ facade نسخة جديدة من الـ validator:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PostController extends Controller
{
    /**
     * Store a new blog post.
     */
    public function store(Request $request): RedirectResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => ['required', 'unique:posts', 'max:255'],
            'body' => ['required'],
        ]);

        if ($validator->fails()) {
            return redirect('/post/create')
                ->withErrors($validator)
                ->withInput();
        }

        // Retrieve the validated input...
        $validated = $validator->validated();

        // Retrieve a portion of the validated input...
        $validated = $validator->safe()->only(['name', 'email']);
        $validated = $validator->safe()->except(['name', 'email']);

        // Store the blog post...

        return redirect('/posts');
    }
}
```

الوسيط (argument) الأول الممرَّر إلى الدالة `make` هو البيانات الخاضعة للتحقق (validation). والوسيط الثاني مصفوفة (array) بقواعد التحقق التي ينبغي تطبيقها على البيانات.

بعد تحديد ما إذا كان التحقق من الطلب قد فشل، يمكنك استخدام الدالة `withErrors` لعمل flash لرسائل الخطأ في الـ session. وعند استخدام هذه الدالة، سيُشارَك المتغير `$errors` مع الـ views تلقائيًا بعد الـ redirect، مما يتيح لك عرضها للمستخدم بسهولة. وتقبل الدالة `withErrors` validator، أو `MessageBag`، أو `array` في PHP.

#### التوقف عند أول فشل في التحقق

تُبلغ الدالة `stopOnFirstFailure` الـ validator بأن يتوقف عن التحقق (validation) من جميع السمات (attribute) بمجرد حدوث أول فشل:

```php
if ($validator->stopOnFirstFailure()->fails()) {
    // ...
}
```

<a name="automatic-redirection"></a>
### الـ redirect التلقائي

إذا أردت إنشاء نسخة (instance) من الـ validator يدويًا مع الاستفادة من الـ redirect التلقائي الذي توفّره الدالة `validate` في طلب (request) HTTP، فيمكنك استدعاء الدالة `validate` على نسخة validator موجودة. وإذا فشل التحقق (validation)، فسيعمل Laravel redirect للمستخدم تلقائيًا، أو، في حالة طلب XHR، [ستُرجَع استجابة (response) JSON](#validation-error-response-format):

```php
Validator::make($request->all(), [
    'title' => ['required', 'unique:posts', 'max:255'],
    'body' => ['required'],
])->validate();
```

يمكنك استخدام الدالة `validateWithBag` لتخزين رسائل الخطأ في [error bag مسمّى](#named-error-bags) إذا فشل التحقق:

```php
Validator::make($request->all(), [
    'title' => ['required', 'unique:posts', 'max:255'],
    'body' => ['required'],
])->validateWithBag('post');
```

<a name="named-error-bags"></a>
### الـ error bags المسمّاة

إذا كانت لديك عدة نماذج HTML في صفحة واحدة، فقد ترغب في تسمية `MessageBag` التي تحتوي على أخطاء التحقق (validation)، مما يتيح لك استرجاع رسائل الخطأ الخاصة بنموذج معيّن. ولتحقيق ذلك، مرّر اسمًا وسيطًا (argument) ثانيًا إلى `withErrors`:

```php
return redirect('/register')->withErrors($validator, 'login');
```

يمكنك بعد ذلك الوصول إلى نسخة `MessageBag` المسمّاة من المتغير `$errors`:

```blade
{{ $errors->login->first('email') }}
```

<a name="manual-customizing-the-error-messages"></a>
### تخصيص رسائل الخطأ

عند الحاجة، يمكنك تقديم رسائل خطأ مخصصة ليستخدمها الـ validator بدلًا من رسائل الخطأ الافتراضية التي يوفّرها Laravel. وهناك عدة طرق لتحديد الرسائل المخصصة. أولًا، يمكنك تمرير الرسائل المخصصة وسيطًا (argument) ثالثًا إلى الدالة `Validator::make`:

```php
$validator = Validator::make($input, $rules, $messages = [
    'required' => 'The :attribute field is required.',
]);
```

في هذا المثال، سيُستبدل العنصر النائب `:attribute` بالاسم الفعلي للحقل الخاضع للتحقق (validation). ويمكنك أيضًا استخدام عناصر نائبة أخرى في رسائل التحقق. على سبيل المثال:

```php
$messages = [
    'same' => 'The :attribute and :other must match.',
    'size' => 'The :attribute must be exactly :size.',
    'between' => 'The :attribute value :input is not between :min - :max.',
    'in' => 'The :attribute must be one of the following types: :values',
];
```

<a name="specifying-a-custom-message-for-a-given-attribute"></a>
#### تحديد رسالة مخصصة لسمة معيّنة

قد ترغب أحيانًا في تحديد رسالة خطأ مخصصة لسمة (attribute) محددة فقط. يمكنك فعل ذلك باستخدام صيغة «النقاط». حدّد اسم السمة أولًا، ثم القاعدة:

```php
$messages = [
    'email.required' => 'We need to know your email address!',
];
```

<a name="specifying-custom-attribute-values"></a>
#### تحديد قيم مخصصة للسمات

يتضمن كثير من رسائل الخطأ المدمجة في Laravel العنصر النائب `:attribute` الذي يُستبدل باسم الحقل أو السمة (attribute) الخاضعة للتحقق (validation). ولتخصيص القيم المستخدمة لاستبدال هذه العناصر النائبة في حقول معيّنة، يمكنك تمرير مصفوفة (array) من السمات المخصصة وسيطًا (argument) رابعًا إلى الدالة `Validator::make`:

```php
$validator = Validator::make($input, $rules, $messages, [
    'email' => 'email address',
]);
```

<a name="performing-additional-validation"></a>
### إجراء تحقق إضافي

تحتاج أحيانًا إلى إجراء تحقق (validation) إضافي بعد اكتمال التحقق الأولي. يمكنك تحقيق ذلك باستخدام الدالة `after` في الـ validator. تقبل الدالة `after` closure أو مصفوفة (array) من الكائنات القابلة للاستدعاء (callable) التي ستُستدعى بعد اكتمال التحقق. وستستقبل هذه الكائنات نسخة (instance) من `Illuminate\Validation\Validator`، مما يتيح لك إضافة رسائل خطأ إضافية عند الحاجة:

```php
use Illuminate\Support\Facades\Validator;

$validator = Validator::make(/* ... */);

$validator->after(function ($validator) {
    if ($this->somethingElseIsInvalid()) {
        $validator->errors()->add(
            'field', 'Something is wrong with this field!'
        );
    }
});

if ($validator->fails()) {
    // ...
}
```

وكما ذكرنا، تقبل الدالة `after` أيضًا مصفوفة من الكائنات القابلة للاستدعاء، وهو أمر مناسب جدًا إذا كان منطق «ما بعد التحقق» مغلّفًا في أصناف (class) قابلة للاستدعاء (invokable)، تستقبل نسخة من `Illuminate\Validation\Validator` عبر الدالة `__invoke`:

```php
use App\Validation\ValidateShippingTime;
use App\Validation\ValidateUserStatus;

$validator->after([
    new ValidateUserStatus,
    new ValidateShippingTime,
    function ($validator) {
        // ...
    },
]);
```

<a name="working-with-validated-input"></a>
## التعامل مع المدخلات التي جرى التحقق منها

بعد التحقق (validation) من صحة بيانات طلب (request) وارد باستخدام form request أو نسخة (instance) من validator أُنشئت يدويًا، قد ترغب في استرجاع بيانات الطلب التي خضعت فعلًا للتحقق. ويمكن تحقيق ذلك بعدة طرق. أولًا، يمكنك استدعاء الدالة `validated` على form request أو نسخة validator. تُرجع هذه الدالة مصفوفة (array) بالبيانات التي جرى التحقق منها:

```php
$validated = $request->validated();

$validated = $validator->validated();
```

وبدلًا من ذلك، يمكنك استدعاء الدالة `safe` على form request أو نسخة validator. تُرجع هذه الدالة نسخة من `Illuminate\Support\ValidatedInput`. ويوفّر هذا الكائن (object) الدوال `only` و`except` و`all` لاسترجاع جزء من البيانات التي جرى التحقق منها أو المصفوفة الكاملة لها:

```php
$validated = $request->safe()->only(['name', 'email']);

$validated = $request->safe()->except(['name', 'email']);

$validated = $request->safe()->all();
```

بالإضافة إلى ذلك، يمكن المرور على نسخة `Illuminate\Support\ValidatedInput` بحلقة تكرار والوصول إليها كما لو كانت مصفوفة:

```php
// Validated data may be iterated...
foreach ($request->safe() as $key => $value) {
    // ...
}

// Validated data may be accessed as an array...
$validated = $request->safe();

$email = $validated['email'];
```

وإذا أردت إضافة حقول إضافية إلى البيانات التي جرى التحقق منها، فيمكنك استدعاء الدالة `merge`:

```php
$validated = $request->safe()->merge(['name' => 'Taylor Otwell']);
```

وإذا أردت استرجاع البيانات التي جرى التحقق منها بوصفها نسخة [collection](/docs/{{version}}/collections)، فيمكنك استدعاء الدالة `collect`:

```php
$collection = $request->safe()->collect();
```

<a name="working-with-error-messages"></a>
## التعامل مع رسائل الخطأ

بعد استدعاء الدالة `errors` على نسخة (instance) من `Validator`، ستحصل على نسخة من `Illuminate\Support\MessageBag`، وفيها مجموعة من الدوال المناسبة للتعامل مع رسائل الخطأ. والمتغير `$errors` المتاح تلقائيًا في جميع الـ views هو أيضًا نسخة من الصنف `MessageBag`.

<a name="retrieving-the-first-error-message-for-a-field"></a>
#### استرجاع أول رسالة خطأ لحقل

لاسترجاع أول رسالة خطأ لحقل معيّن، استخدم الدالة `first`:

```php
$errors = $validator->errors();

echo $errors->first('email');
```

<a name="retrieving-all-error-messages-for-a-field"></a>
#### استرجاع جميع رسائل الخطأ لحقل

إذا احتجت إلى استرجاع مصفوفة (array) بجميع الرسائل الخاصة بحقل معيّن، فاستخدم الدالة `get`:

```php
foreach ($errors->get('email') as $message) {
    // ...
}
```

وإذا كنت تتحقق من حقل نموذج من نوع مصفوفة، فيمكنك استرجاع جميع الرسائل الخاصة بكل عنصر من عناصر المصفوفة باستخدام المحرف `*`:

```php
foreach ($errors->get('attachments.*') as $message) {
    // ...
}
```

<a name="retrieving-all-error-messages-for-all-fields"></a>
#### استرجاع جميع رسائل الخطأ لجميع الحقول

لاسترجاع مصفوفة (array) بجميع الرسائل لجميع الحقول، استخدم الدالة `all`:

```php
foreach ($errors->all() as $message) {
    // ...
}
```

<a name="determining-if-messages-exist-for-a-field"></a>
#### التحقق من وجود رسائل لحقل

يمكن استخدام الدالة `has` لمعرفة ما إذا كانت هناك أي رسائل خطأ لحقل معيّن:

```php
if ($errors->has('email')) {
    // ...
}
```

<a name="specifying-custom-messages-in-language-files"></a>
### تحديد رسائل مخصصة في ملفات اللغة

لكل قاعدة تحقق (validation rule) مدمجة في Laravel رسالة خطأ موجودة في الملف `lang/en/validation.php` في تطبيقك. وإذا لم يكن في تطبيقك مجلد `lang`، فيمكنك أن تطلب من Laravel إنشاءه باستخدام أمر Artisan `lang:publish`.

ستجد في الملف `lang/en/validation.php` إدخال ترجمة لكل قاعدة تحقق. ولك مطلق الحرية في تغيير هذه الرسائل أو تعديلها بحسب احتياجات تطبيقك.

بالإضافة إلى ذلك، يمكنك نسخ هذا الملف إلى مجلد لغة آخر لترجمة الرسائل إلى لغة تطبيقك. ولمعرفة المزيد عن التوطين (localization) في Laravel، اطّلع على [توثيق التوطين](/docs/{{version}}/localization) الكامل.

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel مجلد `lang`. وإذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها بواسطة أمر Artisan `lang:publish`.

<a name="custom-messages-for-specific-attributes"></a>
#### رسائل مخصصة لسمات معيّنة

يمكنك تخصيص رسائل الخطأ المستخدمة لتركيبات محددة من السمات (attribute) والقواعد داخل ملفات لغة التحقق (validation) في تطبيقك. للقيام بذلك، أضف تخصيصات رسائلك إلى المصفوفة `custom` في ملف اللغة `lang/xx/validation.php` في تطبيقك:

```php
'custom' => [
    'email' => [
        'required' => 'We need to know your email address!',
        'max' => 'Your email address is too long!'
    ],
],
```

<a name="specifying-attribute-in-language-files"></a>
### تحديد السمات في ملفات اللغة

يتضمن كثير من رسائل الخطأ المدمجة في Laravel العنصر النائب `:attribute` الذي يُستبدل باسم الحقل أو السمة (attribute) الخاضعة للتحقق (validation). وإذا أردت أن يُستبدل الجزء `:attribute` في رسالة التحقق بقيمة مخصصة، فيمكنك تحديد اسم السمة المخصص في المصفوفة `attributes` في ملف اللغة `lang/xx/validation.php`:

```php
'attributes' => [
    'email' => 'email address',
],
```

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel مجلد `lang`. وإذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها بواسطة أمر Artisan `lang:publish`.

<a name="specifying-values-in-language-files"></a>
### تحديد القيم في ملفات اللغة

تحتوي بعض رسائل الخطأ في قواعد التحقق (validation rule) المدمجة في Laravel على العنصر النائب `:value` الذي يُستبدل بالقيمة الحالية لسمة (attribute) الطلب (request). ومع ذلك، قد تحتاج أحيانًا إلى أن يُستبدل الجزء `:value` في رسالة التحقق بتمثيل مخصص للقيمة. على سبيل المثال، تأمّل القاعدة التالية التي تحدد أن رقم بطاقة الائتمان مطلوب إذا كانت قيمة `payment_type` هي `cc`:

```php
Validator::make($request->all(), [
    'credit_card_number' => ['required_if:payment_type,cc']
]);
```

إذا فشلت قاعدة التحقق هذه، فستُنتج رسالة الخطأ التالية:

```text
The credit card number field is required when payment type is cc.
```

بدلًا من عرض `cc` بوصفها قيمة نوع الدفع، يمكنك تحديد تمثيل أوضح للمستخدم للقيمة في ملف اللغة `lang/xx/validation.php` بتعريف المصفوفة `values`:

```php
'values' => [
    'payment_type' => [
        'cc' => 'credit card'
    ],
],
```

> [!NOTE]
> افتراضيًا، لا يتضمن الهيكل الأساسي لتطبيق Laravel مجلد `lang`. وإذا أردت تخصيص ملفات اللغة في Laravel، فيمكنك نشرها بواسطة أمر Artisan `lang:publish`.

بعد تعريف هذه القيمة، ستُنتج قاعدة التحقق رسالة الخطأ التالية:

```text
The credit card number field is required when payment type is credit card.
```

<a name="available-validation-rules"></a>
## قواعد التحقق المتاحة

فيما يلي قائمة بجميع قواعد التحقق (validation rule) المتاحة ووظيفة كل منها:

<style>
    .collection-method-list > p {
        columns: 10.8em 3; -moz-columns: 10.8em 3; -webkit-columns: 10.8em 3;
    }

    .collection-method-list a {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>

#### القيم المنطقية

<div class="collection-method-list" markdown="1">

[Accepted](#rule-accepted)
[Accepted If](#rule-accepted-if)
[Boolean](#rule-boolean)
[Declined](#rule-declined)
[Declined If](#rule-declined-if)

</div>

#### السلاسل النصية

<div class="collection-method-list" markdown="1">

[Active URL](#rule-active-url)
[Alpha](#rule-alpha)
[Alpha Dash](#rule-alpha-dash)
[Alpha Numeric](#rule-alpha-num)
[Ascii](#rule-ascii)
[Confirmed](#rule-confirmed)
[Current Password](#rule-current-password)
[Different](#rule-different)
[Doesnt Start With](#rule-doesnt-start-with)
[Doesnt End With](#rule-doesnt-end-with)
[Email](#rule-email)
[Ends With](#rule-ends-with)
[Enum](#rule-enum)
[Hex Color](#rule-hex-color)
[In](#rule-in)
[IP Address](#rule-ip)
[JSON](#rule-json)
[Lowercase](#rule-lowercase)
[MAC Address](#rule-mac)
[Max](#rule-max)
[Min](#rule-min)
[Not In](#rule-not-in)
[Regular Expression](#rule-regex)
[Not Regular Expression](#rule-not-regex)
[Same](#rule-same)
[Size](#rule-size)
[Starts With](#rule-starts-with)
[String](#rule-string)
[Uppercase](#rule-uppercase)
[URL](#rule-url)
[ULID](#rule-ulid)
[UUID](#rule-uuid)

</div>

#### الأعداد

<div class="collection-method-list" markdown="1">

[Between](#rule-between)
[Decimal](#rule-decimal)
[Different](#rule-different)
[Digits](#rule-digits)
[Digits Between](#rule-digits-between)
[Greater Than](#rule-gt)
[Greater Than Or Equal](#rule-gte)
[Integer](#rule-integer)
[Less Than](#rule-lt)
[Less Than Or Equal](#rule-lte)
[Max](#rule-max)
[Max Digits](#rule-max-digits)
[Min](#rule-min)
[Min Digits](#rule-min-digits)
[Multiple Of](#rule-multiple-of)
[Numeric](#rule-numeric)
[Same](#rule-same)
[Size](#rule-size)

</div>

#### المصفوفات

<div class="collection-method-list" markdown="1">

[Array](#rule-array)
[Array Keys](#rule-array-keys)
[Between](#rule-between)
[Contains](#rule-contains)
[Doesnt Contain](#rule-doesnt-contain)
[Distinct](#rule-distinct)
[In Array](#rule-in-array)
[In Array Keys](#rule-in-array-keys)
[List](#rule-list)
[Max](#rule-max)
[Min](#rule-min)
[Size](#rule-size)

</div>

#### التواريخ

<div class="collection-method-list" markdown="1">

[After](#rule-after)
[After Or Equal](#rule-after-or-equal)
[Before](#rule-before)
[Before Or Equal](#rule-before-or-equal)
[Date](#rule-date)
[Date Equals](#rule-date-equals)
[Date Format](#rule-date-format)
[Different](#rule-different)
[Timezone](#rule-timezone)

</div>

#### الملفات

<div class="collection-method-list" markdown="1">

[Between](#rule-between)
[Dimensions](#rule-dimensions)
[Encoding](#rule-encoding)
[Extensions](#rule-extensions)
[File](#rule-file)
[Image](#rule-image)
[Max](#rule-max)
[Min](#rule-min)
[MIME Types](#rule-mimetypes)
[MIME Type By File Extension](#rule-mimes)
[Size](#rule-size)

</div>

#### قاعدة البيانات

<div class="collection-method-list" markdown="1">

[Exists](#rule-exists)
[Unique](#rule-unique)

</div>

#### الأدوات المساعدة

<div class="collection-method-list" markdown="1">

[Any Of](#rule-anyof)
[Bail](#rule-bail)
[Exclude](#rule-exclude)
[Exclude If](#rule-exclude-if)
[Exclude Unless](#rule-exclude-unless)
[Exclude With](#rule-exclude-with)
[Exclude Without](#rule-exclude-without)
[Filled](#rule-filled)
[Missing](#rule-missing)
[Missing If](#rule-missing-if)
[Missing Unless](#rule-missing-unless)
[Missing With](#rule-missing-with)
[Missing With All](#rule-missing-with-all)
[Nullable](#rule-nullable)
[Present](#rule-present)
[Present If](#rule-present-if)
[Present Unless](#rule-present-unless)
[Present With](#rule-present-with)
[Present With All](#rule-present-with-all)
[Prohibited](#rule-prohibited)
[Prohibited If](#rule-prohibited-if)
[Prohibited If Accepted](#rule-prohibited-if-accepted)
[Prohibited If Declined](#rule-prohibited-if-declined)
[Prohibited Unless](#rule-prohibited-unless)
[Prohibits](#rule-prohibits)
[Required](#rule-required)
[Required If](#rule-required-if)
[Required If Accepted](#rule-required-if-accepted)
[Required If Declined](#rule-required-if-declined)
[Required Unless](#rule-required-unless)
[Required With](#rule-required-with)
[Required With All](#rule-required-with-all)
[Required Without](#rule-required-without)
[Required Without All](#rule-required-without-all)
[Required Array Keys](#rule-required-array-keys)
[Sometimes](#validating-when-present)

</div>

<a name="rule-builders"></a>
### منشئات القواعد

بالإضافة إلى السلاسل النصية (string)، يمكن تعريف كثير من قواعد التحقق (validation) باستخدام دوال الصنف `Illuminate\Validation\Rule`. توفّر هذه الدوال (method) الإكمال التلقائي في الـ IDE ويمكن دمجها مع القواعد المكتوبة بصيغة السلاسل النصية:

```php
use Illuminate\Validation\Rule;

'name' => [Rule::required(), Rule::string()->max(255)],
'terms' => [Rule::accepted()],
'enabled' => [Rule::boolean()],
'website' => [Rule::nullable(), Rule::activeUrl()],
```

تستخدم أسماء الدوال صيغة camel case، مثل `Rule::hexColor()` و`Rule::macAddress()` و`Rule::requiredArrayKeys(['name', 'email'])`. أما القواعد التي تعتمد على حقول أخرى فتقبل أسماء الحقول أو قيم المقارنة وسائط (argument):

```php
'terms' => [Rule::acceptedIf('account_type', ['personal', 'business'])],
'nickname' => [Rule::excludeWith('name')],
'email' => [Rule::requiredWithout(['phone', 'mobile'])],
'settings' => [Rule::presentIf('account_type', 'business')],
```

تقبل الدوال `acceptedIf` و`declinedIf` و`missingIf` و`missingUnless` و`presentIf` و`presentUnless` قيمة مقارنة واحدة أو مصفوفة (array) من قيم المقارنة. أما دوال مثل `requiredWith` و`requiredWithAll` و`requiredWithout` و`requiredWithoutAll` و`missingWith` و`missingWithAll` و`presentWith` و`presentWithAll` و`prohibits` فتقبل مصفوفة من أسماء الحقول أو عدة وسائط من أسماء الحقول.

ويمكن أيضًا تعريف التعابير النمطية (regular expression) باستخدام الدالتين `regex` و`notRegex`:

```php
'username' => [Rule::required(), Rule::regex('/^[a-z]+$/i')],
'code' => [Rule::notRegex('/^test-/i')],
```

<a name="rule-accepted"></a>
#### accepted

يجب أن يكون الحقل الخاضع للتحقق (validation) `"yes"` أو `"on"` أو `1` أو `"1"` أو `true` أو `"true"`. وهذا مفيد للتحقق من قبول «شروط الخدمة» أو الحقول المشابهة.

<a name="rule-accepted-if"></a>
#### accepted_if:anotherfield,value,...

يجب أن يكون الحقل الخاضع للتحقق (validation) `"yes"` أو `"on"` أو `1` أو `"1"` أو `true` أو `"true"` إذا كان حقل آخر خاضع للتحقق مساويًا لقيمة محددة. وهذا مفيد للتحقق من قبول «شروط الخدمة» أو الحقول المشابهة.

<a name="rule-active-url"></a>
#### active_url

يجب أن يكون للحقل الخاضع للتحقق (validation) سجل A أو AAAA صالح بحسب دالة PHP `dns_get_record`. ويُستخرج اسم المضيف من الـ URL المقدَّم باستخدام دالة PHP `parse_url` قبل تمريره إلى `dns_get_record`.

عند اختبار قواعد التحقق التي تُجري عمليات بحث في DNS، مثل `active_url` و`email:dns`، يمكنك استخدام الدالة `Validator::fakeDnsLookups`. تعمل هذه الدالة fake لعمليات بحث DNS مع الإبقاء على بقية سلوك التحقق في القواعد:

```php
use Illuminate\Support\Facades\Validator;

Validator::fakeDnsLookups();
```

<a name="rule-after"></a>
#### after:_date_

يجب أن يكون الحقل الخاضع للتحقق (validation) قيمة لاحقة لتاريخ معيّن. وتُمرَّر التواريخ إلى دالة PHP `strtotime` لتحويلها إلى نسخة `DateTime` صالحة:

```php
'start_date' => ['required', 'date', 'after:tomorrow']
```

وبدلًا من تمرير سلسلة نصية (string) تمثّل تاريخًا لتقيّمها `strtotime`، يمكنك تحديد حقل آخر يُقارَن به التاريخ:

```php
'finish_date' => ['required', 'date', 'after:start_date']
```

وللتسهيل، يمكن إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [
    'required',
    Rule::date()->after(today()->addDays(7)),
],
```

يمكن استخدام الدالتين `afterToday` و`todayOrAfter` للتعبير بسلاسة عن أن التاريخ يجب أن يكون بعد اليوم، أو اليوم أو بعده، على التوالي:

```php
'start_date' => [
    'required',
    Rule::date()->afterToday(),
],
```

<a name="rule-after-or-equal"></a>
#### after\_or\_equal:_date_

يجب أن يكون الحقل الخاضع للتحقق (validation) قيمة لاحقة للتاريخ المحدد أو مساوية له. لمزيد من المعلومات، راجع القاعدة [after](#rule-after).

وللتسهيل، يمكن إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [
    'required',
    Rule::date()->afterOrEqual(today()->addDays(7)),
],
```

<a name="rule-anyof"></a>
#### anyOf

تتيح لك قاعدة التحقق (validation) `Rule::anyOf` تحديد أن الحقل الخاضع للتحقق يجب أن يستوفي أيًّا من مجموعات قواعد التحقق المحددة. على سبيل المثال، ستتحقق القاعدة التالية من أن الحقل `username` إما عنوان بريد إلكتروني أو سلسلة نصية (string) أبجدية رقمية (تشمل الشرطات) طولها 6 محارف على الأقل:

```php
use Illuminate\Validation\Rule;

'username' => [
    'required',
    Rule::anyOf([
        ['string', 'email'],
        ['string', 'alpha_dash', 'min:6'],
    ]),
],
```

<a name="rule-alpha"></a>
#### alpha

يجب أن يتكون الحقل الخاضع للتحقق (validation) بالكامل من محارف أبجدية بصيغة Unicode مضمّنة في [\p{L}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AL%3A%5D&g=&i=) و[\p{M}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AM%3A%5D&g=&i=).

ولتقييد قاعدة التحقق هذه بالمحارف ضمن نطاق ASCII (`a-z` و`A-Z`)، يمكنك تمرير الخيار `ascii` إلى القاعدة:

```php
'username' => ['alpha:ascii'],
```

<a name="rule-alpha-dash"></a>
#### alpha_dash

يجب أن يتكون الحقل الخاضع للتحقق (validation) بالكامل من محارف أبجدية رقمية بصيغة Unicode مضمّنة في [\p{L}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AL%3A%5D&g=&i=) و[\p{M}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AM%3A%5D&g=&i=) و[\p{N}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AN%3A%5D&g=&i=)، إضافة إلى الشرطات (`-`) والشرطات السفلية (`_`) بصيغة ASCII.

ولتقييد قاعدة التحقق هذه بالمحارف ضمن نطاق ASCII (`a-z` و`A-Z` و`0-9`)، يمكنك تمرير الخيار `ascii` إلى القاعدة:

```php
'username' => ['alpha_dash:ascii'],
```

<a name="rule-alpha-num"></a>
#### alpha_num

يجب أن يتكون الحقل الخاضع للتحقق (validation) بالكامل من محارف أبجدية رقمية بصيغة Unicode مضمّنة في [\p{L}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AL%3A%5D&g=&i=) و[\p{M}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AM%3A%5D&g=&i=) و[\p{N}](https://util.unicode.org/UnicodeJsps/list-unicodeset.jsp?a=%5B%3AN%3A%5D&g=&i=).

ولتقييد قاعدة التحقق هذه بالمحارف ضمن نطاق ASCII (`a-z` و`A-Z` و`0-9`)، يمكنك تمرير الخيار `ascii` إلى القاعدة:

```php
'username' => ['alpha_num:ascii'],
```

<a name="rule-array"></a>
#### array

يجب أن يكون الحقل الخاضع للتحقق (validation) من نوع `array` في PHP.

وعند تمرير قيم إضافية إلى القاعدة `array`، يجب أن يكون كل مفتاح في المصفوفة (array) المُدخلة موجودًا ضمن قائمة القيم الممرَّرة إلى القاعدة. في المثال التالي، المفتاح `admin` في المصفوفة المُدخلة غير صالح لأنه غير موجود ضمن قائمة القيم الممرَّرة إلى القاعدة `array`:

```php
use Illuminate\Support\Facades\Validator;

$input = [
    'user' => [
        'name' => 'Taylor Otwell',
        'username' => 'taylorotwell',
        'admin' => true,
    ],
];

Validator::make($input, [
    'user' => ['array:name,username'],
]);
```

بوجه عام، ينبغي أن تحدد دائمًا مفاتيح المصفوفة المسموح بوجودها داخل مصفوفتك.

<a name="rule-array-keys"></a>
#### array_keys:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) من نوع `array` في PHP وجميع مفاتيحه مضمّنة في القائمة المحددة. ويجب تقديم مفتاح واحد على الأقل:

```php
'user' => ['array_keys:name,username'],
```

وللتسهيل، يمكنك استخدام الدالة `Rule::arrayKeys`:

```php
'user' => [Rule::arrayKeys('name', 'username')],
```

<a name="rule-ascii"></a>
#### ascii

يجب أن يتكون الحقل الخاضع للتحقق (validation) بالكامل من محارف ASCII ذات 7 بتات.

<a name="rule-bail"></a>
#### bail

إيقاف تشغيل قواعد التحقق (validation) على الحقل بعد أول فشل في التحقق.

بينما لا تُوقف القاعدة `bail` التحقق إلا من الحقل المحدد عند مواجهة فشل، فإن الدالة `stopOnFirstFailure` تُبلغ الـ validator بأن يتوقف عن التحقق من جميع السمات (attribute) بمجرد حدوث أول فشل:

```php
if ($validator->stopOnFirstFailure()->fails()) {
    // ...
}
```

<a name="rule-before"></a>
#### before:_date_

يجب أن يكون الحقل الخاضع للتحقق (validation) قيمة سابقة لتاريخ معيّن. وتُمرَّر التواريخ إلى دالة PHP `strtotime` لتحويلها إلى نسخة `DateTime` صالحة. بالإضافة إلى ذلك، وكما في القاعدة [after](#rule-after)، يمكن تقديم اسم حقل آخر خاضع للتحقق بوصفه قيمة `date`.

وللتسهيل، يمكن أيضًا إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [
    'required',
    Rule::date()->before(today()->subDays(7)),
],
```

يمكن استخدام الدالتين `beforeToday` و`todayOrBefore` للتعبير بسلاسة عن أن التاريخ يجب أن يكون قبل اليوم، أو اليوم أو قبله، على التوالي:

```php
'start_date' => [
    'required',
    Rule::date()->beforeToday(),
],
```

<a name="rule-before-or-equal"></a>
#### before\_or\_equal:_date_

يجب أن يكون الحقل الخاضع للتحقق (validation) قيمة سابقة لتاريخ معيّن أو مساوية له. وتُمرَّر التواريخ إلى دالة PHP `strtotime` لتحويلها إلى نسخة `DateTime` صالحة. بالإضافة إلى ذلك، وكما في القاعدة [after](#rule-after)، يمكن تقديم اسم حقل آخر خاضع للتحقق بوصفه قيمة `date`.

وللتسهيل، يمكن أيضًا إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [
    'required',
    Rule::date()->beforeOrEqual(today()->subDays(7)),
],
```

<a name="rule-between"></a>
#### between:_min_,_max_

يجب أن يكون حجم الحقل الخاضع للتحقق (validation) بين _min_ و_max_ المحددين (بما في ذلك الحدّان). وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات بالطريقة نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-boolean"></a>
#### boolean

يجب أن يكون الحقل الخاضع للتحقق (validation) قابلًا للتحويل إلى قيمة منطقية (boolean). والمدخلات المقبولة هي `true` و`false` و`1` و`0` و`"1"` و`"0"`.

يمكنك استخدام المعامل `strict` لعدّ الحقل صالحًا فقط إذا كانت قيمته `true` أو `false`:

```php
'foo' => ['boolean:strict']
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::boolean` وتمرير `true` لتفعيل التحقق الصارم:

```php
'foo' => [Rule::boolean(true)],
```

<a name="rule-confirmed"></a>
#### confirmed

يجب أن يكون للحقل الخاضع للتحقق (validation) حقل مطابق باسم `{field}_confirmation`. على سبيل المثال، إذا كان الحقل الخاضع للتحقق هو `password`، فيجب أن يكون الحقل المطابق `password_confirmation` موجودًا في المدخلات.

ويمكنك أيضًا تمرير اسم مخصص لحقل التأكيد. على سبيل المثال، ستتوقع القاعدة `confirmed:repeat_username` أن يطابق الحقل `repeat_username` الحقل الخاضع للتحقق.

ويمكنك أيضًا استخدام الدالة `Rule::confirmed` وتحديد حقل تأكيد مخصص عبر الدالة `customField`:

```php
'username' => [Rule::confirmed()->customField('repeat_username')],
```

<a name="rule-contains"></a>
#### contains:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) مصفوفة (array) تحتوي على جميع قيم المعاملات (parameter) المحددة. ولأن هذه القاعدة تتطلب غالبًا استخدام `implode` على مصفوفة، يمكن استخدام الدالة `Rule::contains` لإنشاء القاعدة بسلاسة:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'roles' => [
        'required',
        'array',
        Rule::contains(['admin', 'editor']),
    ],
]);
```

<a name="rule-doesnt-contain"></a>
#### doesnt_contain:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) مصفوفة (array) لا تحتوي على أي من قيم المعاملات (parameter) المحددة. ولأن هذه القاعدة تتطلب غالبًا استخدام `implode` على مصفوفة، يمكن استخدام الدالة `Rule::doesntContain` لإنشاء القاعدة بسلاسة:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'roles' => [
        'required',
        'array',
        Rule::doesntContain(['admin', 'editor']),
    ],
]);
```

<a name="rule-current-password"></a>
#### current_password

يجب أن يطابق الحقل الخاضع للتحقق (validation) كلمة مرور المستخدم المصادَق عليه. ويمكنك تحديد [الـ guard الخاص بالمصادقة (authentication)](/docs/{{version}}/authentication) باستخدام المعامل (parameter) الأول للقاعدة:

```php
'password' => ['current_password:api']
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::currentPassword` وتحديد الـ guard الخاص بالمصادقة عبر الدالة `guard`:

```php
'password' => [Rule::currentPassword()->guard('api')],
```

<a name="rule-date"></a>
#### date

يجب أن يكون الحقل الخاضع للتحقق (validation) تاريخًا صالحًا وغير نسبي بحسب دالة PHP `strtotime`.

<a name="rule-date-equals"></a>
#### date_equals:_date_

يجب أن يكون الحقل الخاضع للتحقق (validation) مساويًا للتاريخ المحدد. وتُمرَّر التواريخ إلى دالة PHP `strtotime` لتحويلها إلى نسخة `DateTime` صالحة.

وللتسهيل، يمكن إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [Rule::date()->equals('2026-01-01')],
```

تقبل الدالة `equals` سلسلة نصية (string) تمثّل تاريخًا، أو نسخة (instance) من `DateTimeInterface`، أو اسم حقل آخر للمقارنة معه.

<a name="rule-date-format"></a>
#### date_format:_format_,...

يجب أن يطابق الحقل الخاضع للتحقق (validation) إحدى _الصيغ_ المحددة. ينبغي أن تستخدم **إما** `date` **أو** `date_format` عند التحقق من حقل، وليس كليهما. وتدعم قاعدة التحقق هذه جميع الصيغ التي يدعمها الصنف (class) [DateTime](https://www.php.net/manual/en/class.datetime.php) في PHP.

وللتسهيل، يمكن إنشاء القواعد المعتمدة على التواريخ باستخدام منشئ القواعد السلس (fluent) `date`:

```php
use Illuminate\Validation\Rule;

'start_date' => [
    'required',
    Rule::date()->format('Y-m-d'),
],
```

<a name="rule-decimal"></a>
#### decimal:_min_,_max_

يجب أن يكون الحقل الخاضع للتحقق (validation) عددًا ويحتوي على العدد المحدد من المنازل العشرية:

```php
// Must have exactly two decimal places (9.99)...
'price' => ['decimal:2']

// Must have between 2 and 4 decimal places...
'price' => ['decimal:2,4']
```

<a name="rule-declined"></a>
#### declined

يجب أن يكون الحقل الخاضع للتحقق (validation) `"no"` أو `"off"` أو `0` أو `"0"` أو `false` أو `"false"`.

<a name="rule-declined-if"></a>
#### declined_if:anotherfield,value,...

يجب أن يكون الحقل الخاضع للتحقق (validation) `"no"` أو `"off"` أو `0` أو `"0"` أو `false` أو `"false"` إذا كان حقل آخر خاضع للتحقق مساويًا لقيمة محددة.

<a name="rule-different"></a>
#### different:_field_

يجب أن تختلف قيمة الحقل الخاضع للتحقق (validation) عن قيمة _field_.

<a name="rule-digits"></a>
#### digits:_value_

يجب أن يكون طول العدد الصحيح (integer) الخاضع للتحقق (validation) مساويًا تمامًا لـ _value_.

<a name="rule-digits-between"></a>
#### digits_between:_min_,_max_

يجب أن يكون طول العدد الصحيح (integer) الخاضع للتحقق (validation) بين _min_ و_max_ المحددين.

<a name="rule-dimensions"></a>
#### dimensions

يجب أن يكون الملف الخاضع للتحقق (validation) صورة تستوفي قيود (constraint) الأبعاد المحددة في معاملات (parameter) القاعدة:

```php
'avatar' => ['dimensions:min_width=100,min_height=200']
```

القيود المتاحة هي: _min\_width_ و_max\_width_ و_min\_height_ و_max\_height_ و_width_ و_height_ و_ratio_ و_min\_ratio_ و_max\_ratio_.

يجب أن يُعبَّر عن القيد _ratio_ بالعرض مقسومًا على الارتفاع. ويمكن تحديده بكسر مثل `3/2` أو بعدد عشري مثل `1.5`:

```php
'avatar' => ['dimensions:ratio=3/2']
```

ويمكن استخدام القيدين _min\_ratio_ و_max\_ratio_ لتحديد نطاق من نسب الأبعاد المقبولة:

```php
'avatar' => ['dimensions:min_ratio=1/2,max_ratio=3/2']
```

ولأن هذه القاعدة تتطلب عدة وسائط (argument)، فمن الأنسب غالبًا استخدام الدالة `Rule::dimensions` لإنشاء القاعدة بسلاسة:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'avatar' => [
        'required',
        Rule::dimensions()
            ->maxWidth(1000)
            ->maxHeight(500)
            ->ratio(3 / 2),
    ],
]);
```

ويمكنك أيضًا استخدام الدوال `minRatio` و`maxRatio` و`ratioBetween` لتعريف قيود النسبة بسلاسة:

```php
Rule::dimensions()->ratioBetween(min: 1 / 2, max: 3 / 2);
```

<a name="rule-distinct"></a>
#### distinct

عند التحقق (validation) من المصفوفات (array)، يجب ألا تحتوي قيم الحقل الخاضع للتحقق على أي تكرار:

```php
'foo.*.id' => ['distinct']
```

تستخدم القاعدة distinct مقارنات متساهلة للمتغيرات (variable) افتراضيًا. ولاستخدام المقارنات الصارمة، يمكنك إضافة المعامل `strict` إلى تعريف قاعدة التحقق:

```php
'foo.*.id' => ['distinct:strict']
```

ويمكنك إضافة `ignore_case` إلى وسائط (argument) قاعدة التحقق لجعلها تتجاهل اختلاف حالة الأحرف:

```php
'foo.*.id' => ['distinct:ignore_case']
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::distinct` وربط الدالتين `strict` و`ignoreCase` بها عند الحاجة:

```php
'foo.*.id' => [Rule::distinct()->strict()->ignoreCase()],
```

<a name="rule-doesnt-start-with"></a>
#### doesnt_start_with:_foo_,_bar_,...

يجب ألا يبدأ الحقل الخاضع للتحقق (validation) بإحدى القيم المحددة.

<a name="rule-doesnt-end-with"></a>
#### doesnt_end_with:_foo_,_bar_,...

يجب ألا ينتهي الحقل الخاضع للتحقق (validation) بإحدى القيم المحددة.

<a name="rule-email"></a>
#### email

يجب أن يكون الحقل الخاضع للتحقق (validation) بصيغة عنوان بريد إلكتروني. تستخدم قاعدة التحقق هذه الـ package [egulias/email-validator](https://github.com/egulias/EmailValidator) للتحقق من عنوان البريد الإلكتروني. وافتراضيًا يُطبَّق الـ validator `RFCValidation`، لكن يمكنك تطبيق أنماط تحقق أخرى أيضًا:

```php
'email' => ['email:rfc,dns']
```

سيطبّق المثال أعلاه عمليتَي التحقق `RFCValidation` و`DNSCheckValidation`. وهذه قائمة كاملة بأنماط التحقق التي يمكنك تطبيقها:

<div class="content-list" markdown="1">

- `rfc`: `RFCValidation` - يتحقق من عنوان البريد الإلكتروني وفق [مواصفات RFC المدعومة](https://github.com/egulias/EmailValidator?tab=readme-ov-file#supported-rfcs).
- `strict`: `NoRFCWarningsValidation` - يتحقق من البريد الإلكتروني وفق [مواصفات RFC المدعومة](https://github.com/egulias/EmailValidator?tab=readme-ov-file#supported-rfcs)، ويفشل عند العثور على تحذيرات (مثل النقاط في النهاية والنقاط المتتالية المتعددة).
- `dns`: `DNSCheckValidation` - يتأكد من أن نطاق عنوان البريد الإلكتروني له سجل MX صالح.
- `spoof`: `SpoofCheckValidation` - يتأكد من أن عنوان البريد الإلكتروني لا يحتوي على محارف Unicode متشابهة الشكل أو خادعة.
- `filter`: `FilterEmailValidation` - يتأكد من أن عنوان البريد الإلكتروني صالح وفق دالة PHP `filter_var`.
- `filter_unicode`: `FilterEmailValidation::unicode()` - يتأكد من أن عنوان البريد الإلكتروني صالح وفق دالة PHP `filter_var`، مع السماح ببعض محارف Unicode.

</div>

وللتسهيل، يمكن إنشاء قواعد التحقق من البريد الإلكتروني باستخدام منشئ القواعد السلس (fluent):

```php
use Illuminate\Validation\Rule;

$request->validate([
    'email' => [
        'required',
        Rule::email()
            ->rfcCompliant(strict: false)
            ->validateMxRecord()
            ->preventSpoofing()
    ],
]);
```

يُجري الـ validator `dns` عملية بحث حقيقية في DNS للتأكد من أن نطاق العنوان له سجل MX صالح. ولا يحدد ما إذا كان صندوق بريد معيّن موجودًا فعلًا.

وبما أنه لا ينبغي أن تعتمد اختباراتك على عمليات بحث DNS حقيقية، يمكنك استخدام الدالة `Validator::fakeDnsLookups` من أجل [عمل fake لعمليات بحث DNS](#rule-active-url) مع استمرار تشغيل أي عمليات تحقق أخرى مطلوبة، مثل `rfc`:

```php
use Illuminate\Support\Facades\Validator;

Validator::fakeDnsLookups();
```

وهذا يتيح لتطبيقك مواصلة استخدام قواعد التحقق الحالية أثناء الاختبار:

```php
'email' => ['required', 'email:rfc,dns'],
```

> [!WARNING]
> يتطلب الـ validator `dns` والـ validator `spoof` وجود امتداد PHP `intl`.

<a name="rule-encoding"></a>
#### encoding:*encoding_type*

يجب أن يطابق الحقل الخاضع للتحقق (validation) ترميز المحارف المحدد. تستخدم هذه القاعدة دالة PHP `mb_check_encoding` للتحقق من ترميز الملف أو القيمة النصية (string) المعطاة. وللتسهيل، يمكن إنشاء القاعدة `encoding` باستخدام منشئ قواعد الملفات السلس (fluent) في Laravel:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\File;

Validator::validate($input, [
    'attachment' => [
        'required',
        File::types(['csv'])
            ->encoding('utf-8'),
    ],
]);
```

<a name="rule-ends-with"></a>
#### ends_with:_foo_,_bar_,...

يجب أن ينتهي الحقل الخاضع للتحقق (validation) بإحدى القيم المحددة.

<a name="rule-enum"></a>
#### enum

القاعدة `Enum` قاعدة قائمة على صنف (class) تتحقق مما إذا كان الحقل الخاضع للتحقق (validation) يحتوي على قيمة enum صالحة. تقبل القاعدة `Enum` اسم الـ enum وسيطًا (argument) وحيدًا في الـ constructor. وعند التحقق من القيم الأولية، ينبغي تمرير backed enum إلى القاعدة `Enum`:

```php
use App\Enums\ServerStatus;
use Illuminate\Validation\Rule;

$request->validate([
    'status' => [Rule::enum(ServerStatus::class)],
]);
```

يمكن استخدام الدالتين `only` و`except` في القاعدة `Enum` لتحديد حالات الـ enum التي تُعدّ صالحة:

```php
Rule::enum(ServerStatus::class)
    ->only([ServerStatus::Pending, ServerStatus::Active]);

Rule::enum(ServerStatus::class)
    ->except([ServerStatus::Pending, ServerStatus::Active]);
```

ويمكن استخدام الدالة `when` لتعديل القاعدة `Enum` بشكل مشروط:

```php
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

Rule::enum(ServerStatus::class)
    ->when(
        Auth::user()->isAdmin(),
        fn ($rule) => $rule->only(...),
        fn ($rule) => $rule->only(...),
    );
```

<a name="rule-exclude"></a>
#### exclude

سيُستبعد الحقل الخاضع للتحقق (validation) من بيانات الطلب (request) التي تُرجعها الدالتان `validate` و`validated`.

<a name="rule-exclude-if"></a>
#### exclude_if:_anotherfield_,_value_

سيُستبعد الحقل الخاضع للتحقق (validation) من بيانات الطلب (request) التي تُرجعها الدالتان `validate` و`validated` إذا كان الحقل _anotherfield_ مساويًا لـ _value_.

وإذا احتجت إلى منطق استبعاد شرطي معقّد، فيمكنك استخدام الدالة `Rule::excludeIf`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان يجب استبعاد الحقل الخاضع للتحقق:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::excludeIf($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::excludeIf(fn () => $request->user()->is_admin)],
]);
```

<a name="rule-exclude-unless"></a>
#### exclude_unless:_anotherfield_,_value_

سيُستبعد الحقل الخاضع للتحقق (validation) من بيانات الطلب (request) التي تُرجعها الدالتان `validate` و`validated` ما لم يكن الحقل _anotherfield_ مساويًا لـ _value_. وإذا كانت _value_ هي `null` (`exclude_unless:name,null`)، فسيُستبعد الحقل الخاضع للتحقق ما لم يكن حقل المقارنة `null` أو غائبًا عن بيانات الطلب.

وإذا احتجت إلى منطق استبعاد شرطي معقّد، فيمكنك استخدام الدالة `Rule::excludeUnless`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان يجب عدم استبعاد الحقل الخاضع للتحقق:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::excludeUnless($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::excludeUnless(fn () => $request->user()->is_admin)],
]);
```

<a name="rule-exclude-with"></a>
#### exclude_with:_anotherfield_

سيُستبعد الحقل الخاضع للتحقق (validation) من بيانات الطلب (request) التي تُرجعها الدالتان `validate` و`validated` إذا كان الحقل _anotherfield_ موجودًا.

<a name="rule-exclude-without"></a>
#### exclude_without:_anotherfield_

سيُستبعد الحقل الخاضع للتحقق (validation) من بيانات الطلب (request) التي تُرجعها الدالتان `validate` و`validated` إذا لم يكن الحقل _anotherfield_ موجودًا.

<a name="rule-exists"></a>
#### exists:_table_,_column_

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا في جدول معيّن في قاعدة البيانات.

<a name="basic-usage-of-exists-rule"></a>
#### الاستخدام الأساسي للقاعدة Exists

```php
'state' => ['exists:states']
```

إذا لم يُحدَّد الخيار `column`، فسيُستخدم اسم الحقل. ففي هذه الحالة، ستتحقق القاعدة من أن جدول قاعدة البيانات `states` يحتوي على سجل تطابق قيمة عموده `state` قيمةَ السمة `state` في الطلب (request).

<a name="specifying-a-custom-column-name"></a>
#### تحديد اسم عمود مخصص

يمكنك أن تحدّد صراحةً اسم عمود قاعدة البيانات الذي ينبغي أن تستخدمه قاعدة التحقق (validation) بوضعه بعد اسم جدول قاعدة البيانات:

```php
'state' => ['exists:states,abbreviation']
```

وقد تحتاج أحيانًا إلى تحديد اتصال معيّن بقاعدة البيانات ليُستخدم في الـ query `exists`. يمكنك تحقيق ذلك بإضافة اسم الاتصال قبل اسم الجدول:

```php
'email' => ['exists:connection.staff,email']
```

وبدلًا من تحديد اسم الجدول مباشرةً، يمكنك تحديد Eloquent model الذي ينبغي استخدامه لتحديد اسم الجدول:

```php
'user_id' => ['exists:App\Models\User,id']
```

وإذا أردت تخصيص الـ query الذي تنفّذه قاعدة التحقق، فيمكنك استخدام الصنف `Rule` لتعريف القاعدة بسلاسة.

```php
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'email' => [
        'required',
        Rule::exists('staff')->where(function (Builder $query) {
            $query->where('account_id', 1);
        }),
    ],
]);
```

ويمكنك أن تحدّد صراحةً اسم عمود قاعدة البيانات الذي ينبغي أن تستخدمه القاعدة `exists` المُنشأة بواسطة الدالة `Rule::exists` بتمرير اسم العمود وسيطًا (argument) ثانيًا إلى الدالة `exists`:

```php
'state' => [Rule::exists('states', 'abbreviation')],
```

وقد ترغب أحيانًا في التحقق مما إذا كانت مصفوفة (array) من القيم موجودة في قاعدة البيانات. يمكنك فعل ذلك بإضافة القاعدتين `exists` و[array](#rule-array) معًا إلى الحقل الخاضع للتحقق:

```php
'states' => ['array', Rule::exists('states', 'abbreviation')],
```

وعند إسناد هاتين القاعدتين إلى حقل، سيبني Laravel تلقائيًا query واحدًا لتحديد ما إذا كانت جميع القيم المعطاة موجودة في الجدول المحدد.

<a name="rule-extensions"></a>
#### extensions:_foo_,_bar_,...

يجب أن يكون للملف الخاضع للتحقق (validation) امتداد حدّده المستخدم يطابق أحد الامتدادات المدرجة:

```php
'photo' => ['required', 'extensions:jpg,png'],
```

> [!WARNING]
> يجب ألا تعتمد أبدًا على التحقق من الملف بامتداده الذي حدّده المستخدم وحده. وينبغي عادةً استخدام هذه القاعدة دائمًا مع القاعدة [mimes](#rule-mimes) أو [mimetypes](#rule-mimetypes).

<a name="rule-file"></a>
#### file

يجب أن يكون الحقل الخاضع للتحقق (validation) ملفًا جرى رفعه بنجاح.

<a name="rule-filled"></a>
#### filled

يجب ألا يكون الحقل الخاضع للتحقق (validation) فارغًا عند وجوده.

<a name="rule-gt"></a>
#### gt:_field_

يجب أن يكون الحقل الخاضع للتحقق (validation) أكبر من _field_ أو _value_ المحددة. ويجب أن يكون الحقلان من النوع نفسه. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات وفق الاصطلاحات نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-gte"></a>
#### gte:_field_

يجب أن يكون الحقل الخاضع للتحقق (validation) أكبر من _field_ أو _value_ المحددة أو مساويًا لها. ويجب أن يكون الحقلان من النوع نفسه. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات وفق الاصطلاحات نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-hex-color"></a>
#### hex_color

يجب أن يحتوي الحقل الخاضع للتحقق (validation) على قيمة لون صالحة بالصيغة [الست عشرية](https://developer.mozilla.org/en-US/docs/Web/CSS/hex-color).

<a name="rule-image"></a>
#### image

يجب أن يكون الملف الخاضع للتحقق (validation) صورة (jpg أو jpeg أو png أو bmp أو gif أو webp أو avif أو heic أو heif).

> [!WARNING]
> افتراضيًا، لا تسمح القاعدة image بملفات SVG بسبب احتمال وجود ثغرات XSS. وإذا احتجت إلى السماح بملفات SVG، فيمكنك تمرير الـ directive `allow_svg` إلى القاعدة `image` (`image:allow_svg`).

<a name="rule-in"></a>
#### in:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) مضمّنًا في قائمة القيم المحددة. ولأن هذه القاعدة تتطلب غالبًا استخدام `implode` على مصفوفة (array)، يمكن استخدام الدالة `Rule::in` لإنشاء القاعدة بسلاسة:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'zones' => [
        'required',
        Rule::in(['first-zone', 'second-zone']),
    ],
]);
```

وعند دمج القاعدة `in` مع القاعدة `array`، يجب أن تكون كل قيمة في المصفوفة المُدخلة موجودة ضمن قائمة القيم الممرَّرة إلى القاعدة `in`. في المثال التالي، رمز المطار `LAS` في المصفوفة المُدخلة غير صالح لأنه غير موجود ضمن قائمة المطارات الممرَّرة إلى القاعدة `in`:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

$input = [
    'airports' => ['NYC', 'LAS'],
];

Validator::make($input, [
    'airports' => [
        'required',
        'array',
    ],
    'airports.*' => Rule::in(['NYC', 'LIT']),
]);
```

<a name="rule-in-array"></a>
#### in_array:_anotherfield_.*

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا ضمن قيم الحقل _anotherfield_.

<a name="rule-in-array-keys"></a>
#### in_array_keys:_value_.*

يجب أن يكون الحقل الخاضع للتحقق (validation) مصفوفة (array) تحتوي على واحدة على الأقل من _القيم_ المحددة مفتاحًا فيها:

```php
'config' => ['array', 'in_array_keys:timezone']
```

<a name="rule-integer"></a>
#### integer

يجب أن يكون الحقل الخاضع للتحقق (validation) عددًا صحيحًا (integer).

يمكنك استخدام المعامل `strict` لعدّ الحقل صالحًا فقط إذا كان نوعه `integer`. وستُعدّ السلاسل النصية (string) التي قيمتها أعداد صحيحة غير صالحة:

```php
'age' => ['integer:strict']
```

> [!WARNING]
> لا تتحقق قاعدة التحقق هذه من أن المدخل من نوع المتغير (variable) «عدد صحيح»، بل فقط من أنه من نوع تقبله قاعدة PHP `FILTER_VALIDATE_INT`. وإذا احتجت إلى التحقق من أن المدخل عدد، فاستخدم هذه القاعدة مع [قاعدة التحقق `numeric`](#rule-numeric).

<a name="rule-ip"></a>
#### ip

يجب أن يكون الحقل الخاضع للتحقق (validation) عنوان IP.

ويمكنك أيضًا استخدام الدالة `Rule::ip`، مع إمكانية تقييد إصدار IP بـ`4` أو `6`:

```php
'ip_address' => [Rule::ip()],
'ipv4_address' => [Rule::ip()->version(4)],
'ipv6_address' => [Rule::ip()->version(6)],
```

<a name="ipv4"></a>
#### ipv4

يجب أن يكون الحقل الخاضع للتحقق (validation) عنوان IPv4.

<a name="ipv6"></a>
#### ipv6

يجب أن يكون الحقل الخاضع للتحقق (validation) عنوان IPv6.

<a name="rule-json"></a>
#### json

يجب أن يكون الحقل الخاضع للتحقق (validation) سلسلة نصية (string) JSON صالحة.

<a name="rule-lt"></a>
#### lt:_field_

يجب أن يكون الحقل الخاضع للتحقق (validation) أصغر من _field_ المحدد. ويجب أن يكون الحقلان من النوع نفسه. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات وفق الاصطلاحات نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-lte"></a>
#### lte:_field_

يجب أن يكون الحقل الخاضع للتحقق (validation) أصغر من _field_ المحدد أو مساويًا له. ويجب أن يكون الحقلان من النوع نفسه. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات وفق الاصطلاحات نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-lowercase"></a>
#### lowercase

يجب أن يكون الحقل الخاضع للتحقق (validation) بأحرف صغيرة.

<a name="rule-list"></a>
#### list

يجب أن يكون الحقل الخاضع للتحقق (validation) مصفوفة (array) تُعدّ قائمة. وتُعدّ المصفوفة قائمة إذا كانت مفاتيحها أعدادًا متتالية من 0 إلى `count($array) - 1`.

<a name="rule-mac"></a>
#### mac_address

يجب أن يكون الحقل الخاضع للتحقق (validation) عنوان MAC.

<a name="rule-max"></a>
#### max:_value_

يجب أن يكون الحقل الخاضع للتحقق (validation) أصغر من _value_ القصوى أو مساويًا لها. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات بالطريقة نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-max-digits"></a>
#### max_digits:_value_

يجب ألا يتجاوز طول العدد الصحيح (integer) الخاضع للتحقق (validation) _value_.

<a name="rule-mimetypes"></a>
#### mimetypes:_text/plain_,...

يجب أن يطابق الملف الخاضع للتحقق (validation) أحد أنواع MIME المحددة:

```php
'video' => ['mimetypes:video/avi,video/mpeg,video/quicktime'],

'media' => ['mimetypes:image/*,video/*'],
```

ولتحديد نوع MIME للملف المرفوع، تُقرأ محتويات الملف ويحاول إطار العمل (framework) تخمين نوع MIME، وقد يختلف هذا عن نوع MIME الذي يقدّمه العميل (client).

<a name="rule-mimes"></a>
#### mimes:_foo_,_bar_,...

يجب أن يكون للملف الخاضع للتحقق (validation) نوع MIME يقابل أحد الامتدادات المدرجة:

```php
'photo' => ['mimes:jpg,bmp,png']
```

مع أنك تحتاج فقط إلى تحديد الامتدادات، فإن هذه القاعدة تتحقق فعليًا من نوع MIME للملف بقراءة محتوياته وتخمين نوع MIME الخاص به. ويمكنك العثور على قائمة كاملة بأنواع MIME والامتدادات المقابلة لها في الموقع التالي:

[https://svn.apache.org/repos/asf/httpd/httpd/trunk/docs/conf/mime.types](https://svn.apache.org/repos/asf/httpd/httpd/trunk/docs/conf/mime.types)

<a name="mime-types-and-extensions"></a>
#### أنواع MIME والامتدادات

لا تتحقق قاعدة التحقق (validation) هذه من التوافق بين نوع MIME والامتداد الذي حدّده المستخدم للملف. فعلى سبيل المثال، ستعدّ قاعدة التحقق `mimes:png` الملف الذي يحتوي على محتوى PNG صالح صورة PNG صالحة، حتى لو كان اسم الملف `photo.txt`. وإذا أردت التحقق من الامتداد الذي حدّده المستخدم للملف، فيمكنك استخدام القاعدة [extensions](#rule-extensions).

> [!WARNING]
> لا يمنع اجتياز التحقق من الصورة تنفيذ الملف بوصفه PHP إذا خُزّن بامتداد `.php`. فقد يجتاز ملف يبدأ بالبايتات السحرية (magic bytes) لصيغة GIF أو JPEG التحقق `mimes:gif` أو `mimes:jpg` بينما يحتوي أيضًا على payload PHP. استخدم دائمًا اسم ملف يولّده النظام (مثل `hashName()`) عند تخزين الملفات المرفوعة، واضبط خادم (server) الويب لديك على منع تنفيذ PHP داخل مجلدات التخزين.

<a name="rule-min"></a>
#### min:_value_

يجب ألا تقل قيمة الحقل الخاضع للتحقق (validation) عن _value_. وتُقيَّم السلاسل النصية (string) والأعداد والمصفوفات (array) والملفات بالطريقة نفسها المتّبعة في القاعدة [size](#rule-size).

<a name="rule-min-digits"></a>
#### min_digits:_value_

يجب ألا يقل طول العدد الصحيح (integer) الخاضع للتحقق (validation) عن _value_.

<a name="rule-multiple-of"></a>
#### multiple_of:_value_

يجب أن يكون الحقل الخاضع للتحقق (validation) من مضاعفات _value_.

<a name="rule-missing"></a>
#### missing

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا في بيانات الإدخال.

<a name="rule-missing-if"></a>
#### missing_if:_anotherfield_,_value_,...

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا إذا كان الحقل _anotherfield_ مساويًا لأي _value_.

<a name="rule-missing-unless"></a>
#### missing_unless:_anotherfield_,_value_

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا ما لم يكن الحقل _anotherfield_ مساويًا لأي _value_.

<a name="rule-missing-with"></a>
#### missing_with:_foo_,_bar_,...

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا _فقط إذا_ كان أي من الحقول الأخرى المحددة موجودًا.

<a name="rule-missing-with-all"></a>
#### missing_with_all:_foo_,_bar_,...

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا _فقط إذا_ كانت جميع الحقول الأخرى المحددة موجودة.

<a name="rule-not-in"></a>
#### not_in:_foo_,_bar_,...

يجب ألا يكون الحقل الخاضع للتحقق (validation) مضمّنًا في قائمة القيم المحددة. ويمكن استخدام الدالة `Rule::notIn` لإنشاء القاعدة بسلاسة:

```php
use Illuminate\Validation\Rule;

Validator::make($data, [
    'toppings' => [
        'required',
        Rule::notIn(['sprinkles', 'cherries']),
    ],
]);
```

<a name="rule-not-regex"></a>
#### not_regex:_pattern_

يجب ألا يطابق الحقل الخاضع للتحقق (validation) التعبير النمطي (regular expression) المحدد.

تستخدم هذه القاعدة داخليًا دالة PHP `preg_match`. وينبغي أن يلتزم النمط المحدد بالصيغة نفسها التي تتطلبها `preg_match`، وبالتالي يجب أن يتضمن أيضًا محددات (delimiters) صالحة. على سبيل المثال: `'email' => ['not_regex:/^.+$/i']`.

<a name="rule-nullable"></a>
#### nullable

يجوز أن يكون الحقل الخاضع للتحقق (validation) `null`.

<a name="rule-numeric"></a>
#### numeric

يجب أن يكون الحقل الخاضع للتحقق (validation) [عدديًا](https://www.php.net/manual/en/function.is-numeric.php).

يمكنك استخدام المعامل `strict` لعدّ الحقل صالحًا فقط إذا كانت قيمته من نوع عدد صحيح (integer) أو عدد عشري. وستُعدّ السلاسل النصية (string) العددية غير صالحة:

```php
'amount' => ['numeric:strict']
```

<a name="rule-present"></a>
#### present

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا في بيانات الإدخال.

<a name="rule-present-if"></a>
#### present_if:_anotherfield_,_value_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا إذا كان الحقل _anotherfield_ مساويًا لأي _value_.

<a name="rule-present-unless"></a>
#### present_unless:_anotherfield_,_value_

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا ما لم يكن الحقل _anotherfield_ مساويًا لأي _value_.

<a name="rule-present-with"></a>
#### present_with:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا _فقط إذا_ كان أي من الحقول الأخرى المحددة موجودًا.

<a name="rule-present-with-all"></a>
#### present_with_all:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا _فقط إذا_ كانت جميع الحقول الأخرى المحددة موجودة.

<a name="rule-prohibited"></a>
#### prohibited

يجب أن يكون الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا. ويُعدّ الحقل «فارغًا» إذا استوفى أحد المعايير التالية:

<div class="content-list" markdown="1">

- أن تكون القيمة `null`.
- أن تكون القيمة سلسلة نصية (string) فارغة.
- أن تكون القيمة مصفوفة (array) فارغة أو كائن `Countable` فارغًا.
- أن تكون القيمة ملفًا مرفوعًا بمسار فارغ.

</div>

<a name="rule-prohibited-if"></a>
#### prohibited_if:_anotherfield_,_value_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا إذا كان الحقل _anotherfield_ مساويًا لأي _value_. ويُعدّ الحقل «فارغًا» إذا استوفى أحد المعايير التالية:

<div class="content-list" markdown="1">

- أن تكون القيمة `null`.
- أن تكون القيمة سلسلة نصية (string) فارغة.
- أن تكون القيمة مصفوفة (array) فارغة أو كائن `Countable` فارغًا.
- أن تكون القيمة ملفًا مرفوعًا بمسار فارغ.

</div>

وإذا احتجت إلى منطق منع شرطي معقّد، فيمكنك استخدام الدالة `Rule::prohibitedIf`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان يجب منع الحقل الخاضع للتحقق:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::prohibitedIf($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::prohibitedIf(fn () => $request->user()->is_admin)],
]);
```
<a name="rule-prohibited-if-accepted"></a>
#### prohibited_if_accepted:_anotherfield_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا إذا كان الحقل _anotherfield_ مساويًا لـ`"yes"` أو `"on"` أو `1` أو `"1"` أو `true` أو `"true"`.

<a name="rule-prohibited-if-declined"></a>
#### prohibited_if_declined:_anotherfield_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا إذا كان الحقل _anotherfield_ مساويًا لـ`"no"` أو `"off"` أو `0` أو `"0"` أو `false` أو `"false"`.

<a name="rule-prohibited-unless"></a>
#### prohibited_unless:_anotherfield_,_value_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا ما لم يكن الحقل _anotherfield_ مساويًا لأي _value_. ويُعدّ الحقل «فارغًا» إذا استوفى أحد المعايير التالية:

<div class="content-list" markdown="1">

- أن تكون القيمة `null`.
- أن تكون القيمة سلسلة نصية (string) فارغة.
- أن تكون القيمة مصفوفة (array) فارغة أو كائن `Countable` فارغًا.
- أن تكون القيمة ملفًا مرفوعًا بمسار فارغ.

</div>

وإذا احتجت إلى منطق منع شرطي معقّد، فيمكنك استخدام الدالة `Rule::prohibitedUnless`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان يجب عدم منع الحقل الخاضع للتحقق:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::prohibitedUnless($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::prohibitedUnless(fn () => $request->user()->is_admin)],
]);
```

<a name="rule-prohibits"></a>
#### prohibits:_anotherfield_,...

إذا لم يكن الحقل الخاضع للتحقق (validation) غائبًا أو فارغًا، فيجب أن تكون جميع الحقول الموجودة في _anotherfield_ غائبة أو فارغة. ويُعدّ الحقل «فارغًا» إذا استوفى أحد المعايير التالية:

<div class="content-list" markdown="1">

- أن تكون القيمة `null`.
- أن تكون القيمة سلسلة نصية (string) فارغة.
- أن تكون القيمة مصفوفة (array) فارغة أو كائن `Countable` فارغًا.
- أن تكون القيمة ملفًا مرفوعًا بمسار فارغ.

</div>

<a name="rule-regex"></a>
#### regex:_pattern_

يجب أن يطابق الحقل الخاضع للتحقق (validation) التعبير النمطي (regular expression) المحدد.

تستخدم هذه القاعدة داخليًا دالة PHP `preg_match`. وينبغي أن يلتزم النمط المحدد بالصيغة نفسها التي تتطلبها `preg_match`، وبالتالي يجب أن يتضمن أيضًا محددات (delimiters) صالحة. على سبيل المثال: `'email' => ['regex:/^.+@.+$/i']`.

<a name="rule-required"></a>
#### required

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا في بيانات الإدخال وغير فارغ. ويُعدّ الحقل «فارغًا» إذا استوفى أحد المعايير التالية:

<div class="content-list" markdown="1">

- أن تكون القيمة `null`.
- أن تكون القيمة سلسلة نصية (string) فارغة.
- أن تكون القيمة مصفوفة (array) فارغة أو كائن `Countable` فارغًا.
- أن تكون القيمة ملفًا مرفوعًا دون مسار.

</div>

<a name="rule-required-if"></a>
#### required_if:_anotherfield_,_value_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ إذا كان الحقل _anotherfield_ مساويًا لأي _value_.

وإذا أردت بناء شرط أكثر تعقيدًا للقاعدة `required_if`، فيمكنك استخدام الدالة `Rule::requiredIf`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان الحقل الخاضع للتحقق مطلوبًا:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::requiredIf($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::requiredIf(fn () => $request->user()->is_admin)],
]);
```

<a name="rule-required-if-accepted"></a>
#### required_if_accepted:_anotherfield_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ إذا كان الحقل _anotherfield_ مساويًا لـ`"yes"` أو `"on"` أو `1` أو `"1"` أو `true` أو `"true"`.

<a name="rule-required-if-declined"></a>
#### required_if_declined:_anotherfield_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ إذا كان الحقل _anotherfield_ مساويًا لـ`"no"` أو `"off"` أو `0` أو `"0"` أو `false` أو `"false"`.

<a name="rule-required-unless"></a>
#### required_unless:_anotherfield_,_value_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ ما لم يكن الحقل _anotherfield_ مساويًا لأي _value_. ويعني هذا أيضًا أن _anotherfield_ يجب أن يكون موجودًا في بيانات الطلب (request) ما لم تكن _value_ هي `null`. وإذا كانت _value_ هي `null` (`required_unless:name,null`)، فسيكون الحقل الخاضع للتحقق مطلوبًا ما لم يكن حقل المقارنة `null` أو غائبًا عن بيانات الطلب.

وإذا أردت بناء شرط أكثر تعقيدًا للقاعدة `required_unless`، فيمكنك استخدام الدالة `Rule::requiredUnless`. تقبل هذه الدالة قيمة منطقية (boolean) أو closure. وعند تمرير closure، ينبغي أن يُرجع `true` أو `false` للإشارة إلى ما إذا كان الحقل الخاضع للتحقق غير مطلوب:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($request->all(), [
    'role_id' => [Rule::requiredUnless($request->user()->is_admin)],
]);

Validator::make($request->all(), [
    'role_id' => [Rule::requiredUnless(fn () => $request->user()->is_admin)],
]);
```

<a name="rule-required-with"></a>
#### required_with:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ _فقط إذا_ كان أي من الحقول الأخرى المحددة موجودًا وغير فارغ.

<a name="rule-required-with-all"></a>
#### required_with_all:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ _فقط إذا_ كانت جميع الحقول الأخرى المحددة موجودة وغير فارغة.

<a name="rule-required-without"></a>
#### required_without:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ _فقط عندما_ يكون أي من الحقول الأخرى المحددة فارغًا أو غير موجود.

<a name="rule-required-without-all"></a>
#### required_without_all:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) موجودًا وغير فارغ _فقط عندما_ تكون جميع الحقول الأخرى المحددة فارغة أو غير موجودة.

<a name="rule-required-array-keys"></a>
#### required_array_keys:_foo_,_bar_,...

يجب أن يكون الحقل الخاضع للتحقق (validation) مصفوفة (array) وأن يحتوي على المفاتيح المحددة على الأقل.

<a name="rule-same"></a>
#### same:_field_

يجب أن يطابق _field_ المحدد الحقل الخاضع للتحقق (validation).

<a name="rule-size"></a>
#### size:_value_

يجب أن يكون حجم الحقل الخاضع للتحقق (validation) مطابقًا لـ _value_ المحددة. فبالنسبة إلى بيانات السلاسل النصية (string)، تقابل _value_ عدد المحارف. وبالنسبة إلى البيانات العددية، تقابل _value_ قيمة عدد صحيح (integer) محددة، ويجب أن تكون للسمة (attribute) أيضًا القاعدة `numeric` أو `integer`. وبالنسبة إلى المصفوفة (array)، يقابل _size_ قيمة `count` للمصفوفة. وبالنسبة إلى الملفات، يقابل _size_ حجم الملف بالكيلوبايت. لنلقِ نظرة على بعض الأمثلة:

```php
// Validate that a string is exactly 12 characters long...
'title' => ['size:12'];

// Validate that a provided integer equals 10...
'seats' => ['integer', 'size:10'];

// Validate that an array has exactly 5 elements...
'tags' => ['array', 'size:5'];

// Validate that an uploaded file is exactly 512 kilobytes...
'image' => ['file', 'size:512'];
```

<a name="rule-starts-with"></a>
#### starts_with:_foo_,_bar_,...

يجب أن يبدأ الحقل الخاضع للتحقق (validation) بإحدى القيم المحددة.

<a name="rule-string"></a>
#### string

يجب أن يكون الحقل الخاضع للتحقق (validation) سلسلة نصية (string). وإذا أردت السماح بأن يكون الحقل `null` أيضًا، فينبغي أن تسند القاعدة `nullable` إلى الحقل.

وللتسهيل، يمكن أيضًا إنشاء قواعد التحقق من السلاسل النصية باستخدام منشئ القواعد السلس (fluent) `Rule::string()`:

```php
use Illuminate\Validation\Rule;

'title' => [
    'required',
    Rule::string()
        ->min(3)
        ->max(255)
        ->alphaDash(ascii: true),
],
```

يوفّر منشئ قواعد السلاسل النصية دوال لقيود (constraint) السلاسل الشائعة، منها `alpha` و`alphaDash` و`alphaNumeric` و`ascii` و`between` و`doesntEndWith` و`doesntStartWith` و`endsWith` و`exactly` و`lowercase` و`max` و`min` و`startsWith` و`uppercase`. وبما أن منشئ القواعد قابل للتطبيق الشرطي (conditionable)، يمكنك أيضًا استخدام الدالتين `when` و`unless` لتطبيق القيود بشكل مشروط.

<a name="rule-timezone"></a>
#### timezone

يجب أن يكون الحقل الخاضع للتحقق (validation) معرّف منطقة زمنية صالحًا بحسب الدالة `DateTimeZone::listIdentifiers`.

ويمكن أيضًا تقديم الوسائط (argument) [التي تقبلها الدالة `DateTimeZone::listIdentifiers`](https://www.php.net/manual/en/datetimezone.listidentifiers.php) إلى قاعدة التحقق هذه:

```php
'timezone' => ['required', 'timezone:all'];

'timezone' => ['required', 'timezone:Africa'];

'timezone' => ['required', 'timezone:per_country,US'];
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::timezone` وتمرير أي وسائط خاصة بـ`listIdentifiers` في مصفوفة (array):

```php
'timezone' => [Rule::timezone(['per_country', 'US'])],
```

<a name="rule-unique"></a>
#### unique:_table_,_column_

يجب ألا يكون الحقل الخاضع للتحقق (validation) موجودًا في جدول قاعدة البيانات المحدد.

**تحديد اسم جدول / عمود مخصص:**

وبدلًا من تحديد اسم الجدول مباشرةً، يمكنك تحديد Eloquent model الذي ينبغي استخدامه لتحديد اسم الجدول:

```php
'email' => ['unique:App\Models\User,email_address']
```

يمكن استخدام الخيار `column` لتحديد عمود قاعدة البيانات المقابل للحقل. وإذا لم يُحدَّد الخيار `column`، فسيُستخدم اسم الحقل الخاضع للتحقق.

```php
'email' => ['unique:users,email_address']
```

**تحديد اتصال مخصص بقاعدة البيانات**

قد تحتاج أحيانًا إلى ضبط اتصال مخصص لـ queries قاعدة البيانات التي ينفّذها الـ validator. لتحقيق ذلك، يمكنك إضافة اسم الاتصال قبل اسم الجدول:

```php
'email' => ['unique:connection.users,email_address']
```

**إجبار القاعدة unique على تجاهل معرّف معيّن:**

قد ترغب أحيانًا في تجاهل معرّف معيّن أثناء التحقق من التفرّد. فعلى سبيل المثال، لنفترض شاشة «تحديث الملف الشخصي» تتضمن اسم المستخدم وعنوان بريده الإلكتروني وموقعه. ستحتاج على الأرجح إلى التحقق من أن عنوان البريد الإلكتروني فريد. لكن إذا غيّر المستخدم حقل الاسم فقط دون حقل البريد الإلكتروني، فلا تريد أن يُرمى خطأ تحقق لأن المستخدم هو بالفعل مالك عنوان البريد الإلكتروني المعني.

ولإبلاغ الـ validator بتجاهل معرّف المستخدم، سنستخدم الصنف `Rule` لتعريف القاعدة بسلاسة.

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

Validator::make($data, [
    'email' => [
        'required',
        Rule::unique('users')->ignore($user->id),
    ],
]);
```

> [!WARNING]
> يجب ألا تمرّر أبدًا أي مدخلات طلب (request) يتحكم فيها المستخدم إلى الدالة `ignore`. بل ينبغي أن تمرّر فقط معرّفًا فريدًا يولّده النظام، مثل معرّف يتزايد تلقائيًا أو UUID من نسخة (instance) لـ Eloquent model. وإلا فسيكون تطبيقك عرضة لهجوم حقن SQL.

وبدلًا من تمرير قيمة مفتاح الـ model إلى الدالة `ignore`، يمكنك أيضًا تمرير نسخة الـ model كاملة. وسيستخرج Laravel المفتاح من الـ model تلقائيًا:

```php
Rule::unique('users')->ignore($user);
```

وإذا كان جدولك يستخدم اسمًا لعمود المفتاح الأساسي (primary key) غير `id`، فيمكنك تحديد اسم العمود عند استدعاء الدالة `ignore`:

```php
Rule::unique('users')->ignore($user->id, 'user_id');
```

افتراضيًا، ستتحقق القاعدة `unique` من تفرّد العمود الذي يطابق اسم السمة (attribute) الخاضعة للتحقق. ومع ذلك، يمكنك تمرير اسم عمود مختلف وسيطًا (argument) ثانيًا إلى الدالة `unique`:

```php
Rule::unique('users', 'email_address')->ignore($user->id);
```

**إضافة عبارات where إضافية:**

يمكنك تحديد شروط إضافية للـ query بتخصيص الـ query باستخدام الدالة `where`. فعلى سبيل المثال، لنضف شرطًا للـ query يحصر الـ query في البحث عن السجلات التي قيمة عمودها `account_id` هي `1` فقط:

```php
'email' => Rule::unique('users')->where(fn (Builder $query) => $query->where('account_id', 1))
```

**تجاهل السجلات المحذوفة بأسلوب soft delete في فحوصات التفرّد:**

افتراضيًا، تشمل القاعدة unique السجلات المحذوفة بأسلوب soft delete عند تحديد التفرّد. ولاستبعاد السجلات المحذوفة بأسلوب soft delete من فحص التفرّد، يمكنك استدعاء الدالة `withoutTrashed`:

```php
Rule::unique('users')->withoutTrashed();
```

وإذا كان الـ model لديك يستخدم اسم عمود غير `deleted_at` للسجلات المحذوفة بأسلوب soft delete، فيمكنك تقديم اسم العمود عند استدعاء الدالة `withoutTrashed`:

```php
Rule::unique('users')->withoutTrashed('was_deleted_at');
```

<a name="rule-uppercase"></a>
#### uppercase

يجب أن يكون الحقل الخاضع للتحقق (validation) بأحرف كبيرة.

<a name="rule-url"></a>
#### url

يجب أن يكون الحقل الخاضع للتحقق (validation) URL صالحًا.

وإذا أردت تحديد بروتوكولات URL التي ينبغي عدّها صالحة، فيمكنك تمرير البروتوكولات بوصفها معاملات (parameter) لقاعدة التحقق:

```php
'url' => ['url:http,https'],

'game' => ['url:minecraft,steam'],
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::url` وتحديد البروتوكولات المسموح بها عبر الدالة `protocols`:

```php
'url' => [Rule::url()->protocols(['http', 'https'])],
```

<a name="rule-ulid"></a>
#### ulid

يجب أن يكون الحقل الخاضع للتحقق (validation) [معرّفًا فريدًا عالميًا قابلًا للفرز معجميًا](https://github.com/ulid/spec) (ULID) صالحًا.

<a name="rule-uuid"></a>
#### uuid

يجب أن يكون الحقل الخاضع للتحقق (validation) معرّفًا فريدًا عالميًا (UUID) صالحًا وفق RFC 9562 (الإصدار 1 أو 3 أو 4 أو 5 أو 6 أو 7 أو 8).

ويمكنك أيضًا التحقق من أن UUID المعطى يطابق مواصفة UUID بحسب الإصدار:

```php
'uuid' => ['uuid:4']
```

وبدلًا من ذلك، يمكنك استخدام الدالة `Rule::uuid` وتحديد إصدار UUID عبر الدالة `version`:

```php
'uuid' => [Rule::uuid()->version(4)],
```

<a name="conditionally-adding-rules"></a>
## إضافة القواعد بشكل مشروط

<a name="skipping-validation-when-fields-have-certain-values"></a>
#### تخطي التحقق عندما تكون للحقول قيم معيّنة

قد ترغب أحيانًا في عدم التحقق من حقل معيّن إذا كان لحقل آخر قيمة محددة. يمكنك تحقيق ذلك باستخدام قاعدة التحقق (validation) `exclude_if`. في هذا المثال، لن يُتحقق من الحقلين `appointment_date` و`doctor_name` إذا كانت قيمة الحقل `has_appointment` هي `false`:

```php
use Illuminate\Support\Facades\Validator;

$validator = Validator::make($data, [
    'has_appointment' => ['required', 'boolean'],
    'appointment_date' => ['exclude_if:has_appointment,false', 'required', 'date'],
    'doctor_name' => ['exclude_if:has_appointment,false', 'required', 'string'],
]);
```

وبدلًا من ذلك، يمكنك استخدام القاعدة `exclude_unless` لعدم التحقق من حقل معيّن ما لم تكن لحقل آخر قيمة محددة:

```php
$validator = Validator::make($data, [
    'has_appointment' => ['required', 'boolean'],
    'appointment_date' => ['exclude_unless:has_appointment,true', 'required', 'date'],
    'doctor_name' => ['exclude_unless:has_appointment,true', 'required', 'string'],
]);
```

<a name="validating-when-present"></a>
#### التحقق عند الوجود

قد ترغب في بعض الحالات في تشغيل فحوصات التحقق (validation) على حقل **فقط** إذا كان هذا الحقل موجودًا في البيانات الخاضعة للتحقق. ولتحقيق ذلك بسرعة، أضف القاعدة `sometimes` إلى قائمة قواعدك:

```php
$validator = Validator::make($data, [
    'email' => ['sometimes', 'required', 'email'],
]);
```

في المثال أعلاه، لن يُتحقق من الحقل `email` إلا إذا كان موجودًا في المصفوفة `$data`.

> [!NOTE]
> إذا كنت تحاول التحقق من حقل ينبغي أن يكون موجودًا دائمًا لكنه قد يكون فارغًا، فاطّلع على [هذه الملاحظة حول الحقول الاختيارية](#a-note-on-optional-fields).

<a name="complex-conditional-validation"></a>
#### التحقق الشرطي المعقّد

قد ترغب أحيانًا في إضافة قواعد تحقق (validation) بناءً على منطق شرطي أكثر تعقيدًا. فعلى سبيل المثال، قد تريد جعل حقل معيّن مطلوبًا فقط إذا كانت قيمة حقل آخر أكبر من 100. أو قد تحتاج إلى أن تكون لحقلين قيمة محددة فقط عند وجود حقل آخر. وليس من الضروري أن تكون إضافة قواعد التحقق هذه أمرًا مزعجًا. أولًا، أنشئ نسخة (instance) من `Validator` بـ _قواعدك الثابتة_ التي لا تتغير أبدًا:

```php
use Illuminate\Support\Facades\Validator;

$validator = Validator::make($request->all(), [
    'email' => ['required', 'email'],
    'games' => ['required', 'integer', 'min:0'],
]);
```

لنفترض أن تطبيق الويب لدينا مخصص لهواة جمع الألعاب. إذا سجّل أحد هواة جمع الألعاب في تطبيقنا وكان يملك أكثر من 100 لعبة، فنريد منه أن يشرح لماذا يملك هذا العدد الكبير من الألعاب. فمثلًا، قد يدير متجرًا لإعادة بيع الألعاب، أو قد يستمتع بجمعها فحسب. ولإضافة هذا المتطلب بشكل مشروط، يمكننا استخدام الدالة `sometimes` على نسخة `Validator`.

```php
use Illuminate\Support\Fluent;

$validator->sometimes('reason', ['required', 'max:500'], function (Fluent $input) {
    return $input->games >= 100;
});
```

الوسيط (argument) الأول الممرَّر إلى الدالة `sometimes` هو اسم الحقل الذي نتحقق منه بشكل مشروط. والوسيط الثاني قائمة بالقواعد التي نريد إضافتها. وإذا أرجع الـ closure الممرَّر وسيطًا ثالثًا القيمة `true`، فستُضاف القواعد. وتجعل هذه الدالة بناء عمليات تحقق شرطية معقدة أمرًا في غاية السهولة. ويمكنك حتى إضافة عمليات تحقق شرطية لعدة حقول دفعة واحدة:

```php
$validator->sometimes(['reason', 'cost'], 'required', function (Fluent $input) {
    return $input->games >= 100;
});
```

> [!NOTE]
> سيكون المعامل `$input` الممرَّر إلى الـ closure نسخة من `Illuminate\Support\Fluent` ويمكن استخدامه للوصول إلى مدخلاتك وملفاتك الخاضعة للتحقق.

<a name="complex-conditional-array-validation"></a>
#### التحقق الشرطي المعقّد من المصفوفات

قد ترغب أحيانًا في التحقق (validation) من حقل بناءً على حقل آخر في المصفوفة (array) المتداخلة (nested) نفسها التي لا تعرف فهرسها (index). في هذه الحالات، يمكنك جعل الـ closure يستقبل وسيطًا (argument) ثانيًا هو العنصر الفردي الحالي في المصفوفة الخاضعة للتحقق:

```php
$input = [
    'channels' => [
        [
            'type' => 'email',
            'address' => 'abigail@example.com',
        ],
        [
            'type' => 'url',
            'address' => 'https://example.com',
        ],
    ],
];

$validator->sometimes('channels.*.address', 'email', function (Fluent $input, Fluent $item) {
    return $item->type === 'email';
});

$validator->sometimes('channels.*.address', 'url', function (Fluent $input, Fluent $item) {
    return $item->type !== 'email';
});
```

وكما في المعامل `$input` الممرَّر إلى الـ closure، فإن المعامل `$item` نسخة (instance) من `Illuminate\Support\Fluent` عندما تكون بيانات السمة (attribute) مصفوفة؛ وإلا فهو سلسلة نصية (string).

<a name="validating-arrays"></a>
## التحقق من المصفوفات

كما ورد في [توثيق قاعدة التحقق (validation) array](#rule-array)، تقبل القاعدة `array` قائمة بمفاتيح المصفوفة (array) المسموح بها. وإذا وُجدت أي مفاتيح إضافية داخل المصفوفة، فسيفشل التحقق:

```php
use Illuminate\Support\Facades\Validator;

$input = [
    'user' => [
        'name' => 'Taylor Otwell',
        'username' => 'taylorotwell',
        'admin' => true,
    ],
];

Validator::make($input, [
    'user' => ['array:name,username'],
]);
```

بوجه عام، ينبغي أن تحدد دائمًا مفاتيح المصفوفة المسموح بوجودها داخل مصفوفتك. وإلا فإن الدالتين `validate` و`validated` في الـ validator سيُرجعان جميع البيانات التي جرى التحقق منها، بما فيها المصفوفة وجميع مفاتيحها، حتى لو لم تخضع هذه المفاتيح للتحقق بواسطة قواعد التحقق الأخرى للمصفوفات المتداخلة (nested).

<a name="validating-nested-array-input"></a>
### التحقق من مدخلات المصفوفات المتداخلة

ليس من الضروري أن يكون التحقق (validation) من حقول نماذج HTML المتداخلة (nested) المبنية على المصفوفات (array) أمرًا مزعجًا. يمكنك استخدام «صيغة النقاط» (dot notation) للتحقق من السمات (attribute) داخل مصفوفة. فعلى سبيل المثال، إذا كان طلب (request) HTTP الوارد يحتوي على الحقل `photos[profile]`، فيمكنك التحقق منه هكذا:

```php
use Illuminate\Support\Facades\Validator;

$validator = Validator::make($request->all(), [
    'photos.profile' => ['required', 'image'],
]);
```

ويمكنك أيضًا التحقق من كل عنصر في المصفوفة. فعلى سبيل المثال، للتحقق من أن كل بريد إلكتروني في حقل إدخال مصفوفة معيّن فريد، يمكنك فعل ما يلي:

```php
$validator = Validator::make($request->all(), [
    'users.*.email' => ['email', 'unique:users'],
    'users.*.first_name' => ['required_with:users.*.last_name'],
]);
```

وبالمثل، يمكنك استخدام المحرف `*` عند تحديد [رسائل تحقق مخصصة في ملفات اللغة](#custom-messages-for-specific-attributes)، مما يجعل استخدام رسالة تحقق واحدة للحقول المبنية على المصفوفات أمرًا في غاية السهولة:

```php
'custom' => [
    'users.*.email' => [
        'unique' => 'Each user must have a unique email address',
    ]
],
```

<a name="accessing-nested-array-data"></a>
#### الوصول إلى بيانات المصفوفات المتداخلة

قد تحتاج أحيانًا إلى الوصول إلى قيمة عنصر معيّن في مصفوفة (array) متداخلة (nested) عند إسناد قواعد التحقق (validation) إلى السمة (attribute). يمكنك تحقيق ذلك باستخدام الدالة `Rule::forEach`. تقبل الدالة `forEach` closure سيُستدعى في كل دورة من دورات سمة المصفوفة الخاضعة للتحقق، ويستقبل قيمة السمة واسمها الصريح الموسّع بالكامل. وينبغي أن يُرجع الـ closure مصفوفة بالقواعد المراد إسنادها إلى عنصر المصفوفة:

```php
use App\Rules\HasPermission;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

$validator = Validator::make($request->all(), [
    'companies.*.id' => Rule::forEach(function (string|null $value, string $attribute) {
        return [
            Rule::exists(Company::class, 'id'),
            new HasPermission('manage-company', $value),
        ];
    }),
]);
```

<a name="error-message-indexes-and-positions"></a>
### فهارس رسائل الخطأ ومواضعها

عند التحقق (validation) من المصفوفات (array)، قد ترغب في الإشارة إلى فهرس (index) أو موضع عنصر معيّن فشل في التحقق داخل رسالة الخطأ التي يعرضها تطبيقك. ولتحقيق ذلك، يمكنك تضمين العناصر النائبة `:index` (تبدأ من `0`) أو `:position` (تبدأ من `1`) أو `:ordinal-position` (تبدأ من `1st`) في [رسالة التحقق المخصصة](#manual-customizing-the-error-messages):

```php
use Illuminate\Support\Facades\Validator;

$input = [
    'photos' => [
        [
            'name' => 'BeachVacation.jpg',
            'description' => 'A photo of my beach vacation!',
        ],
        [
            'name' => 'GrandCanyon.jpg',
            'description' => '',
        ],
    ],
];

Validator::validate($input, [
    'photos.*.description' => ['required'],
], [
    'photos.*.description.required' => 'Please describe photo #:position.',
]);
```

بناءً على المثال أعلاه، سيفشل التحقق وسيظهر للمستخدم خطأ _«Please describe photo #2.»_

وعند الضرورة، يمكنك الإشارة إلى فهارس ومواضع أكثر تداخلًا (nested) عبر `second-index` و`second-position` و`third-index` و`third-position` وهكذا.

```php
'photos.*.attributes.*.string' => 'Invalid attribute for photo #:second-position.',
```

<a name="validating-files"></a>
## التحقق من الملفات

يوفّر Laravel مجموعة متنوعة من قواعد التحقق (validation) التي يمكن استخدامها للتحقق من الملفات المرفوعة، مثل `mimes` و`image` و`min` و`max`. ومع أن لك حرية تحديد هذه القواعد كلًّا على حدة عند التحقق من الملفات، فإن Laravel يقدّم أيضًا منشئ قواعد سلسًا (fluent) للتحقق من الملفات قد تجده مناسبًا:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\File;

Validator::validate($input, [
    'attachment' => [
        'required',
        File::types(['mp3', 'wav'])
            ->min(1024)
            ->max(12 * 1024),
    ],
]);
```

<a name="validating-files-file-types"></a>
#### التحقق من أنواع الملفات

مع أنك تحتاج فقط إلى تحديد الامتدادات عند استدعاء الدالة `types`، فإن هذه الدالة تتحقق فعليًا من نوع MIME للملف بقراءة محتوياته وتخمين نوع MIME الخاص به. ويمكنك العثور على قائمة كاملة بأنواع MIME والامتدادات المقابلة لها في الموقع التالي:

[https://svn.apache.org/repos/asf/httpd/httpd/trunk/docs/conf/mime.types](https://svn.apache.org/repos/asf/httpd/httpd/trunk/docs/conf/mime.types)

<a name="validating-files-file-sizes"></a>
#### التحقق من أحجام الملفات

وللتسهيل، يمكن تحديد الحجمين الأدنى والأقصى للملف بوصفهما سلسلة نصية (string) بلاحقة تدل على وحدة حجم الملف. واللواحق المدعومة هي `kb` و`mb` و`gb` و`tb`:

```php
File::types(['mp3', 'wav'])
    ->min('1kb')
    ->max('10mb');
```

<a name="validating-files-image-files"></a>
#### التحقق من ملفات الصور

إذا كان تطبيقك يقبل صورًا يرفعها المستخدمون، فيمكنك استخدام دالة الـ constructor `image` في قاعدة `File` للتأكد من أن الملف الخاضع للتحقق (validation) صورة (jpg أو jpeg أو png أو bmp أو gif أو webp أو avif أو heic أو heif).

وبالإضافة إلى ذلك، يمكن استخدام القاعدة `dimensions` لتقييد أبعاد الصورة:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

Validator::validate($input, [
    'photo' => [
        'required',
        File::image()
            ->min(1024)
            ->max(12 * 1024)
            ->dimensions(Rule::dimensions()->maxWidth(1000)->maxHeight(500)),
    ],
]);
```

> [!NOTE]
> يمكنك العثور على مزيد من المعلومات حول التحقق من أبعاد الصور في [توثيق قاعدة dimensions](#rule-dimensions).

> [!WARNING]
> افتراضيًا، لا تسمح القاعدة `image` بملفات SVG بسبب احتمال وجود ثغرات XSS. وإذا احتجت إلى السماح بملفات SVG، فيمكنك تمرير `allowSvg: true` إلى القاعدة `image`: `File::image(allowSvg: true)`.

<a name="validating-files-image-dimensions"></a>
#### التحقق من أبعاد الصور

يمكنك أيضًا التحقق (validation) من أبعاد الصورة. فعلى سبيل المثال، للتحقق من أن عرض الصورة المرفوعة 1000 بكسل على الأقل وارتفاعها 500 بكسل على الأقل، يمكنك استخدام القاعدة `dimensions`:

```php
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

File::image()->dimensions(
    Rule::dimensions()
        ->maxWidth(1000)
        ->maxHeight(500)
);
```

> [!NOTE]
> يمكنك العثور على مزيد من المعلومات حول التحقق من أبعاد الصور في [توثيق قاعدة dimensions](#rule-dimensions).

<a name="validating-passwords"></a>
## التحقق من كلمات المرور

للتأكد من أن كلمات المرور تتمتع بمستوى كافٍ من التعقيد، يمكنك استخدام كائن (object) القاعدة `Password` في Laravel:

```php
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

$validator = Validator::make($request->all(), [
    'password' => ['required', 'confirmed', Password::min(8)],
]);
```

يتيح لك كائن القاعدة `Password` تخصيص متطلبات تعقيد كلمات المرور في تطبيقك بسهولة، مثل اشتراط أن تحتوي كلمات المرور على حرف واحد على الأقل، أو رقم، أو رمز، أو أحرف بحالات مختلطة (كبيرة وصغيرة):

```php
// Require at least 8 characters...
Password::min(8);

// Require at most 256 characters...
Password::min(16)->max(256);

// Require at least one letter...
Password::min(8)->letters();

// Require at least one uppercase and one lowercase letter...
Password::min(8)->mixedCase();

// Require at least one number...
Password::min(8)->numbers();

// Require at least one symbol...
Password::min(8)->symbols();
```

وبالإضافة إلى ذلك، يمكنك التأكد من أن كلمة المرور لم تتعرض للاختراق في تسريب بيانات علني لكلمات المرور باستخدام الدالة `uncompromised`:

```php
Password::min(8)->uncompromised();
```

يستخدم كائن القاعدة `Password` داخليًا نموذج [k-Anonymity](https://en.wikipedia.org/wiki/K-anonymity) ليتحقق عبر خدمة [haveibeenpwned.com](https://haveibeenpwned.com) مما إذا كانت كلمة المرور قد سُرّبت، دون المساس بخصوصية المستخدم أو أمانه.

افتراضيًا، إذا ظهرت كلمة المرور مرة واحدة على الأقل في تسريب بيانات، فستُعدّ مخترقة. ويمكنك تخصيص هذا الحد باستخدام الوسيط (argument) الأول للدالة `uncompromised`:

```php
// Ensure the password appears no more than 3 times in the same data leak...
Password::min(8)->uncompromised(3);
```

وبالطبع، يمكنك ربط جميع الدوال في الأمثلة أعلاه بعضها ببعض:

```php
Password::min(8)
    ->max(256)
    ->letters()
    ->mixedCase()
    ->numbers()
    ->symbols()
    ->uncompromised();
```

يمكنك تحويل كائن القاعدة `Password` إلى سلسلة نصية (string) مناسبة لسمة (attribute) HTML `passwordrules` باستخدام الدالة `toPasswordRulesString`:

```blade
<input
    type="password"
    name="password"
    autocomplete="new-password"
    passwordrules="{{ Password::defaults()->toPasswordRulesString() }}"
/>
```

<a name="defining-default-password-rules"></a>
#### تعريف قواعد كلمات المرور الافتراضية

قد تجد من المناسب تحديد قواعد التحقق (validation) الافتراضية لكلمات المرور في مكان واحد من تطبيقك. يمكنك تحقيق ذلك بسهولة باستخدام الدالة `Password::defaults`، التي تقبل closure. وينبغي أن يُرجع الـ closure الممرَّر إلى الدالة `defaults` الإعداد الافتراضي لقاعدة Password. وعادةً ينبغي استدعاء القاعدة `defaults` داخل الدالة `boot` في أحد الـ service providers في تطبيقك:

```php
use Illuminate\Validation\Rules\Password;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Password::defaults(function () {
        $rule = Password::min(8);

        return $this->app->isProduction()
            ? $rule->mixedCase()->uncompromised()
            : $rule;
    });
}
```

ثم، عندما تريد تطبيق القواعد الافتراضية على كلمة مرور معيّنة تخضع للتحقق، يمكنك استدعاء الدالة `defaults` دون وسائط (argument):

```php
'password' => ['required', Password::defaults()],
```

وقد ترغب أحيانًا في إرفاق قواعد تحقق إضافية بقواعد التحقق الافتراضية لكلمات المرور. يمكنك استخدام الدالة `rules` لتحقيق ذلك:

```php
use App\Rules\ZxcvbnRule;

Password::defaults(function () {
    $rule = Password::min(8)->rules([new ZxcvbnRule]);

    // ...
});
```

<a name="deriving-rules-from-json-schemas"></a>
## اشتقاق القواعد من الـ JSON schemas

إذا كان تطبيقك يصف schemas البيانات باستخدام منشئ [JSON Schema](/docs/{{version}}/ai-sdk#tools) في Laravel أو بتعريفات JSON Schema الخام (مثل مدخلات الأدوات في [Laravel MCP](/docs/{{version}}/mcp#tool-input-schemas))، فيمكنك استخدام الدالة `JsonSchema::rules` لاشتقاق قواعد التحقق (validation) في Laravel تلقائيًا من schema كائن (object):

```php
use Illuminate\JsonSchema\JsonSchema;
use Illuminate\Support\Facades\Validator;

$schema = JsonSchema::object(fn ($s) => [
    'name' => $s->string()->max(50)->required(),
    'age' => $s->integer()->min(18),
    'role' => $s->string()->enum(['admin', 'user'])->required(),
]);

$validator = Validator::make($request->all(), JsonSchema::rules($schema));
```

وتقبل الدالة `JsonSchema::rules` أيضًا مصفوفة (array) JSON Schema خامًا:

```php
use Illuminate\JsonSchema\JsonSchema;

$rules = JsonSchema::rules([
    'type' => 'object',
    'properties' => [
        'email' => ['type' => 'string', 'format' => 'email'],
    ],
    'required' => ['email'],
]);

// ['email' => ['required', 'string', 'email']]
```

ويمكنك استخدام القواعد المشتقة في أي مكان يقبل فيه Laravel قواعد التحقق، بما في ذلك الدالة `rules` في [form request](#creating-form-requests):

```php
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\JsonSchema\JsonSchema;

class StoreUserRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return JsonSchema::rules(JsonSchema::object(fn ($s) => [
            'name' => $s->string()->max(50)->required(),
            'email' => $s->string()->email()->required(),
        ]));
    }
}
```

<a name="custom-validation-rules"></a>
## قواعد التحقق المخصصة

<a name="using-rule-objects"></a>
### استخدام كائنات القواعد

يوفّر Laravel مجموعة متنوعة من قواعد التحقق (validation) المفيدة؛ ومع ذلك، قد ترغب في تحديد قواعد خاصة بك. إحدى طرق تسجيل قواعد التحقق المخصصة هي استخدام كائنات (object) القواعد. ولإنشاء كائن قاعدة جديد، يمكنك استخدام أمر Artisan `make:rule`. لنستخدم هذا الأمر لإنشاء قاعدة تتحقق من أن السلسلة النصية (string) بأحرف كبيرة. سيضع Laravel القاعدة الجديدة في المجلد `app/Rules`. وإذا لم يكن هذا المجلد موجودًا، فسينشئه Laravel عند تنفيذ أمر Artisan لإنشاء القاعدة:

```shell
php artisan make:rule Uppercase
```

بعد إنشاء القاعدة، نصبح جاهزين لتعريف سلوكها. يحتوي كائن القاعدة على دالة واحدة: `validate`. تستقبل هذه الدالة اسم السمة (attribute) وقيمتها وcallback ينبغي استدعاؤه عند الفشل مع رسالة خطأ التحقق:

```php
<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class Uppercase implements ValidationRule
{
    /**
     * Run the validation rule.
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (strtoupper($value) !== $value) {
            $fail('The :attribute must be uppercase.');
        }
    }
}
```

بعد تعريف القاعدة، يمكنك إرفاقها بـ validator بتمرير نسخة (instance) من كائن القاعدة مع قواعد التحقق الأخرى:

```php
use App\Rules\Uppercase;

$request->validate([
    'name' => ['required', 'string', new Uppercase],
]);
```

#### ترجمة رسائل التحقق

بدلًا من تقديم رسالة خطأ حرفية إلى الـ closure `$fail`، يمكنك أيضًا تقديم [مفتاح نص ترجمة](/docs/{{version}}/localization) وأن تطلب من Laravel ترجمة رسالة الخطأ:

```php
if (strtoupper($value) !== $value) {
    $fail('validation.uppercase')->translate();
}
```

وعند الضرورة، يمكنك تقديم قيم استبدال العناصر النائبة واللغة المفضلة بوصفهما الوسيطين (argument) الأول والثاني للدالة `translate`:

```php
$fail('validation.location')->translate([
    'value' => $this->value,
], 'fr');
```

#### الوصول إلى بيانات إضافية

إذا احتاج صنف (class) قاعدة التحقق (validation) المخصصة إلى الوصول إلى جميع البيانات الأخرى الخاضعة للتحقق، فيمكن لصنف القاعدة أن ينفّذ (implement) الواجهة `Illuminate\Contracts\Validation\DataAwareRule`. تتطلب هذه الواجهة (interface) من صنفك تعريف الدالة `setData`. سيستدعي Laravel هذه الدالة تلقائيًا قبل متابعة التحقق، ويمرّر إليها جميع البيانات الخاضعة للتحقق:

```php
<?php

namespace App\Rules;

use Illuminate\Contracts\Validation\DataAwareRule;
use Illuminate\Contracts\Validation\ValidationRule;

class Uppercase implements DataAwareRule, ValidationRule
{
    /**
     * All of the data under validation.
     *
     * @var array<string, mixed>
     */
    protected $data = [];

    // ...

    /**
     * Set the data under validation.
     *
     * @param  array<string, mixed>  $data
     */
    public function setData(array $data): static
    {
        $this->data = $data;

        return $this;
    }
}
```

أو، إذا كانت قاعدة التحقق تتطلب الوصول إلى نسخة (instance) الـ validator التي تُجري التحقق، فيمكنك تنفيذ الواجهة `ValidatorAwareRule`:

```php
<?php

namespace App\Rules;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\ValidatorAwareRule;
use Illuminate\Validation\Validator;

class Uppercase implements ValidationRule, ValidatorAwareRule
{
    /**
     * The validator instance.
     *
     * @var \Illuminate\Validation\Validator
     */
    protected $validator;

    // ...

    /**
     * Set the current validator.
     */
    public function setValidator(Validator $validator): static
    {
        $this->validator = $validator;

        return $this;
    }
}
```

<a name="using-closures"></a>
### استخدام الـ closures

إذا كنت تحتاج إلى وظيفة قاعدة مخصصة مرة واحدة فقط في تطبيقك، فيمكنك استخدام closure بدلًا من كائن (object) قاعدة. يستقبل الـ closure اسم السمة (attribute) وقيمتها والـ callback `$fail` الذي ينبغي استدعاؤه إذا فشل التحقق (validation):

```php
use Illuminate\Support\Facades\Validator;
use Closure;

$validator = Validator::make($request->all(), [
    'title' => [
        'required',
        'max:255',
        function (string $attribute, mixed $value, Closure $fail) {
            if ($value === 'foo') {
                $fail("The {$attribute} is invalid.");
            }
        },
    ],
]);
```

<a name="implicit-rules"></a>
### القواعد الضمنية

افتراضيًا، عندما تكون السمة (attribute) الخاضعة للتحقق (validation) غير موجودة أو تحتوي على سلسلة نصية (string) فارغة، لا تُشغَّل قواعد التحقق العادية، بما فيها القواعد المخصصة. فعلى سبيل المثال، لن تُشغَّل القاعدة [unique](#rule-unique) على سلسلة نصية فارغة:

```php
use Illuminate\Support\Facades\Validator;

$rules = ['name' => ['unique:users,name']];

$input = ['name' => ''];

Validator::make($input, $rules)->passes(); // true
```

ولكي تعمل قاعدة مخصصة حتى عندما تكون السمة فارغة، يجب أن تدل القاعدة ضمنًا على أن السمة مطلوبة. ولإنشاء كائن (object) قاعدة ضمنية جديد بسرعة، يمكنك استخدام أمر Artisan `make:rule` مع الخيار `--implicit`:

```shell
php artisan make:rule Uppercase --implicit
```

> [!WARNING]
> القاعدة «الضمنية» _تدل ضمنًا_ فقط على أن السمة مطلوبة. أما إبطالها فعليًا لسمة غائبة أو فارغة فأمر متروك لك.
