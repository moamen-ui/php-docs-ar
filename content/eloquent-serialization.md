# Eloquent: الـ serialization

- [مقدمة](#introduction)
- [الـ serialization للـ models والـ collections](#serializing-models-and-collections)
    - [الـ serialization إلى مصفوفات](#serializing-to-arrays)
    - [الـ serialization إلى JSON](#serializing-to-json)
- [إخفاء السمات من JSON](#hiding-attributes-from-json)
- [إلحاق قيم بـ JSON](#appending-values-to-json)
- [الـ serialization للتواريخ](#date-serialization)

<a name="introduction"></a>
## مقدمة

عند بناء الـ APIs باستخدام Laravel، ستحتاج غالبًا إلى تحويل الـ models وعلاقاتها (relationship) إلى مصفوفات (array) أو JSON. يوفّر Eloquent دوال صنف (method) مريحة لإجراء هذه التحويلات، كما يتيح لك التحكم في السمات (attribute) التي تُضمَّن في تمثيل الـ models بعد الـ serialization.

> [!NOTE]
> للحصول على طريقة أكثر متانة للتعامل مع الـ serialization إلى JSON للـ models والـ collections في Eloquent، راجع توثيق [الـ API resources في Eloquent](/docs/{{version}}/eloquent-resources).

<a name="serializing-models-and-collections"></a>
## الـ serialization للـ models والـ collections

<a name="serializing-to-arrays"></a>
### الـ serialization إلى مصفوفات

لتحويل model و[علاقاته (relationship)](/docs/{{version}}/eloquent-relationships) المحمّلة إلى مصفوفة (array)، استخدم الدالة `toArray`. هذه الدالة تعاودية، لذا ستُحوَّل جميع السمات (attribute) وجميع العلاقات (بما فيها علاقات العلاقات) إلى مصفوفات:

```php
use App\Models\User;

$user = User::with('roles')->first();

return $user->toArray();
```

يمكن استخدام الدالة `attributesToArray` لتحويل سمات الـ model إلى مصفوفة دون علاقاته:

```php
$user = User::first();

return $user->attributesToArray();
```

يمكنك أيضًا تحويل [الـ collections](/docs/{{version}}/eloquent-collections) كاملة من الـ models إلى مصفوفات عبر استدعاء الدالة `toArray` على نسخة (instance) الـ collection:

```php
$users = User::all();

return $users->toArray();
```

<a name="serializing-to-json"></a>
### الـ serialization إلى JSON

لتحويل model إلى JSON، استخدم الدالة `toJson`. وكما هو الحال مع `toArray`، فإن الدالة `toJson` تعاودية، لذا ستُحوَّل جميع السمات (attribute) والعلاقات (relationship) إلى JSON. ويمكنك أيضًا تحديد أي خيارات لترميز JSON [تدعمها PHP](https://secure.php.net/manual/en/function.json-encode.php):

```php
use App\Models\User;

$user = User::find(1);

return $user->toJson();

return $user->toJson(JSON_PRETTY_PRINT);
```

بدلًا من ذلك، يمكنك تحويل model أو collection إلى سلسلة نصية (string)، وسيستدعي ذلك تلقائيًا الدالة `toJson` على الـ model أو الـ collection:

```php
return (string) User::find(1);
```

ولأن الـ models والـ collections تُحوَّل إلى JSON عند تحويلها إلى سلسلة نصية، يمكنك إرجاع كائنات (object) Eloquent مباشرةً من الـ routes أو الـ controllers في تطبيقك. وسيعمل Laravel تلقائيًا serialization للـ Eloquent models والـ collections إلى JSON عند إرجاعها من الـ routes أو الـ controllers:

```php
Route::get('/users', function () {
    return User::all();
});
```

<a name="relationships"></a>
#### العلاقات

عندما يُحوَّل Eloquent model إلى JSON، تُضمَّن علاقاته (relationship) المحمّلة تلقائيًا بوصفها سمات (attribute) في كائن (object) JSON. وأيضًا، رغم أن دوال الصنف (method) الخاصة بالعلاقات في Eloquent تُعرَّف بأسماء بصيغة «camel case»، فإن سمة JSON الخاصة بالعلاقة ستكون بصيغة «snake case».

<a name="hiding-attributes-from-json"></a>
## إخفاء السمات من JSON

قد ترغب أحيانًا في تقييد السمات (attribute)، مثل كلمات المرور، التي تُضمَّن في تمثيل الـ model على شكل مصفوفة (array) أو JSON. لفعل ذلك، يمكنك استخدام سمة PHP `Hidden` على الـ model. السمات المدرجة في السمة `Hidden` لن تُضمَّن في تمثيل الـ model بعد الـ serialization:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;

#[Hidden(['password'])]
class User extends Model
{
    // ...
}
```


> [!NOTE]
> لإخفاء العلاقات (relationship)، أضف اسم دالة العلاقة إلى السمة `Hidden` في الـ Eloquent model.

وبدلًا من ذلك، يمكنك استخدام السمة `Visible` لتعريف «قائمة سماح» بالسمات التي يجب تضمينها في تمثيل الـ model على شكل مصفوفة أو JSON. وستُخفى جميع السمات غير الموجودة في السمة `Visible` عند تحويل الـ model إلى مصفوفة أو JSON:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Visible;
use Illuminate\Database\Eloquent\Model;

#[Visible(['first_name', 'last_name'])]
class User extends Model
{
    // ...
}
```

<a name="temporarily-modifying-attribute-visibility"></a>
#### تعديل ظهور السمات مؤقتًا

إذا أردت إظهار بعض السمات (attribute) المخفية عادةً في نسخة (instance) معيّنة من الـ model، يمكنك استخدام الدالة `makeVisible` أو `mergeVisible`. وتُرجع الدالة `makeVisible` نسخة الـ model:

```php
return $user->makeVisible('attribute')->toArray();

return $user->mergeVisible(['name', 'email'])->toArray();
```

وبالمثل، إذا أردت إخفاء بعض السمات الظاهرة عادةً، يمكنك استخدام الدالة `makeHidden` أو `mergeHidden`:

```php
return $user->makeHidden('attribute')->toArray();

return $user->mergeHidden(['name', 'email'])->toArray();
```

وإذا أردت تجاوز (override) جميع السمات الظاهرة أو المخفية مؤقتًا، يمكنك استخدام الدالتين `setVisible` و`setHidden` على التوالي:

```php
return $user->setVisible(['id', 'name'])->toArray();

return $user->setHidden(['email', 'password', 'remember_token'])->toArray();
```

<a name="appending-values-to-json"></a>
## إلحاق قيم بـ JSON

أحيانًا، عند تحويل الـ models إلى مصفوفات (array) أو JSON، قد ترغب في إضافة سمات (attribute) لا يقابلها عمود في قاعدة بياناتك. لفعل ذلك، عرّف أولًا [الـ accessor](/docs/{{version}}/eloquent-mutators) للقيمة:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Determine if the user is an administrator.
     */
    protected function isAdmin(): Attribute
    {
        return new Attribute(
            get: fn () => 'yes',
        );
    }
}
```

إذا أردت أن يُلحَق الـ accessor دائمًا بتمثيل الـ model على شكل مصفوفة وJSON، يمكنك استخدام السمة `Appends` على الـ model. لاحظ أن أسماء السمات يُشار إليها عادةً بصيغتها بعد الـ serialization «snake case»، رغم أن الدالة الخاصة بالـ accessor في PHP تُعرَّف بصيغة «camel case»:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Model;

#[Appends(['is_admin'])]
class User extends Model
{
    // ...
}
```

بمجرد إضافة السمة إلى قائمة `appends`، ستُضمَّن في تمثيل الـ model على شكل مصفوفة وJSON معًا. كما أن السمات الموجودة في المصفوفة `appends` تحترم إعدادات `visible` و`hidden` المضبوطة على الـ model.

<a name="appending-at-run-time"></a>
#### الإلحاق وقت التشغيل

أثناء التشغيل، يمكنك توجيه نسخة (instance) من الـ model إلى إلحاق سمات (attribute) إضافية باستخدام الدالة `append` أو `mergeAppends`. أو يمكنك استخدام الدالة `setAppends` لتجاوز (override) مصفوفة (array) الخصائص (property) الملحقة بالكامل لنسخة معيّنة من الـ model:

```php
return $user->append('is_admin')->toArray();

return $user->mergeAppends(['is_admin', 'status'])->toArray();

return $user->setAppends(['is_admin'])->toArray();
```

وبالمثل، إذا أردت إزالة جميع الخصائص الملحقة من model، يمكنك استخدام الدالة `withoutAppends`:

```php
return $user->withoutAppends()->toArray();
```

<a name="date-serialization"></a>
## الـ serialization للتواريخ

<a name="customizing-the-default-date-format"></a>
#### تخصيص تنسيق التاريخ الافتراضي

يمكنك تخصيص تنسيق الـ serialization الافتراضي بتجاوز (override) الدالة `serializeDate`. لا تؤثر هذه الدالة في طريقة تنسيق تواريخك عند تخزينها في قاعدة البيانات:

```php
/**
 * Prepare a date for array / JSON serialization.
 */
protected function serializeDate(DateTimeInterface $date): string
{
    return $date->format('Y-m-d');
}
```

<a name="customizing-the-date-format-per-attribute"></a>
#### تخصيص تنسيق التاريخ لكل سمة

يمكنك تخصيص تنسيق الـ serialization لسمات (attribute) التاريخ في Eloquent كلٍّ على حدة بتحديد تنسيق التاريخ في [تعريفات الـ cast](/docs/{{version}}/eloquent-mutators#attribute-casting) الخاصة بالـ model:

```php
protected function casts(): array
{
    return [
        'birthday' => 'date:Y-m-d',
        'joined_at' => 'datetime:Y-m-d H:00',
    ];
}
```
