# Eloquent: التسلسل (Serialization)

- [مقدمة](#introduction)
- [تسلسل النماذج والمجموعات](#serializing-models-and-collections)
    - [التسلسل إلى مصفوفات](#serializing-to-arrays)
    - [التسلسل إلى JSON](#serializing-to-json)
- [إخفاء السمات من JSON](#hiding-attributes-from-json)
- [إلحاق قيم بـJSON](#appending-values-to-json)
- [تسلسل التواريخ](#date-serialization)

<a name="introduction"></a>
## مقدمة

عند بناء واجهات API باستخدام Laravel، ستحتاج غالبًا إلى تحويل نماذجك وعلاقاتها إلى مصفوفات أو JSON. يوفّر Eloquent توابع مريحة لإجراء هذه التحويلات، كما يتيح لك التحكم في السمات التي تُضمَّن في التمثيل المتسلسل لنماذجك.

> [!NOTE]
> للحصول على طريقة أكثر متانة للتعامل مع تسلسل نماذج Eloquent ومجموعاته إلى JSON، راجع توثيق [موارد API في Eloquent](/docs/{{version}}/eloquent-resources).

<a name="serializing-models-and-collections"></a>
## تسلسل النماذج والمجموعات

<a name="serializing-to-arrays"></a>
### التسلسل إلى مصفوفات

لتحويل نموذج و[علاقاته](/docs/{{version}}/eloquent-relationships) المحمّلة إلى مصفوفة، استخدم التابع `toArray`. هذا التابع تعاودي، لذا ستُحوَّل جميع السمات وجميع العلاقات (بما فيها علاقات العلاقات) إلى مصفوفات:

```php
use App\Models\User;

$user = User::with('roles')->first();

return $user->toArray();
```

يمكن استخدام التابع `attributesToArray` لتحويل سمات النموذج إلى مصفوفة دون علاقاته:

```php
$user = User::first();

return $user->attributesToArray();
```

يمكنك أيضًا تحويل [مجموعات (collections)](/docs/{{version}}/eloquent-collections) كاملة من النماذج إلى مصفوفات عبر استدعاء التابع `toArray` على نسخة المجموعة:

```php
$users = User::all();

return $users->toArray();
```

<a name="serializing-to-json"></a>
### التسلسل إلى JSON

لتحويل نموذج إلى JSON، استخدم التابع `toJson`. وكما هو الحال مع `toArray`، فإن التابع `toJson` تعاودي، لذا ستُحوَّل جميع السمات والعلاقات إلى JSON. ويمكنك أيضًا تحديد أي خيارات لترميز JSON [تدعمها PHP](https://secure.php.net/manual/en/function.json-encode.php):

```php
use App\Models\User;

$user = User::find(1);

return $user->toJson();

return $user->toJson(JSON_PRETTY_PRINT);
```

بدلًا من ذلك، يمكنك تحويل نموذج أو مجموعة إلى سلسلة نصية، وسيستدعي ذلك تلقائيًا التابع `toJson` على النموذج أو المجموعة:

```php
return (string) User::find(1);
```

ولأن النماذج والمجموعات تُحوَّل إلى JSON عند تحويلها إلى سلسلة نصية، يمكنك إرجاع كائنات Eloquent مباشرةً من مسارات (routes) تطبيقك أو متحكّماته (controllers). وسيسلسل Laravel تلقائيًا نماذج Eloquent ومجموعاتها إلى JSON عند إرجاعها من المسارات أو المتحكّمات:

```php
Route::get('/users', function () {
    return User::all();
});
```

<a name="relationships"></a>
#### العلاقات

عندما يُحوَّل نموذج Eloquent إلى JSON، تُضمَّن علاقاته المحمّلة تلقائيًا بوصفها سمات في كائن JSON. وأيضًا، رغم أن توابع العلاقات في Eloquent تُعرَّف بأسماء بصيغة «camel case»، فإن سمة JSON الخاصة بالعلاقة ستكون بصيغة «snake case».

<a name="hiding-attributes-from-json"></a>
## إخفاء السمات من JSON

قد ترغب أحيانًا في تقييد السمات، مثل كلمات المرور، التي تُضمَّن في تمثيل نموذجك على شكل مصفوفة أو JSON. لفعل ذلك، يمكنك استخدام سمة PHP (attribute) `Hidden` على نموذجك. السمات المدرجة في السمة `Hidden` لن تُضمَّن في التمثيل المتسلسل لنموذجك:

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
> لإخفاء العلاقات، أضف اسم تابع العلاقة إلى السمة `Hidden` في نموذج Eloquent الخاص بك.

وبدلًا من ذلك، يمكنك استخدام السمة `Visible` لتعريف «قائمة سماح» بالسمات التي يجب تضمينها في تمثيل نموذجك على شكل مصفوفة أو JSON. وستُخفى جميع السمات غير الموجودة في السمة `Visible` عند تحويل النموذج إلى مصفوفة أو JSON:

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

إذا أردت إظهار بعض السمات المخفية عادةً في نسخة نموذج معيّنة، يمكنك استخدام التابع `makeVisible` أو `mergeVisible`. ويُرجع التابع `makeVisible` نسخة النموذج:

```php
return $user->makeVisible('attribute')->toArray();

return $user->mergeVisible(['name', 'email'])->toArray();
```

وبالمثل، إذا أردت إخفاء بعض السمات الظاهرة عادةً، يمكنك استخدام التابع `makeHidden` أو `mergeHidden`:

```php
return $user->makeHidden('attribute')->toArray();

return $user->mergeHidden(['name', 'email'])->toArray();
```

وإذا أردت تجاوز جميع السمات الظاهرة أو المخفية مؤقتًا، يمكنك استخدام التابعين `setVisible` و`setHidden` على التوالي:

```php
return $user->setVisible(['id', 'name'])->toArray();

return $user->setHidden(['email', 'password', 'remember_token'])->toArray();
```

<a name="appending-values-to-json"></a>
## إلحاق قيم بـJSON

أحيانًا، عند تحويل النماذج إلى مصفوفات أو JSON، قد ترغب في إضافة سمات لا يقابلها عمود في قاعدة بياناتك. لفعل ذلك، عرّف أولًا [تابع وصول (accessor)](/docs/{{version}}/eloquent-mutators) للقيمة:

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

إذا أردت أن يُلحَق تابع الوصول دائمًا بتمثيل نموذجك على شكل مصفوفة وJSON، يمكنك استخدام السمة `Appends` على نموذجك. لاحظ أن أسماء السمات يُشار إليها عادةً بصيغتها المتسلسلة «snake case»، رغم أن تابع الوصول في PHP يُعرَّف بصيغة «camel case»:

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

بمجرد إضافة السمة إلى قائمة `appends`، ستُضمَّن في تمثيل النموذج على شكل مصفوفة وJSON معًا. كما أن السمات الموجودة في المصفوفة `appends` تحترم إعدادات `visible` و`hidden` المضبوطة على النموذج.

<a name="appending-at-run-time"></a>
#### الإلحاق وقت التشغيل

أثناء التشغيل، يمكنك توجيه نسخة نموذج إلى إلحاق سمات إضافية باستخدام التابع `append` أو `mergeAppends`. أو يمكنك استخدام التابع `setAppends` لتجاوز مصفوفة الخصائص الملحقة بالكامل لنسخة نموذج معيّنة:

```php
return $user->append('is_admin')->toArray();

return $user->mergeAppends(['is_admin', 'status'])->toArray();

return $user->setAppends(['is_admin'])->toArray();
```

وبالمثل، إذا أردت إزالة جميع الخصائص الملحقة من نموذج، يمكنك استخدام التابع `withoutAppends`:

```php
return $user->withoutAppends()->toArray();
```

<a name="date-serialization"></a>
## تسلسل التواريخ

<a name="customizing-the-default-date-format"></a>
#### تخصيص تنسيق التاريخ الافتراضي

يمكنك تخصيص تنسيق التسلسل الافتراضي بتجاوز (override) التابع `serializeDate`. لا يؤثر هذا التابع في طريقة تنسيق تواريخك عند تخزينها في قاعدة البيانات:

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

يمكنك تخصيص تنسيق التسلسل لسمات التاريخ في Eloquent كلٍّ على حدة بتحديد تنسيق التاريخ في [تعريفات تحويل النوع (cast)](/docs/{{version}}/eloquent-mutators#attribute-casting) الخاصة بالنموذج:

```php
protected function casts(): array
{
    return [
        'birthday' => 'date:Y-m-d',
        'joined_at' => 'datetime:Y-m-d H:00',
    ];
}
```
