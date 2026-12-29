# Eloquent: توابع التعديل وتحويل الأنواع (Mutators & Casting)

- [مقدمة](#introduction)
- [توابع الوصول والتعديل](#accessors-and-mutators)
    - [تعريف تابع الوصول](#defining-an-accessor)
    - [تعريف تابع التعديل](#defining-a-mutator)
- [تحويل أنواع السمات](#attribute-casting)
    - [التحويل إلى مصفوفة وJSON](#array-and-json-casting)
    - [التحويل إلى Vector](#vector-casting)
    - [التحويل الثنائي](#binary-casting)
    - [تحويل التواريخ](#date-casting)
    - [التحويل إلى تعداد (Enum)](#enum-casting)
    - [التحويل المشفّر](#encrypted-casting)
    - [التحويل وقت الاستعلام](#query-time-casting)
- [التحويلات المخصصة](#custom-casts)
    - [التحويل إلى كائنات القيمة](#value-object-casting)
    - [التسلسل إلى مصفوفة / JSON](#array-json-serialization)
    - [التحويل الوارد فقط](#inbound-casting)
    - [معاملات التحويل](#cast-parameters)
    - [مقارنة القيم المحوَّلة](#comparing-cast-values)
    - [الأصناف القابلة للتحويل (Castables)](#castables)

<a name="introduction"></a>
## مقدمة

تتيح لك توابع الوصول (accessors) وتوابع التعديل (mutators) وتحويل أنواع السمات (casting) تحويلَ قيم سمات Eloquent عند جلبها أو تعيينها على نسخ النماذج. فمثلًا، قد ترغب في استخدام [مشفّر Laravel](/docs/{{version}}/encryption) لتشفير قيمة أثناء تخزينها في قاعدة البيانات، ثم فك تشفير السمة تلقائيًا عند الوصول إليها في نموذج Eloquent. أو قد ترغب في تحويل سلسلة JSON نصية مخزّنة في قاعدة بياناتك إلى مصفوفة عند الوصول إليها عبر نموذج Eloquent.

<a name="accessors-and-mutators"></a>
## توابع الوصول والتعديل

<a name="defining-an-accessor"></a>
### تعريف تابع الوصول

يحوّل تابع الوصول (accessor) قيمة سمة Eloquent عند الوصول إليها. ولتعريف تابع وصول، أنشئ تابعًا محميًا (protected) في نموذجك يمثّل السمة التي يمكن الوصول إليها. ينبغي أن يطابق اسم هذا التابع تمثيل «camel case» للسمة الفعلية في النموذج / العمود في قاعدة البيانات عند الاقتضاء.

في هذا المثال، سنعرّف تابع وصول للسمة `first_name`. سيستدعي Eloquent هذا التابع تلقائيًا عند محاولة جلب قيمة السمة `first_name`. يجب أن تعلن جميع توابع الوصول / التعديل الخاصة بالسمات عن نوع قيمة مُرجَعة (return type-hint) هو `Illuminate\Database\Eloquent\Casts\Attribute`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Get the user's first name.
     */
    protected function firstName(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => ucfirst($value),
        );
    }
}
```

تُرجع جميع توابع الوصول نسخة من `Attribute` تحدّد كيفية الوصول إلى السمة، وكيفية تعديلها اختياريًا. في هذا المثال، نحدّد فقط كيفية الوصول إلى السمة. ولفعل ذلك، نمرّر الوسيط `get` إلى الدالة البانية (constructor) للصنف `Attribute`.

كما ترى، تُمرَّر القيمة الأصلية للعمود إلى تابع الوصول، مما يتيح لك معالجتها وإرجاعها. وللوصول إلى قيمة تابع الوصول، يكفي أن تصل إلى السمة `first_name` على نسخة من النموذج:

```php
use App\Models\User;

$user = User::find(1);

$firstName = $user->first_name;
```

> [!NOTE]
> إذا أردت إضافة هذه القيم المحسوبة إلى تمثيلات النموذج على شكل مصفوفة / JSON، [فستحتاج إلى إلحاقها](/docs/{{version}}/eloquent-serialization#appending-values-to-json).

<a name="building-value-objects-from-multiple-attributes"></a>
#### بناء كائنات القيمة من عدة سمات

قد يحتاج تابع الوصول أحيانًا إلى تحويل عدة سمات في النموذج إلى «كائن قيمة» (value object) واحد. ولفعل ذلك، يمكن لدالة `get` المغلقة (closure) أن تقبل وسيطًا ثانيًا هو `$attributes`، وسيُمرَّر إليها تلقائيًا ويحتوي على مصفوفة بجميع سمات النموذج الحالية:

```php
use App\Support\Address;
use Illuminate\Database\Eloquent\Casts\Attribute;

/**
 * Interact with the user's address.
 */
protected function address(): Attribute
{
    return Attribute::make(
        get: fn (mixed $value, array $attributes) => new Address(
            $attributes['address_line_one'],
            $attributes['address_line_two'],
        ),
    );
}
```

<a name="accessor-caching"></a>
#### التخزين المؤقت لتوابع الوصول

عندما تُرجع توابع الوصول كائنات قيمة، فإن أي تغييرات تُجرى على كائن القيمة ستُزامَن تلقائيًا مع النموذج قبل حفظه. وهذا ممكن لأن Eloquent يحتفظ بالنسخ التي تُرجعها توابع الوصول ليتمكن من إرجاع النسخة نفسها في كل مرة يُستدعى فيها التابع:

```php
use App\Models\User;

$user = User::find(1);

$user->address->lineOne = 'Updated Address Line 1 Value';
$user->address->lineTwo = 'Updated Address Line 2 Value';

$user->save();
```

ومع ذلك، قد ترغب أحيانًا في تفعيل التخزين المؤقت للقيم البدائية مثل السلاسل النصية والقيم المنطقية، خاصة إذا كان حسابها مكلفًا. ولتحقيق ذلك، يمكنك استدعاء التابع `shouldCache` عند تعريف تابع الوصول:

```php
protected function hash(): Attribute
{
    return Attribute::make(
        get: fn (string $value) => bcrypt(gzuncompress($value)),
    )->shouldCache();
}
```

وإذا أردت تعطيل سلوك التخزين المؤقت للكائنات في السمات، فيمكنك استدعاء التابع `withoutObjectCaching` عند تعريف السمة:

```php
/**
 * Interact with the user's address.
 */
protected function address(): Attribute
{
    return Attribute::make(
        get: fn (mixed $value, array $attributes) => new Address(
            $attributes['address_line_one'],
            $attributes['address_line_two'],
        ),
    )->withoutObjectCaching();
}
```

<a name="defining-a-mutator"></a>
### تعريف تابع التعديل

يحوّل تابع التعديل (mutator) قيمة سمة Eloquent عند تعيينها. ولتعريف تابع تعديل، يمكنك تمرير الوسيط `set` عند تعريف السمة. لنعرّف تابع تعديل للسمة `first_name`. سيُستدعى هذا التابع تلقائيًا عندما نحاول تعيين قيمة السمة `first_name` على النموذج:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Interact with the user's first name.
     */
    protected function firstName(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => ucfirst($value),
            set: fn (string $value) => strtolower($value),
        );
    }
}
```

ستستقبل الدالة المغلقة الخاصة بتابع التعديل القيمة التي تُعيَّن للسمة، مما يتيح لك معالجتها وإرجاع القيمة بعد معالجتها. ولاستخدام تابع التعديل لدينا، يكفي أن نعيّن السمة `first_name` على نموذج Eloquent:

```php
use App\Models\User;

$user = User::find(1);

$user->first_name = 'Sally';
```

في هذا المثال، ستُستدعى دالة رد النداء `set` بالقيمة `Sally`. ثم سيطبّق تابع التعديل الدالة `strtolower` على الاسم ويعيّن القيمة الناتجة في المصفوفة الداخلية `$attributes` للنموذج.

<a name="mutating-multiple-attributes"></a>
#### تعديل عدة سمات

قد يحتاج تابع التعديل أحيانًا إلى تعيين عدة سمات في النموذج نفسه. ولفعل ذلك، يمكنك إرجاع مصفوفة من الدالة المغلقة `set`. يجب أن يطابق كل مفتاح في المصفوفة سمة فعلية / عمودًا في قاعدة البيانات مرتبطًا بالنموذج:

```php
use App\Support\Address;
use Illuminate\Database\Eloquent\Casts\Attribute;

/**
 * Interact with the user's address.
 */
protected function address(): Attribute
{
    return Attribute::make(
        get: fn (mixed $value, array $attributes) => new Address(
            $attributes['address_line_one'],
            $attributes['address_line_two'],
        ),
        set: fn (Address $value) => [
            'address_line_one' => $value->lineOne,
            'address_line_two' => $value->lineTwo,
        ],
    );
}
```

<a name="attribute-casting"></a>
## تحويل أنواع السمات

يوفّر تحويل أنواع السمات (attribute casting) وظيفة مشابهة لتوابع الوصول والتعديل دون أن تضطر إلى تعريف أي توابع إضافية في نموذجك. وبدلًا من ذلك، يوفّر التابع `casts` في نموذجك طريقة مريحة لتحويل السمات إلى أنواع البيانات الشائعة.

يجب أن يُرجع التابع `casts` مصفوفة يكون فيها المفتاح هو اسم السمة المراد تحويلها، والقيمة هي النوع الذي تريد تحويل العمود إليه. وأنواع التحويل المدعومة هي:

<div class="content-list" markdown="1">

- `array`
- `AsFluent::class`
- `AsStringable::class`
- `AsUri::class`
- `AsVector::class`
- `boolean`
- `collection`
- `date`
- `datetime`
- `immutable_date`
- `immutable_datetime`
- <code>decimal:&lt;precision&gt;</code>
- `double`
- `encrypted`
- `encrypted:array`
- `encrypted:collection`
- `encrypted:object`
- `float`
- `hashed`
- `integer`
- `object`
- `real`
- `string`
- `timestamp`

</div>

لتوضيح تحويل أنواع السمات، لنحوّل السمة `is_admin`، المخزّنة في قاعدة بياناتنا كعدد صحيح (`0` أو `1`)، إلى قيمة منطقية:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_admin' => 'boolean',
        ];
    }
}
```

بعد تعريف التحويل، ستُحوَّل السمة `is_admin` دائمًا إلى قيمة منطقية عند الوصول إليها، حتى لو كانت القيمة الأصلية مخزّنة في قاعدة البيانات كعدد صحيح:

```php
$user = App\Models\User::find(1);

if ($user->is_admin) {
    // ...
}
```

إذا احتجت إلى إضافة تحويل جديد مؤقت أثناء التشغيل، فيمكنك استخدام التابع `mergeCasts`. ستُضاف تعريفات التحويل هذه إلى أي تحويلات معرّفة مسبقًا في النموذج:

```php
$user->mergeCasts([
    'is_admin' => 'integer',
    'options' => 'object',
]);
```

> [!WARNING]
> لن تُحوَّل السمات التي قيمتها `null`. كما ينبغي ألا تعرّف أبدًا تحويلًا (أو سمة) يحمل الاسم نفسه الذي تحمله علاقة، وألا تعيّن تحويلًا للمفتاح الأساسي للنموذج.

<a name="stringable-casting"></a>
#### التحويل إلى Stringable

يمكنك استخدام صنف التحويل `Illuminate\Database\Eloquent\Casts\AsStringable` لتحويل سمة في النموذج إلى [كائن Illuminate\Support\Stringable السلس (fluent)](/docs/{{version}}/strings#fluent-strings-method-list):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\AsStringable;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'directory' => AsStringable::class,
        ];
    }
}
```

<a name="array-and-json-casting"></a>
### التحويل إلى مصفوفة وJSON

يفيد التحويل `array` بصورة خاصة عند التعامل مع أعمدة تُخزَّن بصيغة JSON مُسلسَلة. فمثلًا، إذا كانت قاعدة بياناتك تحتوي على حقل من النوع `JSON` أو `TEXT` يحمل JSON مُسلسَلًا، فإن إضافة التحويل `array` إلى تلك السمة سيفكّ تسلسلها تلقائيًا إلى مصفوفة PHP عند الوصول إليها في نموذج Eloquent:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'options' => 'array',
        ];
    }
}
```

بعد تعريف التحويل، يمكنك الوصول إلى السمة `options` وسيُفكّ تسلسلها تلقائيًا من JSON إلى مصفوفة PHP. وعندما تعيّن قيمة السمة `options`، ستُسلسَل المصفوفة المعطاة تلقائيًا مرة أخرى إلى JSON للتخزين:

```php
use App\Models\User;

$user = User::find(1);

$options = $user->options;

$options['key'] = 'value';

$user->options = $options;

$user->save();
```

ولتحديث حقل واحد من سمة JSON بصياغة أكثر اختصارًا، يمكنك [جعل السمة قابلة للإسناد الجماعي](/docs/{{version}}/eloquent#mass-assignment-json-columns) واستخدام معامل العملية (operator) `->` عند استدعاء التابع `update`:

```php
$user = User::find(1);

$user->update(['options->key' => 'value']);
```

<a name="json-and-unicode"></a>
#### JSON وUnicode

إذا أردت تخزين سمة المصفوفة بصيغة JSON مع محارف Unicode غير مُهرَّبة، فيمكنك استخدام التحويل `json:unicode`:

```php
/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => 'json:unicode',
    ];
}
```

<a name="array-object-and-collection-casting"></a>
#### التحويل إلى ArrayObject وCollection

مع أن التحويل القياسي `array` كافٍ لكثير من التطبيقات، فإن له بعض العيوب. فبما أن التحويل `array` يُرجع نوعًا بدائيًا، لا يمكن تعديل عنصر من عناصر المصفوفة مباشرة. فمثلًا، ستؤدي الشيفرة التالية إلى خطأ في PHP:

```php
$user = User::find(1);

$user->options['key'] = $value;
```

ولحل هذه المشكلة، يوفّر Laravel التحويل `AsArrayObject` الذي يحوّل سمة JSON إلى الصنف [ArrayObject](https://www.php.net/manual/en/class.arrayobject.php). وتعتمد هذه الميزة على تنفيذ [التحويلات المخصصة](#custom-casts) في Laravel، الذي يتيح له تخزين الكائن المعدَّل مؤقتًا وتحويله بذكاء بحيث يمكن تعديل عناصر فردية دون حدوث خطأ في PHP. ولاستخدام التحويل `AsArrayObject`، أسنده ببساطة إلى سمة:

```php
use Illuminate\Database\Eloquent\Casts\AsArrayObject;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => AsArrayObject::class,
    ];
}
```

وبالمثل، يوفّر Laravel التحويل `AsCollection` الذي يحوّل سمة JSON إلى نسخة من [Collection](/docs/{{version}}/collections) في Laravel:

```php
use Illuminate\Database\Eloquent\Casts\AsCollection;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => AsCollection::class,
    ];
}
```

افتراضيًا، سيؤدي إسناد `null` إلى سمة محوَّلة بـ`AsArrayObject` أو `AsCollection` إلى تخزين القيمة `null` بصيغة JSON في قاعدة البيانات. وإذا أردت تخزين القيم `null` كقيم `NULL` أصلية في SQL، فيمكنك استدعاء التابع `nullable` عند تعريف التحويل:

```php
use Illuminate\Database\Eloquent\Casts\AsCollection;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => AsCollection::nullable(),
    ];
}
```

ويمكن أيضًا دمج التابع `nullable` مع صنف مجموعة مخصص:

```php
'options' => AsCollection::nullable(OptionCollection::class),
```

كما يوفّر التحويل `AsArrayObject` التابع `nullable` بالسلوك نفسه.

وإذا أردت أن ينشئ التحويل `AsCollection` نسخة من صنف مجموعة مخصص بدلًا من صنف المجموعة الأساسي في Laravel، فيمكنك تمرير اسم صنف المجموعة وسيطًا للتحويل:

```php
use App\Collections\OptionCollection;
use Illuminate\Database\Eloquent\Casts\AsCollection;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => AsCollection::using(OptionCollection::class),
    ];
}
```

ويمكن استخدام التابع `of` للإشارة إلى أن عناصر المجموعة ينبغي تحويلها إلى كائنات من صنف معين عبر [التابع mapInto](/docs/{{version}}/collections#method-mapinto) في المجموعة:

```php
use App\ValueObjects\Option;
use Illuminate\Database\Eloquent\Casts\AsCollection;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'options' => AsCollection::of(Option::class)
    ];
}
```

عند تحويل المجموعات إلى كائنات، ينبغي أن تنفّذ (implement) الكائنات الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable` لتحديد كيفية تسلسل نسخها إلى JSON في قاعدة البيانات:

```php
<?php

namespace App\ValueObjects;

use Illuminate\Contracts\Support\Arrayable;
use JsonSerializable;

class Option implements Arrayable, JsonSerializable
{
    public string $name;
    public mixed $value;
    public bool $isLocked;

    /**
     * Create a new Option instance.
     */
    public function __construct(array $data)
    {
        $this->name = $data['name'];
        $this->value = $data['value'];
        $this->isLocked = $data['is_locked'];
    }

    /**
     * Get the instance as an array.
     *
     * @return array{name: string, data: string, is_locked: bool}
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'value' => $this->value,
            'is_locked' => $this->isLocked,
        ];
    }

    /**
     * Specify the data which should be serialized to JSON.
     *
     * @return array{name: string, data: string, is_locked: bool}
     */
    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
```

<a name="vector-casting"></a>
### التحويل إلى Vector

يمكنك استخدام صنف التحويل `Illuminate\Database\Eloquent\Casts\AsVector` لتحويل عمود متجهات (vector) في قاعدة البيانات إلى مصفوفة PHP ومنها:

```php
use Illuminate\Database\Eloquent\Casts\AsVector;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'embedding' => AsVector::class,
    ];
}
```

عند تعيين السمة، يقبل التحويل مصفوفة PHP أو نسخة من `Arrayable`، مثل مجموعة (collection) في Laravel. وعند جلب السمة، يُرجع التحويل مصفوفة من الأعداد العشرية (floats).

<a name="binary-casting"></a>
### التحويل الثنائي

إذا كان نموذج Eloquent لديك يحتوي على عمود `uuid` أو `ulid` من [النوع الثنائي](/docs/{{version}}/migrations#column-method-binary) إضافةً إلى عمود المعرّف ذي الزيادة التلقائية، فيمكنك استخدام التحويل `AsBinary` لتحويل القيمة تلقائيًا من تمثيلها الثنائي وإليه:

```php
use Illuminate\Database\Eloquent\Casts\AsBinary;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'uuid' => AsBinary::uuid(),
        'ulid' => AsBinary::ulid(),
    ];
}
```

بعد تعريف التحويل في النموذج، يمكنك تعيين قيمة سمة UUID / ULID ككائن أو كسلسلة نصية. وسيحوّل Eloquent القيمة تلقائيًا إلى تمثيلها الثنائي. وعند جلب قيمة السمة، ستحصل دائمًا على سلسلة نصية عادية:

```php
use Illuminate\Support\Str;

$user->uuid = Str::uuid();

return $user->uuid;

// "6e8cdeed-2f32-40bd-b109-1e4405be2140"
```

<a name="date-casting"></a>
### تحويل التواريخ

افتراضيًا، يحوّل Eloquent العمودين `created_at` و`updated_at` إلى نسخ من [Carbon](https://github.com/briannesbitt/Carbon)، الذي يوسّع الصنف `DateTime` في PHP ويوفّر مجموعة متنوعة من التوابع المفيدة. ويمكنك تحويل سمات تواريخ إضافية بتعريف تحويلات تاريخ إضافية في التابع `casts` في نموذجك. وعادةً ينبغي تحويل التواريخ باستخدام أحد النوعين `datetime` أو `immutable_datetime`.

عند تعريف تحويل `date` أو `datetime`، يمكنك أيضًا تحديد صيغة التاريخ. وستُستخدم هذه الصيغة عندما [يُسلسَل النموذج إلى مصفوفة أو JSON](/docs/{{version}}/eloquent-serialization):

```php
/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'created_at' => 'datetime:Y-m-d',
    ];
}
```

عندما يُحوَّل عمود إلى تاريخ، يمكنك تعيين قيمة سمة النموذج المقابلة إلى طابع زمني UNIX، أو سلسلة تاريخ (`Y-m-d`)، أو سلسلة تاريخ ووقت، أو نسخة من `DateTime` / `Carbon`. وستُحوَّل قيمة التاريخ وتُخزَّن في قاعدة بياناتك بشكل صحيح.

يمكنك تخصيص صيغة التسلسل الافتراضية لجميع تواريخ نموذجك بتعريف التابع `serializeDate` في النموذج. لا يؤثر هذا التابع في طريقة تنسيق التواريخ للتخزين في قاعدة البيانات:

```php
/**
 * Prepare a date for array / JSON serialization.
 */
protected function serializeDate(DateTimeInterface $date): string
{
    return $date->format('Y-m-d');
}
```

ولتحديد الصيغة التي ينبغي استخدامها عند تخزين تواريخ النموذج فعليًا في قاعدة بياناتك، استخدم الوسيط `dateFormat` في سمة PHP (attribute) `Table` الخاصة بنموذجك:

```php
use Illuminate\Database\Eloquent\Attributes\Table;

#[Table(dateFormat: 'U')]
class Flight extends Model
{
    // ...
}
```

<a name="date-casting-and-timezones"></a>
#### تحويل التواريخ وتسلسلها والمناطق الزمنية

افتراضيًا، يُسلسِل التحويلان `date` و`datetime` التواريخ إلى سلسلة تاريخ بصيغة ISO-8601 بالتوقيت العالمي UTC (`YYYY-MM-DDTHH:MM:SS.uuuuuuZ`)، بغضّ النظر عن المنطقة الزمنية المحددة في خيار الإعدادات `timezone` في تطبيقك. ونوصيك بشدة باستخدام صيغة التسلسل هذه دائمًا، وبتخزين تواريخ تطبيقك بالمنطقة الزمنية UTC بعدم تغيير خيار الإعدادات `timezone` عن قيمته الافتراضية `UTC`. فاستخدام المنطقة الزمنية UTC باستمرار في تطبيقك يوفّر أقصى درجات التوافق مع مكتبات معالجة التواريخ الأخرى المكتوبة بـPHP وJavaScript.

إذا طُبّقت صيغة مخصصة على التحويل `date` أو `datetime`، مثل `datetime:Y-m-d H:i:s`، فستُستخدم المنطقة الزمنية الداخلية لنسخة Carbon أثناء تسلسل التاريخ. وعادةً ستكون هذه هي المنطقة الزمنية المحددة في خيار الإعدادات `timezone` في تطبيقك. لكن من المهم ملاحظة أن أعمدة `timestamp` مثل `created_at` و`updated_at` مستثناة من هذا السلوك وتُنسَّق دائمًا بالتوقيت UTC، بغضّ النظر عن إعداد المنطقة الزمنية في التطبيق.

<a name="enum-casting"></a>
### التحويل إلى تعداد (Enum)

يتيح لك Eloquent أيضًا تحويل قيم سماتك إلى [تعدادات (Enums)](https://www.php.net/manual/en/language.enumerations.backed.php) في PHP. ولتحقيق ذلك، يمكنك تحديد السمة والتعداد المراد التحويل إليه في التابع `casts` في نموذجك:

```php
use App\Enums\ServerStatus;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'status' => ServerStatus::class,
    ];
}
```

بعد تعريف التحويل في نموذجك، ستُحوَّل السمة المحددة تلقائيًا من تعداد وإليه عند التعامل معها:

```php
if ($server->status == ServerStatus::Provisioned) {
    $server->status = ServerStatus::Ready;

    $server->save();
}
```

<a name="casting-arrays-of-enums"></a>
#### تحويل مصفوفات التعدادات

قد تحتاج أحيانًا إلى أن يخزّن نموذجك مصفوفة من قيم التعدادات في عمود واحد. ولتحقيق ذلك، يمكنك استخدام أحد التحويلين `AsEnumArrayObject` أو `AsEnumCollection` اللذين يوفّرهما Laravel:

```php
use App\Enums\ServerStatus;
use Illuminate\Database\Eloquent\Casts\AsEnumCollection;

/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'statuses' => AsEnumCollection::of(ServerStatus::class),
    ];
}
```

<a name="encrypted-casting"></a>
### التحويل المشفّر

يشفّر التحويل `encrypted` قيمة سمة النموذج باستخدام ميزات [التشفير](/docs/{{version}}/encryption) المضمّنة في Laravel. بالإضافة إلى ذلك، تعمل التحويلات `encrypted:array` و`encrypted:collection` و`encrypted:object` و`AsEncryptedArrayObject` و`AsEncryptedCollection` مثل نظيراتها غير المشفّرة؛ لكن القيمة الأساسية تُشفَّر عند تخزينها في قاعدة بياناتك، كما تتوقع.

ولأن الطول النهائي للنص المشفّر لا يمكن التنبؤ به وهو أطول من نظيره النصي العادي، فتأكد من أن العمود المرتبط في قاعدة البيانات من النوع `TEXT` أو أكبر. بالإضافة إلى ذلك، وبما أن القيم مشفّرة في قاعدة البيانات، فلن تتمكن من الاستعلام عن قيم السمات المشفّرة أو البحث فيها.

<a name="key-rotation"></a>
#### تدوير المفتاح

كما قد تعلم، يشفّر Laravel السلاسل النصية باستخدام قيمة الإعداد `key` المحددة في ملف الإعدادات `app` في تطبيقك. وعادةً تطابق هذه القيمةُ قيمةَ متغير البيئة `APP_KEY`. وإذا احتجت إلى تدوير مفتاح تشفير تطبيقك، فيمكنك [فعل ذلك بسلاسة](/docs/{{version}}/encryption#gracefully-rotating-encryption-keys).

<a name="query-time-casting"></a>
### التحويل وقت الاستعلام

قد تحتاج أحيانًا إلى تطبيق تحويلات أثناء تنفيذ استعلام، كما في حالة اختيار قيمة خام من جدول. فمثلًا، تأمل الاستعلام التالي:

```php
use App\Models\Post;
use App\Models\User;

$users = User::select([
    'users.*',
    'last_posted_at' => Post::selectRaw('MAX(created_at)')
        ->whereColumn('user_id', 'users.id')
])->get();
```

ستكون السمة `last_posted_at` في نتائج هذا الاستعلام سلسلة نصية بسيطة. سيكون رائعًا لو استطعنا تطبيق التحويل `datetime` على هذه السمة أثناء تنفيذ الاستعلام. لحسن الحظ، يمكننا تحقيق ذلك باستخدام التابع `withCasts`:

```php
$users = User::select([
    'users.*',
    'last_posted_at' => Post::selectRaw('MAX(created_at)')
        ->whereColumn('user_id', 'users.id')
])->withCasts([
    'last_posted_at' => 'datetime'
])->get();
```

<a name="custom-casts"></a>
## التحويلات المخصصة

يتضمن Laravel مجموعة متنوعة من أنواع التحويل المفيدة المضمّنة؛ ومع ذلك، قد تحتاج أحيانًا إلى تعريف أنواع تحويل خاصة بك. ولإنشاء تحويل، نفّذ أمر Artisan المسمى `make:cast`. سيوضع صنف التحويل الجديد في المجلد `app/Casts`:

```shell
php artisan make:cast AsJson
```

تنفّذ جميع أصناف التحويل المخصصة الواجهة `CastsAttributes`. ويجب على الأصناف التي تنفّذ هذه الواجهة أن تعرّف التابعين `get` و`set`. يتولى التابع `get` تحويل قيمة خام من قاعدة البيانات إلى قيمة محوَّلة، بينما ينبغي أن يحوّل التابع `set` قيمة محوَّلة إلى قيمة خام يمكن تخزينها في قاعدة البيانات. وعلى سبيل المثال، سنعيد تنفيذ نوع التحويل `json` المضمّن كنوع تحويل مخصص:

```php
<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

class AsJson implements CastsAttributes
{
    /**
     * Cast the given value.
     *
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    public function get(
        Model $model,
        string $key,
        mixed $value,
        array $attributes,
    ): array {
        return json_decode($value, true);
    }

    /**
     * Prepare the given value for storage.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function set(
        Model $model,
        string $key,
        mixed $value,
        array $attributes,
    ): string {
        return json_encode($value);
    }
}
```

بعد تعريف نوع تحويل مخصص، يمكنك ربطه بسمة في النموذج باستخدام اسم صنفه:

```php
<?php

namespace App\Models;

use App\Casts\AsJson;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'options' => AsJson::class,
        ];
    }
}
```

<a name="value-object-casting"></a>
### التحويل إلى كائنات القيمة

لست مقيدًا بتحويل القيم إلى أنواع بدائية، فيمكنك أيضًا تحويلها إلى كائنات. وتعريف تحويلات مخصصة تحوّل القيم إلى كائنات يشبه كثيرًا التحويل إلى الأنواع البدائية؛ لكن إذا كان كائن القيمة يشمل أكثر من عمود واحد في قاعدة البيانات، فيجب أن يُرجع التابع `set` مصفوفة من أزواج مفتاح / قيمة تُستخدم لتعيين قيم خام قابلة للتخزين على النموذج. أما إذا كان كائن القيمة يؤثر في عمود واحد فقط، فيكفي أن تُرجع القيمة القابلة للتخزين.

على سبيل المثال، سنعرّف صنف تحويل مخصصًا يحوّل عدة قيم في النموذج إلى كائن قيمة واحد هو `Address`. سنفترض أن كائن القيمة `Address` يحتوي على خاصيتين عامتين: `lineOne` و`lineTwo`:

```php
<?php

namespace App\Casts;

use App\ValueObjects\Address;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;

class AsAddress implements CastsAttributes
{
    /**
     * Cast the given value.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function get(
        Model $model,
        string $key,
        mixed $value,
        array $attributes,
    ): Address {
        return new Address(
            $attributes['address_line_one'],
            $attributes['address_line_two']
        );
    }

    /**
     * Prepare the given value for storage.
     *
     * @param  array<string, mixed>  $attributes
     * @return array<string, string>
     */
    public function set(
        Model $model,
        string $key,
        mixed $value,
        array $attributes,
    ): array {
        if (! $value instanceof Address) {
            throw new InvalidArgumentException('The given value is not an Address instance.');
        }

        return [
            'address_line_one' => $value->lineOne,
            'address_line_two' => $value->lineTwo,
        ];
    }
}
```

عند التحويل إلى كائنات قيمة، ستُزامَن أي تغييرات تُجرى على كائن القيمة تلقائيًا مع النموذج قبل حفظه:

```php
use App\Models\User;

$user = User::find(1);

$user->address->lineOne = 'Updated Address Value';

$user->save();
```

> [!NOTE]
> إذا كنت تخطط لتسلسل نماذج Eloquent التي تحتوي على كائنات قيمة إلى JSON أو مصفوفات، فينبغي أن تنفّذ الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable` في كائن القيمة.

<a name="value-object-caching"></a>
#### التخزين المؤقت لكائنات القيمة

عندما تُجلب قيم السمات المحوَّلة إلى كائنات قيمة، يخزّنها Eloquent مؤقتًا. ولذلك ستُرجَع نسخة الكائن نفسها إذا جرى الوصول إلى السمة مرة أخرى.

وإذا أردت تعطيل سلوك التخزين المؤقت للكائنات في أصناف التحويل المخصصة، فيمكنك تعريف خاصية عامة باسم `withoutObjectCaching` في صنف التحويل المخصص:

```php
class AsAddress implements CastsAttributes
{
    public bool $withoutObjectCaching = true;

    // ...
}
```

<a name="array-json-serialization"></a>
### التسلسل إلى مصفوفة / JSON

عندما يُحوَّل نموذج Eloquent إلى مصفوفة أو JSON باستخدام التابعين `toArray` و`toJson`، ستُسلسَل عادةً كائنات القيمة في تحويلاتك المخصصة أيضًا ما دامت تنفّذ الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable`. لكن عند استخدام كائنات قيمة توفّرها مكتبات خارجية، قد لا تتمكن من إضافة هاتين الواجهتين إلى الكائن.

لذلك، يمكنك أن تحدّد أن صنف التحويل المخصص هو المسؤول عن تسلسل كائن القيمة. ولفعل ذلك، ينبغي أن ينفّذ صنف التحويل المخصص الواجهة `Illuminate\Contracts\Database\Eloquent\SerializesCastableAttributes`. تنص هذه الواجهة على أن صنفك ينبغي أن يحتوي على تابع `serialize` يُرجع الصيغة المُسلسَلة لكائن القيمة:

```php
/**
 * Get the serialized representation of the value.
 *
 * @param  array<string, mixed>  $attributes
 */
public function serialize(
    Model $model,
    string $key,
    mixed $value,
    array $attributes,
): string {
    return (string) $value;
}
```

<a name="inbound-casting"></a>
### التحويل الوارد فقط

قد تحتاج أحيانًا إلى كتابة صنف تحويل مخصص يحوّل القيم التي تُعيَّن على النموذج فقط، ولا ينفّذ أي عمليات عند جلب السمات من النموذج.

ينبغي أن تنفّذ التحويلات المخصصة الواردة فقط الواجهة `CastsInboundAttributes`، التي تتطلب تعريف التابع `set` فقط. ويمكن استدعاء أمر Artisan المسمى `make:cast` مع الخيار `--inbound` لتوليد صنف تحويل وارد فقط:

```shell
php artisan make:cast AsHash --inbound
```

ومن الأمثلة التقليدية على التحويل الوارد فقط تحويل «التجزئة» (hashing). فمثلًا، يمكننا تعريف تحويل يجزّئ القيم الواردة بخوارزمية معينة:

```php
<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsInboundAttributes;
use Illuminate\Database\Eloquent\Model;

class AsHash implements CastsInboundAttributes
{
    /**
     * Create a new cast class instance.
     */
    public function __construct(
        protected string|null $algorithm = null,
    ) {}

    /**
     * Prepare the given value for storage.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function set(
        Model $model,
        string $key,
        mixed $value,
        array $attributes,
    ): string {
        return is_null($this->algorithm)
            ? bcrypt($value)
            : hash($this->algorithm, $value);
    }
}
```

<a name="cast-parameters"></a>
### معاملات التحويل

عند ربط تحويل مخصص بنموذج، يمكن تحديد معاملات التحويل بفصلها عن اسم الصنف بالمحرف `:` وفصل المعاملات المتعددة بفواصل. وستُمرَّر المعاملات إلى الدالة البانية لصنف التحويل:

```php
/**
 * Get the attributes that should be cast.
 *
 * @return array<string, string>
 */
protected function casts(): array
{
    return [
        'secret' => AsHash::class.':sha256',
    ];
}
```

<a name="comparing-cast-values"></a>
### مقارنة القيم المحوَّلة

إذا أردت تحديد كيفية مقارنة قيمتين محوَّلتين لمعرفة ما إذا تغيّرتا، فيمكن لصنف التحويل المخصص أن ينفّذ الواجهة `Illuminate\Contracts\Database\Eloquent\ComparesCastableAttributes`. وهذا يمنحك تحكمًا دقيقًا في القيم التي يعدّها Eloquent متغيّرة، ومن ثم يحفظها في قاعدة البيانات عند تحديث النموذج.

تنص هذه الواجهة على أن صنفك ينبغي أن يحتوي على تابع `compare` يُرجع `true` إذا عُدّت القيمتان المعطيتان متساويتين:

```php
/**
 * Determine if the given values are equal.
 *
 * @param  \Illuminate\Database\Eloquent\Model  $model
 * @param  string  $key
 * @param  mixed  $firstValue
 * @param  mixed  $secondValue
 * @return bool
 */
public function compare(
    Model $model,
    string $key,
    mixed $firstValue,
    mixed $secondValue
): bool {
    return $firstValue === $secondValue;
}
```

<a name="castables"></a>
### الأصناف القابلة للتحويل (Castables)

قد ترغب في السماح لكائنات القيمة في تطبيقك بتعريف أصناف التحويل المخصصة الخاصة بها. فبدلًا من ربط صنف التحويل المخصص بنموذجك، يمكنك ربط صنف كائن قيمة ينفّذ الواجهة `Illuminate\Contracts\Database\Eloquent\Castable`:

```php
use App\ValueObjects\Address;

protected function casts(): array
{
    return [
        'address' => Address::class,
    ];
}
```

يجب على الكائنات التي تنفّذ الواجهة `Castable` أن تعرّف تابع `castUsing` يُرجع اسم صنف المحوِّل المخصص المسؤول عن التحويل من الصنف `Castable` وإليه:

```php
<?php

namespace App\ValueObjects;

use Illuminate\Contracts\Database\Eloquent\Castable;
use App\Casts\AsAddress;

class Address implements Castable
{
    /**
     * Get the name of the caster class to use when casting from / to this cast target.
     *
     * @param  array<string, mixed>  $arguments
     */
    public static function castUsing(array $arguments): string
    {
        return AsAddress::class;
    }
}
```

عند استخدام أصناف `Castable`، لا يزال بإمكانك تمرير وسائط في تعريف التابع `casts`. وستُمرَّر هذه الوسائط إلى التابع `castUsing`:

```php
use App\ValueObjects\Address;

protected function casts(): array
{
    return [
        'address' => Address::class.':argument',
    ];
}
```

<a name="anonymous-cast-classes"></a>
#### الأصناف القابلة للتحويل وأصناف التحويل المجهولة

بدمج «الأصناف القابلة للتحويل» مع [الأصناف المجهولة](https://www.php.net/manual/en/language.oop5.anonymous.php) في PHP، يمكنك تعريف كائن قيمة ومنطق تحويله ككائن واحد قابل للتحويل. ولتحقيق ذلك، أرجع صنفًا مجهولًا من التابع `castUsing` في كائن القيمة. وينبغي أن ينفّذ الصنف المجهول الواجهة `CastsAttributes`:

```php
<?php

namespace App\ValueObjects;

use Illuminate\Contracts\Database\Eloquent\Castable;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;

class Address implements Castable
{
    // ...

    /**
     * Get the caster class to use when casting from / to this cast target.
     *
     * @param  array<string, mixed>  $arguments
     */
    public static function castUsing(array $arguments): CastsAttributes
    {
        return new class implements CastsAttributes
        {
            public function get(
                Model $model,
                string $key,
                mixed $value,
                array $attributes,
            ): Address {
                return new Address(
                    $attributes['address_line_one'],
                    $attributes['address_line_two']
                );
            }

            public function set(
                Model $model,
                string $key,
                mixed $value,
                array $attributes,
            ): array {
                return [
                    'address_line_one' => $value->lineOne,
                    'address_line_two' => $value->lineTwo,
                ];
            }
        };
    }
}
```
