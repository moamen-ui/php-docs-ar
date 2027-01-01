# Eloquent: الـ mutators والـ casting

- [مقدمة](#introduction)
- [الـ accessors والـ mutators](#accessors-and-mutators)
    - [تعريف الـ accessor](#defining-an-accessor)
    - [تعريف الـ mutator](#defining-a-mutator)
- [الـ casting للسمات](#attribute-casting)
    - [الـ casting إلى مصفوفة وJSON](#array-and-json-casting)
    - [الـ casting إلى Vector](#vector-casting)
    - [الـ casting الثنائي](#binary-casting)
    - [الـ casting للتواريخ](#date-casting)
    - [الـ casting إلى enum](#enum-casting)
    - [الـ casting المشفّر](#encrypted-casting)
    - [الـ casting وقت الـ query](#query-time-casting)
- [الـ casts المخصصة](#custom-casts)
    - [الـ casting إلى كائنات القيمة](#value-object-casting)
    - [الـ serialization إلى مصفوفة / JSON](#array-json-serialization)
    - [الـ casting الوارد فقط](#inbound-casting)
    - [معاملات الـ cast](#cast-parameters)
    - [مقارنة القيم المحوَّلة](#comparing-cast-values)
    - [الأصناف القابلة للتحويل](#castables)

<a name="introduction"></a>
## مقدمة

تتيح لك الـ accessors والـ mutators والـ attribute casting تحويلَ قيم سمات (attribute) Eloquent عند جلبها أو تعيينها على نسخ (instance) الـ models. فمثلًا، قد ترغب في استخدام [مشفّر Laravel](/docs/{{version}}/encryption) لتشفير قيمة أثناء تخزينها في قاعدة البيانات، ثم فك تشفير السمة تلقائيًا عند الوصول إليها في Eloquent model. أو قد ترغب في تحويل سلسلة JSON نصية مخزّنة في قاعدة بياناتك إلى مصفوفة (array) عند الوصول إليها عبر Eloquent model.

<a name="accessors-and-mutators"></a>
## الـ accessors والـ mutators

<a name="defining-an-accessor"></a>
### تعريف الـ accessor

يحوّل الـ accessor قيمة سمة (attribute) Eloquent عند الوصول إليها. ولتعريف accessor، أنشئ دالة صنف (method) محمية (protected) في الـ model لتمثّل السمة التي يمكن الوصول إليها. ينبغي أن يطابق اسم هذه الدالة تمثيل «camel case» للسمة الفعلية في الـ model / العمود في قاعدة البيانات عند الاقتضاء.

في هذا المثال، سنعرّف accessor للسمة `first_name`. سيستدعي Eloquent هذا الـ accessor تلقائيًا عند محاولة جلب قيمة السمة `first_name`. يجب أن تحدّد جميع دوال الـ accessor / mutator الخاصة بالسمات نوع القيمة المُرجَعة (type-hint) بأنه `Illuminate\Database\Eloquent\Casts\Attribute`:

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

تُرجع جميع الـ accessors نسخة (instance) من `Attribute` تحدّد كيفية الوصول إلى السمة، وكيفية تعديلها اختياريًا. في هذا المثال، نحدّد فقط كيفية الوصول إلى السمة. ولفعل ذلك، نمرّر الوسيط `get` إلى الـ constructor الخاص بالصنف `Attribute`.

كما ترى، تُمرَّر القيمة الأصلية للعمود إلى الـ accessor، مما يتيح لك معالجتها وإرجاعها. وللوصول إلى قيمة الـ accessor، يكفي أن تصل إلى السمة `first_name` على نسخة من الـ model:

```php
use App\Models\User;

$user = User::find(1);

$firstName = $user->first_name;
```

> [!NOTE]
> إذا أردت إضافة هذه القيم المحسوبة إلى تمثيلات الـ model على شكل مصفوفة (array) / JSON، [فستحتاج إلى إلحاقها](/docs/{{version}}/eloquent-serialization#appending-values-to-json).

<a name="building-value-objects-from-multiple-attributes"></a>
#### بناء كائنات القيمة من عدة سمات

قد يحتاج الـ accessor أحيانًا إلى تحويل عدة سمات (attribute) في الـ model إلى «كائن قيمة» (value object) واحد. ولفعل ذلك، يمكن للـ closure `get` أن يقبل وسيطًا (argument) ثانيًا هو `$attributes`، وسيُمرَّر إليه تلقائيًا ويحتوي على مصفوفة (array) بجميع سمات الـ model الحالية:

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
#### الـ caching في الـ accessors

عندما تُرجع الـ accessors كائنات قيمة (value object)، فإن أي تغييرات تُجرى على كائن القيمة ستُزامَن تلقائيًا مع الـ model قبل حفظه. وهذا ممكن لأن Eloquent يحتفظ بالنسخ (instance) التي تُرجعها الـ accessors ليتمكن من إرجاع النسخة نفسها في كل مرة يُستدعى فيها الـ accessor:

```php
use App\Models\User;

$user = User::find(1);

$user->address->lineOne = 'Updated Address Line 1 Value';
$user->address->lineTwo = 'Updated Address Line 2 Value';

$user->save();
```

ومع ذلك، قد ترغب أحيانًا في تفعيل الـ caching للقيم البدائية مثل السلاسل النصية (string) والقيم المنطقية (boolean)، خاصة إذا كان حسابها مكلفًا. ولتحقيق ذلك، يمكنك استدعاء الدالة `shouldCache` عند تعريف الـ accessor:

```php
protected function hash(): Attribute
{
    return Attribute::make(
        get: fn (string $value) => bcrypt(gzuncompress($value)),
    )->shouldCache();
}
```

وإذا أردت تعطيل سلوك الـ caching للكائنات (object) في السمات (attribute)، فيمكنك استدعاء الدالة `withoutObjectCaching` عند تعريف السمة:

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
### تعريف الـ mutator

يحوّل الـ mutator قيمة سمة (attribute) Eloquent عند تعيينها. ولتعريف mutator، يمكنك تمرير الوسيط `set` عند تعريف السمة. لنعرّف mutator للسمة `first_name`. سيُستدعى هذا الـ mutator تلقائيًا عندما نحاول تعيين قيمة السمة `first_name` على الـ model:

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

سيستقبل الـ closure الخاص بالـ mutator القيمة التي تُعيَّن للسمة، مما يتيح لك معالجتها وإرجاع القيمة بعد معالجتها. ولاستخدام الـ mutator لدينا، يكفي أن نعيّن السمة `first_name` على Eloquent model:

```php
use App\Models\User;

$user = User::find(1);

$user->first_name = 'Sally';
```

في هذا المثال، سيُستدعى الـ callback `set` بالقيمة `Sally`. ثم سيطبّق الـ mutator الدالة `strtolower` على الاسم ويعيّن القيمة الناتجة في المصفوفة (array) الداخلية `$attributes` للـ model.

<a name="mutating-multiple-attributes"></a>
#### تعديل عدة سمات

قد يحتاج الـ mutator أحيانًا إلى تعيين عدة سمات (attribute) في الـ model نفسه. ولفعل ذلك، يمكنك إرجاع مصفوفة (array) من الـ closure `set`. يجب أن يطابق كل مفتاح في المصفوفة سمة فعلية / عمودًا في قاعدة البيانات مرتبطًا بالـ model:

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
## الـ casting للسمات

يوفّر الـ attribute casting وظيفة مشابهة للـ accessors والـ mutators دون أن تضطر إلى تعريف أي دوال إضافية في الـ model. وبدلًا من ذلك، توفّر الدالة `casts` في الـ model طريقة مريحة لتحويل السمات (attribute) إلى أنواع البيانات الشائعة.

يجب أن تُرجع الدالة `casts` مصفوفة (array) يكون فيها المفتاح هو اسم السمة المراد تحويلها، والقيمة هي النوع الذي تريد تحويل العمود إليه. وأنواع الـ cast المدعومة هي:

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

لتوضيح الـ attribute casting، لنحوّل السمة `is_admin`، المخزّنة في قاعدة بياناتنا كعدد صحيح (integer) بقيمة `0` أو `1`، إلى قيمة منطقية (boolean):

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

بعد تعريف الـ cast، ستُحوَّل السمة `is_admin` دائمًا إلى قيمة منطقية عند الوصول إليها، حتى لو كانت القيمة الأصلية مخزّنة في قاعدة البيانات كعدد صحيح:

```php
$user = App\Models\User::find(1);

if ($user->is_admin) {
    // ...
}
```

إذا احتجت إلى إضافة cast جديد مؤقت في وقت التشغيل (runtime)، فيمكنك استخدام الدالة `mergeCasts`. ستُضاف تعريفات الـ cast هذه إلى أي casts معرّفة مسبقًا في الـ model:

```php
$user->mergeCasts([
    'is_admin' => 'integer',
    'options' => 'object',
]);
```

> [!WARNING]
> لن تُحوَّل السمات التي قيمتها `null`. كما ينبغي ألا تعرّف أبدًا cast (أو سمة) يحمل الاسم نفسه الذي تحمله علاقة (relationship)، وألا تعيّن cast للمفتاح الأساسي (primary key) للـ model.

<a name="stringable-casting"></a>
#### الـ casting إلى Stringable

يمكنك استخدام صنف (class) الـ cast `Illuminate\Database\Eloquent\Casts\AsStringable` لتحويل سمة (attribute) في الـ model إلى [كائن (object) Illuminate\Support\Stringable السلس (fluent)](/docs/{{version}}/strings#fluent-strings-method-list):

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
### الـ casting إلى مصفوفة وJSON

يفيد الـ cast `array` بصورة خاصة عند التعامل مع أعمدة تُخزَّن بصيغة serialized JSON. فمثلًا، إذا كانت قاعدة بياناتك تحتوي على حقل من النوع `JSON` أو `TEXT` يحمل serialized JSON، فإن إضافة الـ cast `array` إلى تلك السمة (attribute) ستجعل Eloquent يعمل deserialize لها تلقائيًا إلى مصفوفة (array) PHP عند الوصول إليها عبر Eloquent model:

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

بعد تعريف الـ cast، يمكنك الوصول إلى السمة `options` وسيجري عمل deserialize لها تلقائيًا من JSON إلى مصفوفة PHP. وعندما تعيّن قيمة السمة `options`، سيجري عمل serialize للمصفوفة المعطاة تلقائيًا مرة أخرى إلى JSON للتخزين:

```php
use App\Models\User;

$user = User::find(1);

$options = $user->options;

$options['key'] = 'value';

$user->options = $options;

$user->save();
```

ولتحديث حقل واحد من سمة JSON بصياغة (syntax) أكثر اختصارًا، يمكنك [جعل السمة قابلة للـ mass assignment](/docs/{{version}}/eloquent#mass-assignment-json-columns) واستخدام معامل العملية (operator) `->` عند استدعاء الدالة `update`:

```php
$user = User::find(1);

$user->update(['options->key' => 'value']);
```

<a name="json-and-unicode"></a>
#### JSON وUnicode

إذا أردت تخزين سمة (attribute) المصفوفة (array) بصيغة JSON مع محارف Unicode غير مُهرَّبة (escape)، فيمكنك استخدام الـ cast `json:unicode`:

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
#### الـ casting إلى ArrayObject وCollection

مع أن الـ cast القياسي `array` كافٍ لكثير من التطبيقات، فإن له بعض العيوب. فبما أن الـ cast `array` يُرجع نوعًا (type) بدائيًا، لا يمكن تعديل عنصر من عناصر المصفوفة (array) مباشرة. فمثلًا، ستؤدي الشيفرة التالية إلى خطأ في PHP:

```php
$user = User::find(1);

$user->options['key'] = $value;
```

ولحل هذه المشكلة، يوفّر Laravel الـ cast `AsArrayObject` الذي يحوّل سمة (attribute) JSON إلى الصنف (class) [ArrayObject](https://www.php.net/manual/en/class.arrayobject.php). وتعتمد هذه الميزة على تنفيذ [الـ casts المخصصة](#custom-casts) في Laravel، الذي يتيح له حفظ الكائن (object) المعدَّل في الـ cache وتحويله بذكاء بحيث يمكن تعديل عناصر فردية دون حدوث خطأ في PHP. ولاستخدام الـ cast `AsArrayObject`، أسنده ببساطة إلى سمة:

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

وبالمثل، يوفّر Laravel الـ cast `AsCollection` الذي يحوّل سمة JSON إلى نسخة (instance) من [Collection](/docs/{{version}}/collections) في Laravel:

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

افتراضيًا، سيؤدي إسناد `null` إلى سمة محوَّلة بـ`AsArrayObject` أو `AsCollection` إلى تخزين القيمة `null` بصيغة JSON في قاعدة البيانات. وإذا أردت تخزين القيم `null` كقيم `NULL` أصلية في SQL، فيمكنك استدعاء الدالة `nullable` عند تعريف الـ cast:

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

ويمكن أيضًا دمج الدالة `nullable` مع صنف collection مخصص:

```php
'options' => AsCollection::nullable(OptionCollection::class),
```

كما يوفّر الـ cast `AsArrayObject` الدالة `nullable` بالسلوك نفسه.

وإذا أردت أن ينشئ الـ cast `AsCollection` نسخة من صنف collection مخصص بدلًا من صنف الـ collection الأساسي في Laravel، فيمكنك تمرير اسم صنف الـ collection وسيطًا (argument) للـ cast:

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

ويمكن استخدام الدالة `of` للإشارة إلى أن عناصر الـ collection ينبغي تحويلها إلى كائنات من صنف معين عبر [الدالة mapInto](/docs/{{version}}/collections#method-mapinto) في الـ collection:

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

عند تحويل الـ collections إلى كائنات، ينبغي أن تنفّذ (implement) الكائنات الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable` لتحديد كيفية عمل serialize لنسخها إلى JSON في قاعدة البيانات:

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
### الـ casting إلى Vector

يمكنك استخدام صنف (class) الـ cast `Illuminate\Database\Eloquent\Casts\AsVector` لتحويل عمود متجهات (vector) في قاعدة البيانات إلى مصفوفة (array) PHP ومنها:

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

عند تعيين السمة (attribute)، يقبل الـ cast مصفوفة PHP أو نسخة (instance) من `Arrayable`، مثل الـ collection في Laravel. وعند جلب السمة، يُرجع الـ cast مصفوفة من الأعداد العشرية (floats).

<a name="binary-casting"></a>
### الـ casting الثنائي

إذا كان Eloquent model يحتوي على عمود `uuid` أو `ulid` من [النوع الثنائي](/docs/{{version}}/migrations#column-method-binary) إضافةً إلى عمود المعرّف ذي الزيادة التلقائية، فيمكنك استخدام الـ cast `AsBinary` لتحويل القيمة تلقائيًا من تمثيلها الثنائي وإليه:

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

بعد تعريف الـ cast في الـ model، يمكنك تعيين قيمة سمة (attribute) UUID / ULID ككائن (object) أو كسلسلة نصية (string). وسيحوّل Eloquent القيمة تلقائيًا إلى تمثيلها الثنائي. وعند جلب قيمة السمة، ستحصل دائمًا على سلسلة نصية عادية:

```php
use Illuminate\Support\Str;

$user->uuid = Str::uuid();

return $user->uuid;

// "6e8cdeed-2f32-40bd-b109-1e4405be2140"
```

<a name="date-casting"></a>
### الـ casting للتواريخ

افتراضيًا، يحوّل Eloquent العمودين `created_at` و`updated_at` إلى نسخ (instance) من [Carbon](https://github.com/briannesbitt/Carbon)، الذي يوسّع الصنف `DateTime` في PHP ويوفّر مجموعة متنوعة من الدوال المفيدة. ويمكنك تحويل سمات (attribute) تواريخ إضافية بتعريف casts تاريخ إضافية في الدالة `casts` في الـ model. وعادةً ينبغي تحويل التواريخ باستخدام أحد النوعين `datetime` أو `immutable_datetime`.

عند تعريف cast `date` أو `datetime`، يمكنك أيضًا تحديد صيغة التاريخ. وستُستخدم هذه الصيغة عندما [يجري عمل serialize للـ model إلى مصفوفة (array) أو JSON](/docs/{{version}}/eloquent-serialization):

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

عندما يُحوَّل عمود إلى تاريخ، يمكنك تعيين قيمة سمة الـ model المقابلة إلى طابع زمني UNIX، أو سلسلة تاريخ (`Y-m-d`)، أو سلسلة تاريخ ووقت، أو نسخة من `DateTime` / `Carbon`. وستُحوَّل قيمة التاريخ وتُخزَّن في قاعدة بياناتك بشكل صحيح.

يمكنك تخصيص صيغة الـ serialization الافتراضية لجميع تواريخ الـ model بتعريف الدالة `serializeDate` في الـ model. لا تؤثر هذه الدالة في طريقة تنسيق التواريخ للتخزين في قاعدة البيانات:

```php
/**
 * Prepare a date for array / JSON serialization.
 */
protected function serializeDate(DateTimeInterface $date): string
{
    return $date->format('Y-m-d');
}
```

ولتحديد الصيغة التي ينبغي استخدامها عند تخزين تواريخ الـ model فعليًا في قاعدة بياناتك، استخدم الوسيط `dateFormat` في سمة PHP `Table` الخاصة بالـ model:

```php
use Illuminate\Database\Eloquent\Attributes\Table;

#[Table(dateFormat: 'U')]
class Flight extends Model
{
    // ...
}
```

<a name="date-casting-and-timezones"></a>
#### الـ casting للتواريخ والـ serialization والمناطق الزمنية

افتراضيًا، تحوّل الـ casts `date` و`datetime` التواريخ عند عمل serialize لها إلى سلسلة تاريخ (string) بصيغة ISO-8601 بالتوقيت العالمي UTC (`YYYY-MM-DDTHH:MM:SS.uuuuuuZ`)، بغضّ النظر عن المنطقة الزمنية المحددة في خيار الإعدادات `timezone` في تطبيقك. ونوصيك بشدة باستخدام صيغة الـ serialization هذه دائمًا، وبتخزين تواريخ تطبيقك بالمنطقة الزمنية UTC بعدم تغيير خيار الإعدادات `timezone` عن قيمته الافتراضية `UTC`. فاستخدام المنطقة الزمنية UTC باستمرار في تطبيقك يوفّر أقصى درجات التوافق مع مكتبات معالجة التواريخ الأخرى المكتوبة بـ PHP وJavaScript.

إذا طُبّقت صيغة مخصصة على الـ cast `date` أو `datetime`، مثل `datetime:Y-m-d H:i:s`، فستُستخدم المنطقة الزمنية الداخلية لنسخة (instance) Carbon أثناء الـ serialization للتاريخ. وعادةً ستكون هذه هي المنطقة الزمنية المحددة في خيار الإعدادات `timezone` في تطبيقك. لكن من المهم ملاحظة أن أعمدة `timestamp` مثل `created_at` و`updated_at` مستثناة من هذا السلوك وتُنسَّق دائمًا بالتوقيت UTC، بغضّ النظر عن إعداد المنطقة الزمنية في التطبيق.

<a name="enum-casting"></a>
### الـ casting إلى enum

يتيح لك Eloquent أيضًا تحويل قيم السمات (attribute) إلى [الـ enums](https://www.php.net/manual/en/language.enumerations.backed.php) في PHP. ولتحقيق ذلك، يمكنك تحديد السمة والـ enum المراد التحويل إليه في الدالة `casts` في الـ model:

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

بعد تعريف الـ cast في الـ model، ستُحوَّل السمة المحددة تلقائيًا من enum وإليه عند التعامل معها:

```php
if ($server->status == ServerStatus::Provisioned) {
    $server->status = ServerStatus::Ready;

    $server->save();
}
```

<a name="casting-arrays-of-enums"></a>
#### تحويل مصفوفات الـ enums

قد تحتاج أحيانًا إلى أن يخزّن الـ model مصفوفة (array) من قيم الـ enums في عمود واحد. ولتحقيق ذلك، يمكنك استخدام أحد الـ casts `AsEnumArrayObject` أو `AsEnumCollection` التي يوفّرها Laravel:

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
### الـ casting المشفّر

يشفّر الـ cast `encrypted` قيمة سمة (attribute) الـ model باستخدام ميزات [التشفير (encryption)](/docs/{{version}}/encryption) المضمّنة في Laravel. بالإضافة إلى ذلك، تعمل الـ casts `encrypted:array` و`encrypted:collection` و`encrypted:object` و`AsEncryptedArrayObject` و`AsEncryptedCollection` مثل نظيراتها غير المشفّرة؛ لكن القيمة الأساسية تُشفَّر عند تخزينها في قاعدة بياناتك، كما تتوقع.

ولأن الطول النهائي للنص المشفّر لا يمكن التنبؤ به وهو أطول من نظيره النصي العادي، فتأكد من أن العمود المرتبط في قاعدة البيانات من النوع `TEXT` أو أكبر. بالإضافة إلى ذلك، وبما أن القيم مشفّرة في قاعدة البيانات، فلن تتمكن من عمل query عن قيم السمات المشفّرة أو البحث فيها.

<a name="key-rotation"></a>
#### تدوير المفتاح

كما قد تعلم، يشفّر Laravel السلاسل النصية (string) باستخدام قيمة الإعداد `key` المحددة في ملف الإعدادات `app` في تطبيقك. وعادةً تطابق هذه القيمةُ قيمةَ متغير البيئة `APP_KEY`. وإذا احتجت إلى تدوير مفتاح تشفير تطبيقك، فيمكنك [فعل ذلك بسلاسة](/docs/{{version}}/encryption#gracefully-rotating-encryption-keys).

<a name="query-time-casting"></a>
### الـ casting وقت الـ query

قد تحتاج أحيانًا إلى تطبيق casts أثناء تنفيذ query، كما في حالة اختيار قيمة خام من جدول. فمثلًا، تأمل الـ query التالي:

```php
use App\Models\Post;
use App\Models\User;

$users = User::select([
    'users.*',
    'last_posted_at' => Post::selectRaw('MAX(created_at)')
        ->whereColumn('user_id', 'users.id')
])->get();
```

ستكون السمة `last_posted_at` في نتائج هذا الـ query سلسلة نصية (string) بسيطة. سيكون رائعًا لو استطعنا تطبيق الـ cast `datetime` على هذه السمة (attribute) أثناء تنفيذ الـ query. لحسن الحظ، يمكننا تحقيق ذلك باستخدام الدالة `withCasts`:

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
## الـ casts المخصصة

يتضمن Laravel مجموعة متنوعة من أنواع الـ cast المفيدة المضمّنة؛ ومع ذلك، قد تحتاج أحيانًا إلى تعريف أنواع cast خاصة بك. ولإنشاء cast، نفّذ أمر Artisan المسمى `make:cast`. سيوضع صنف (class) الـ cast الجديد في المجلد `app/Casts`:

```shell
php artisan make:cast AsJson
```

تنفّذ (implement) جميع أصناف الـ cast المخصصة الواجهة `CastsAttributes`. ويجب على الأصناف التي تنفّذ هذه الواجهة (interface) أن تعرّف الدالتين `get` و`set`. تتولى الدالة `get` تحويل قيمة خام من قاعدة البيانات إلى قيمة محوَّلة، بينما ينبغي أن تحوّل الدالة `set` قيمة محوَّلة إلى قيمة خام يمكن تخزينها في قاعدة البيانات. وعلى سبيل المثال، سنعيد تنفيذ نوع الـ cast `json` المضمّن كنوع cast مخصص:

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

بعد تعريف نوع cast مخصص، يمكنك ربطه بسمة (attribute) في الـ model باستخدام اسم صنفه:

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
### الـ casting إلى كائنات القيمة

لست مقيدًا بتحويل القيم إلى أنواع بدائية، فيمكنك أيضًا تحويلها إلى كائنات (object). وتعريف الـ casts المخصصة التي تحوّل القيم إلى كائنات يشبه كثيرًا التحويل إلى الأنواع البدائية؛ لكن إذا كان كائن القيمة (value object) يشمل أكثر من عمود واحد في قاعدة البيانات، فيجب أن تُرجع الدالة `set` مصفوفة (array) من أزواج مفتاح / قيمة تُستخدم لتعيين قيم خام قابلة للتخزين على الـ model. أما إذا كان كائن القيمة يؤثر في عمود واحد فقط، فيكفي أن تُرجع القيمة القابلة للتخزين.

على سبيل المثال، سنعرّف صنف (class) الـ cast مخصصًا يحوّل عدة قيم في الـ model إلى كائن قيمة واحد هو `Address`. سنفترض أن كائن القيمة `Address` يحتوي على خاصيتين (property) عامتين: `lineOne` و`lineTwo`:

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

عند التحويل إلى كائنات قيمة، ستُزامَن أي تغييرات تُجرى على كائن القيمة تلقائيًا مع الـ model قبل حفظه:

```php
use App\Models\User;

$user = User::find(1);

$user->address->lineOne = 'Updated Address Value';

$user->save();
```

> [!NOTE]
> إذا كنت تخطط لعمل serialize لـ Eloquent models التي تحتوي على كائنات قيمة إلى JSON أو مصفوفات، فينبغي أن تنفّذ (implement) الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable` في كائن القيمة.

<a name="value-object-caching"></a>
#### الـ caching لكائنات القيمة

عندما تُجلب قيم السمات (attribute) المحوَّلة إلى كائنات قيمة (value object)، يحفظها Eloquent في الـ cache. ولذلك ستُرجَع نسخة (instance) الكائن نفسها إذا جرى الوصول إلى السمة مرة أخرى.

وإذا أردت تعطيل سلوك الـ caching للكائنات في أصناف (class) الـ cast المخصصة، فيمكنك تعريف خاصية (property) عامة باسم `withoutObjectCaching` في صنف الـ cast المخصص:

```php
class AsAddress implements CastsAttributes
{
    public bool $withoutObjectCaching = true;

    // ...
}
```

<a name="array-json-serialization"></a>
### الـ serialization إلى مصفوفة / JSON

عندما يُحوَّل Eloquent model إلى مصفوفة (array) أو JSON باستخدام الدالتين `toArray` و`toJson`، سيجري عادةً عمل serialize لكائنات القيمة (value object) في الـ casts المخصصة أيضًا ما دامت تنفّذ (implement) الواجهتين `Illuminate\Contracts\Support\Arrayable` و`JsonSerializable`. لكن عند استخدام كائنات قيمة توفّرها مكتبات خارجية، قد لا تتمكن من إضافة هاتين الواجهتين إلى الكائن.

لذلك، يمكنك أن تحدّد أن صنف (class) الـ cast المخصص هو المسؤول عن عمل serialize لكائن القيمة. ولفعل ذلك، ينبغي أن ينفّذ صنف الـ cast المخصص الواجهة `Illuminate\Contracts\Database\Eloquent\SerializesCastableAttributes`. تنص هذه الواجهة (interface) على أن صنفك ينبغي أن يحتوي على دالة `serialize` تُرجع شكل كائن القيمة بعد الـ serialization:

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
### الـ casting الوارد فقط

قد تحتاج أحيانًا إلى كتابة صنف (class) cast مخصص يحوّل القيم التي تُعيَّن على الـ model فقط، ولا ينفّذ أي عمليات عند جلب السمات (attribute) من الـ model.

ينبغي أن تنفّذ (implement) الـ casts المخصصة الواردة فقط الواجهة `CastsInboundAttributes`، التي تتطلب تعريف الدالة `set` فقط. ويمكن استدعاء أمر Artisan المسمى `make:cast` مع الخيار `--inbound` لتوليد صنف cast وارد فقط:

```shell
php artisan make:cast AsHash --inbound
```

ومن الأمثلة التقليدية على الـ cast الوارد فقط الـ cast الخاص بـ «hashing». فمثلًا، يمكننا تعريف cast يعمل hash للقيم الواردة بخوارزمية معينة:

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
### معاملات الـ cast

عند ربط cast مخصص بـ model، يمكن تحديد معاملات (parameter) الـ cast بفصلها عن اسم الصنف (class) بالمحرف `:` وفصل المعاملات المتعددة بفواصل. وستُمرَّر المعاملات إلى الـ constructor الخاص بصنف الـ cast:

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

إذا أردت تحديد كيفية مقارنة قيمتين محوَّلتين لمعرفة ما إذا تغيّرتا، فيمكن لصنف (class) الـ cast المخصص أن ينفّذ (implement) الواجهة `Illuminate\Contracts\Database\Eloquent\ComparesCastableAttributes`. وهذا يمنحك تحكمًا دقيقًا في القيم التي يعدّها Eloquent متغيّرة، ومن ثم يحفظها في قاعدة البيانات عند تحديث الـ model.

تنص هذه الواجهة (interface) على أن صنفك ينبغي أن يحتوي على دالة `compare` تُرجع `true` إذا عُدّت القيمتان المعطيتان متساويتين:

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
### الأصناف القابلة للتحويل

قد ترغب في السماح لكائنات القيمة (value object) في تطبيقك بتعريف أصناف (class) الـ cast المخصصة الخاصة بها. فبدلًا من ربط صنف الـ cast المخصص بالـ model، يمكنك ربط صنف كائن قيمة ينفّذ (implement) الواجهة `Illuminate\Contracts\Database\Eloquent\Castable`:

```php
use App\ValueObjects\Address;

protected function casts(): array
{
    return [
        'address' => Address::class,
    ];
}
```

يجب على الكائنات (object) التي تنفّذ الواجهة `Castable` أن تعرّف دالة `castUsing` تُرجع اسم صنف الـ caster المخصص المسؤول عن التحويل من الصنف `Castable` وإليه:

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

عند استخدام أصناف `Castable`، لا يزال بإمكانك تمرير وسائط (argument) في تعريف الدالة `casts`. وستُمرَّر هذه الوسائط إلى الدالة `castUsing`:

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
#### الأصناف القابلة للتحويل وأصناف الـ cast المجهولة

بدمج «الأصناف القابلة للتحويل» مع [الأصناف (class) المجهولة](https://www.php.net/manual/en/language.oop5.anonymous.php) في PHP، يمكنك تعريف كائن قيمة (value object) ومنطق تحويله ككائن واحد قابل للتحويل. ولتحقيق ذلك، أرجع صنفًا مجهولًا من الدالة `castUsing` في كائن القيمة. وينبغي أن ينفّذ (implement) الصنف المجهول الواجهة `CastsAttributes`:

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
