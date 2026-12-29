# Eloquent: موارد API

- [مقدمة](#introduction)
- [إنشاء الموارد](#generating-resources)
- [نظرة عامة على المفاهيم](#concept-overview)
    - [مجموعات الموارد](#resource-collections)
- [كتابة الموارد](#writing-resources)
    - [تغليف البيانات](#data-wrapping)
    - [التقسيم إلى صفحات](#pagination)
    - [السمات الشرطية](#conditional-attributes)
    - [العلاقات الشرطية](#conditional-relationships)
    - [إضافة البيانات الوصفية](#adding-meta-data)
- [موارد JSON:API](#jsonapi-resources)
    - [إنشاء موارد JSON:API](#generating-jsonapi-resources)
    - [تعريف السمات](#defining-jsonapi-attributes)
    - [تعريف العلاقات](#defining-jsonapi-relationships)
    - [نوع المورد ومعرّفه](#jsonapi-resource-type-and-id)
    - [مجموعات الحقول الجزئية والتضمينات](#jsonapi-sparse-fieldsets-and-includes)
    - [الروابط والبيانات الوصفية](#jsonapi-links-and-meta)
- [استجابات الموارد](#resource-responses)

<a name="introduction"></a>
## مقدمة

عند بناء API، قد تحتاج إلى طبقة تحويل تقع بين نماذج Eloquent واستجابات JSON التي تُرجَع فعليًا إلى مستخدمي تطبيقك. فعلى سبيل المثال، قد ترغب في عرض سمات معيّنة لمجموعة من المستخدمين دون غيرهم، أو قد ترغب في تضمين علاقات معيّنة دائمًا في تمثيل JSON لنماذجك. تتيح لك أصناف الموارد (resource classes) في Eloquent تحويل نماذجك ومجموعات النماذج إلى JSON بطريقة واضحة وسهلة.

وبالطبع، يمكنك دائمًا تحويل نماذج Eloquent أو مجموعاتها إلى JSON باستخدام التابع `toJson`؛ لكن موارد Eloquent توفّر تحكّمًا أدق وأقوى في تسلسل (serialization) نماذجك وعلاقاتها إلى JSON.

<a name="generating-resources"></a>
## إنشاء الموارد

لإنشاء صنف مورد، يمكنك استخدام أمر Artisan `make:resource`. وافتراضيًا، توضع الموارد في المجلد `app/Http/Resources` من تطبيقك. وتوسّع الموارد الصنف `Illuminate\Http\Resources\Json\JsonResource`:

```shell
php artisan make:resource UserResource
```

<a name="generating-resource-collections"></a>
#### مجموعات الموارد

إضافة إلى إنشاء موارد تحوّل نماذج فردية، يمكنك إنشاء موارد مسؤولة عن تحويل مجموعات (collections) من النماذج. وهذا يتيح لاستجابات JSON أن تتضمن روابط ومعلومات وصفية (meta) أخرى ذات صلة بمجموعة كاملة من مورد معيّن.

لإنشاء مجموعة موارد، ينبغي أن تستخدم الراية `--collection` عند إنشاء المورد. أو يمكنك تضمين الكلمة `Collection` في اسم المورد، وهذا يخبر Laravel بأنه ينبغي أن ينشئ مورد مجموعة. وتوسّع مجموعات الموارد الصنف `Illuminate\Http\Resources\Json\ResourceCollection`:

```shell
php artisan make:resource User --collection

php artisan make:resource UserCollection
```

<a name="concept-overview"></a>
## نظرة عامة على المفاهيم

> [!NOTE]
> هذه نظرة عامة على الموارد ومجموعات الموارد. ننصحك بشدة بقراءة بقية أقسام هذا التوثيق لتكوّن فهمًا أعمق لما توفّره لك الموارد من قوة وإمكانيات للتخصيص.

قبل الخوض في جميع الخيارات المتاحة عند كتابة الموارد، لنلقِ أولًا نظرة عامة على كيفية استخدام الموارد في Laravel. يمثّل صنف المورد نموذجًا واحدًا يحتاج إلى تحويله إلى بنية JSON. فعلى سبيل المثال، إليك صنف المورد البسيط `UserResource`:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
```

يعرّف كل صنف مورد تابعًا `toArray` يُرجع مصفوفة السمات التي ينبغي تحويلها إلى JSON عندما يُرجَع المورد استجابةً من مسار أو من تابع متحكّم.

لاحظ أنه يمكننا الوصول إلى خصائص النموذج مباشرةً من المتغير `$this`. وذلك لأن صنف المورد يمرّر تلقائيًا الوصول إلى الخصائص والتوابع إلى النموذج الأساسي، لتسهيل الوصول. وبعد تعريف المورد، يمكن إرجاعه من مسار أو متحكّم. ويقبل المورد نسخة النموذج الأساسي عبر دالته البانية (constructor):

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return new UserResource(User::findOrFail($id));
});
```

للتسهيل، يمكنك استخدام التابع `toResource` الخاص بالنموذج، الذي يستخدم أعراف إطار العمل لاكتشاف المورد الأساسي للنموذج تلقائيًا:

```php
return User::findOrFail($id)->toResource();
```

عند استدعاء التابع `toResource`، سيحاول Laravel إيجاد مورد يطابق اسم النموذج، وقد يكون اسمه منتهيًا بالملحق `Resource`، وذلك ضمن مساحة الأسماء (namespace) `Http\Resources` الأقرب إلى مساحة أسماء النموذج.

إذا كان صنف المورد لا يتبع هذا العرف في التسمية أو كان في مساحة أسماء مختلفة، فيمكنك تحديد المورد الافتراضي للنموذج باستخدام سمة PHP (attribute) `UseResource`:

```php
<?php

namespace App\Models;

use App\Http\Resources\CustomUserResource;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\UseResource;

#[UseResource(CustomUserResource::class)]
class User extends Model
{
    // ...
}
```

أو يمكنك تحديد صنف المورد بتمريره إلى التابع `toResource`:

```php
return User::findOrFail($id)->toResource(CustomUserResource::class);
```

<a name="resource-collections"></a>
### مجموعات الموارد

إذا كنت تُرجع مجموعة من الموارد أو استجابة مقسّمة إلى صفحات، فينبغي أن تستخدم التابع `collection` الذي يوفّره صنف المورد عند إنشاء نسخة المورد في المسار أو المتحكّم:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/users', function () {
    return UserResource::collection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام التابع `toResourceCollection` الخاص بمجموعة Eloquent، الذي يستخدم أعراف إطار العمل لاكتشاف مجموعة الموارد الأساسية للنموذج تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء التابع `toResourceCollection`، سيحاول Laravel إيجاد مجموعة موارد تطابق اسم النموذج وتنتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء `Http\Resources` الأقرب إلى مساحة أسماء النموذج.

إذا كان صنف مجموعة الموارد لا يتبع هذا العرف في التسمية أو كان في مساحة أسماء مختلفة، فيمكنك تحديد مجموعة الموارد الافتراضية للنموذج باستخدام سمة PHP `UseResourceCollection`:

```php
<?php

namespace App\Models;

use App\Http\Resources\CustomUserCollection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\UseResourceCollection;

#[UseResourceCollection(CustomUserCollection::class)]
class User extends Model
{
    // ...
}
```

أو يمكنك تحديد صنف مجموعة الموارد بتمريره إلى التابع `toResourceCollection`:

```php
return User::all()->toResourceCollection(CustomUserCollection::class);
```

<a name="custom-resource-collections"></a>
#### مجموعات الموارد المخصصة

افتراضيًا، لا تسمح مجموعات الموارد بإضافة أي بيانات وصفية (meta data) مخصصة قد تحتاج إلى إرجاعها مع مجموعتك. وإذا أردت تخصيص استجابة مجموعة الموارد، فيمكنك إنشاء مورد مخصص يمثّل المجموعة:

```shell
php artisan make:resource UserCollection
```

بعد إنشاء صنف مجموعة الموارد، يمكنك بسهولة تعريف أي بيانات وصفية ينبغي تضمينها في الاستجابة:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class UserCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection,
            'links' => [
                'self' => 'link-value',
            ],
        ];
    }
}
```

بعد تعريف مجموعة الموارد، يمكن إرجاعها من مسار أو متحكّم:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام التابع `toResourceCollection` الخاص بمجموعة Eloquent، الذي يستخدم أعراف إطار العمل لاكتشاف مجموعة الموارد الأساسية للنموذج تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء التابع `toResourceCollection`، سيحاول Laravel إيجاد مجموعة موارد تطابق اسم النموذج وتنتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء `Http\Resources` الأقرب إلى مساحة أسماء النموذج.

<a name="preserving-collection-keys"></a>
#### الحفاظ على مفاتيح المجموعة

عند إرجاع مجموعة موارد من مسار، يعيد Laravel ضبط مفاتيح المجموعة بحيث تكون مرتبة ترتيبًا عدديًا. ومع ذلك، يمكنك استخدام سمة PHP `PreserveKeys` على صنف المورد لتحديد ما إذا كان ينبغي الحفاظ على المفاتيح الأصلية للمجموعة:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Attributes\PreserveKeys;
use Illuminate\Http\Resources\Json\JsonResource;

#[PreserveKeys]
class UserResource extends JsonResource
{
    // ...
}
```

عندما تُضبط الخاصية `preserveKeys` على `true`، تُحفظ مفاتيح المجموعة عند إرجاعها من مسار أو متحكّم:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/users', function () {
    return UserResource::collection(User::all()->keyBy->id);
});
```

<a name="customizing-the-underlying-resource-class"></a>
#### تخصيص صنف المورد الأساسي

عادةً، تُملأ الخاصية `$this->collection` في مجموعة الموارد تلقائيًا بنتيجة تحويل كل عنصر في المجموعة إلى صنف المورد المفرد الخاص به. ويُفترض أن صنف المورد المفرد هو اسم صنف المجموعة دون الجزء الأخير `Collection` من اسم الصنف. وبحسب تفضيلك الشخصي، قد ينتهي صنف المورد المفرد بالملحق `Resource` أو لا.

فعلى سبيل المثال، سيحاول `UserCollection` تحويل نسخ المستخدمين المعطاة إلى المورد `UserResource`. ولتخصيص هذا السلوك، يمكنك استخدام سمة PHP `Collects` على مجموعة الموارد:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Attributes\Collects;
use Illuminate\Http\Resources\Json\ResourceCollection;

#[Collects(Member::class)]
class UserCollection extends ResourceCollection
{
    // ...
}
```

<a name="writing-resources"></a>
## كتابة الموارد

> [!NOTE]
> إذا لم تقرأ [النظرة العامة على المفاهيم](#concept-overview)، فننصحك بشدة بقراءتها قبل متابعة هذا التوثيق.

لا تحتاج الموارد إلا إلى تحويل نموذج معيّن إلى مصفوفة. لذلك يحتوي كل مورد على تابع `toArray` يترجم سمات نموذجك إلى مصفوفة مناسبة لـAPI، يمكن إرجاعها من مسارات تطبيقك أو متحكّماته:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
```

بعد تعريف المورد، يمكن إرجاعه مباشرةً من مسار أو متحكّم:

```php
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return User::findOrFail($id)->toResource();
});
```

<a name="relationships"></a>
#### العلاقات

إذا أردت تضمين موارد مرتبطة في استجابتك، فيمكنك إضافتها إلى المصفوفة التي يُرجعها التابع `toArray` في المورد. في هذا المثال، سنستخدم التابع `collection` في المورد `PostResource` لإضافة مقالات المدونة الخاصة بالمستخدم إلى استجابة المورد:

```php
use App\Http\Resources\PostResource;
use Illuminate\Http\Request;

/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'posts' => PostResource::collection($this->posts),
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

> [!NOTE]
> إذا أردت تضمين العلاقات فقط عندما تكون قد حُمّلت بالفعل، فراجع التوثيق الخاص بـ[العلاقات الشرطية](#conditional-relationships).

<a name="writing-resource-collections"></a>
#### مجموعات الموارد

بينما تحوّل الموارد نموذجًا واحدًا إلى مصفوفة، تحوّل مجموعات الموارد مجموعة من النماذج إلى مصفوفة. ومع ذلك، ليس من الضروري تمامًا تعريف صنف مجموعة موارد لكل نموذج من نماذجك، لأن جميع مجموعات نماذج Eloquent توفّر التابع `toResourceCollection` لإنشاء مجموعة موارد «مؤقتة» (ad-hoc) آنيًا عند الحاجة:

```php
use App\Models\User;

Route::get('/users', function () {
    return User::all()->toResourceCollection();
});
```

لكن إذا احتجت إلى تخصيص البيانات الوصفية المُرجَعة مع المجموعة، فمن الضروري تعريف مجموعة الموارد الخاصة بك:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class UserCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection,
            'links' => [
                'self' => 'link-value',
            ],
        ];
    }
}
```

كما هو الحال مع الموارد المفردة، يمكن إرجاع مجموعات الموارد مباشرةً من المسارات أو المتحكّمات:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام التابع `toResourceCollection` الخاص بمجموعة Eloquent، الذي يستخدم أعراف إطار العمل لاكتشاف مجموعة الموارد الأساسية للنموذج تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء التابع `toResourceCollection`، سيحاول Laravel إيجاد مجموعة موارد تطابق اسم النموذج وتنتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء `Http\Resources` الأقرب إلى مساحة أسماء النموذج.

<a name="data-wrapping"></a>
### تغليف البيانات

افتراضيًا، يُغلَّف المورد الخارجي (outermost) في المفتاح `data` عند تحويل استجابة المورد إلى JSON. فعلى سبيل المثال، تبدو استجابة مجموعة موارد نموذجية كما يلي:

```json
{
    "data": [
        {
            "id": 1,
            "name": "Eladio Schroeder Sr.",
            "email": "therese28@example.com"
        },
        {
            "id": 2,
            "name": "Liliana Mayert",
            "email": "evandervort@example.com"
        }
    ]
}
```

إذا أردت تعطيل تغليف المورد الخارجي، فينبغي أن تستدعي التابع `withoutWrapping` على الصنف الأساسي `Illuminate\Http\Resources\Json\JsonResource`. وعادةً ينبغي استدعاء هذا التابع من `AppServiceProvider` أو من [مزوّد خدمة (service provider)](/docs/{{version}}/providers) آخر يُحمَّل مع كل طلب إلى تطبيقك:

```php
<?php

namespace App\Providers;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ...
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        JsonResource::withoutWrapping();
    }
}
```

> [!WARNING]
> يؤثر التابع `withoutWrapping` في الاستجابة الخارجية فقط، ولن يزيل المفاتيح `data` التي تضيفها يدويًا إلى مجموعات الموارد الخاصة بك.

<a name="wrapping-nested-resources"></a>
#### تغليف الموارد المتداخلة

لديك حرية كاملة في تحديد كيفية تغليف علاقات مواردك. وإذا أردت تغليف جميع مجموعات الموارد في المفتاح `data` بغض النظر عن مستوى تداخلها، فينبغي أن تعرّف صنف مجموعة موارد لكل مورد وأن تُرجع المجموعة داخل المفتاح `data`.

وقد تتساءل عما إذا كان ذلك سيجعل المورد الخارجي مغلّفًا بمفتاحَي `data`. لا تقلق، فلن يسمح Laravel أبدًا بتغليف مواردك مرتين عن طريق الخطأ، لذلك لا داعي للقلق بشأن مستوى تداخل مجموعة الموارد التي تحوّلها:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

class CommentsCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return ['data' => $this->collection];
    }
}
```

<a name="data-wrapping-and-pagination"></a>
#### تغليف البيانات والتقسيم إلى صفحات

عند إرجاع مجموعات مقسّمة إلى صفحات عبر استجابة مورد، يغلّف Laravel بيانات المورد في المفتاح `data` حتى لو استُدعي التابع `withoutWrapping`. وذلك لأن الاستجابات المقسّمة إلى صفحات تحتوي دائمًا على المفتاحين `meta` و`links` بمعلومات عن حالة أداة التقسيم (paginator):

```json
{
    "data": [
        {
            "id": 1,
            "name": "Eladio Schroeder Sr.",
            "email": "therese28@example.com"
        },
        {
            "id": 2,
            "name": "Liliana Mayert",
            "email": "evandervort@example.com"
        }
    ],
    "links":{
        "first": "http://example.com/users?page=1",
        "last": "http://example.com/users?page=1",
        "prev": null,
        "next": null
    },
    "meta":{
        "current_page": 1,
        "from": 1,
        "last_page": 1,
        "path": "http://example.com/users",
        "per_page": 15,
        "to": 10,
        "total": 10
    }
}
```

<a name="pagination"></a>
### التقسيم إلى صفحات

يمكنك تمرير نسخة من أداة التقسيم (paginator) في Laravel إلى التابع `collection` في المورد أو إلى مجموعة موارد مخصصة:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::paginate());
});
```

أو، للتسهيل، يمكنك استخدام التابع `toResourceCollection` الخاص بأداة التقسيم، الذي يستخدم أعراف إطار العمل لاكتشاف مجموعة الموارد الأساسية للنموذج المقسَّم إلى صفحات تلقائيًا:

```php
return User::paginate()->toResourceCollection();
```

تحتوي الاستجابات المقسّمة إلى صفحات دائمًا على المفتاحين `meta` و`links` بمعلومات عن حالة أداة التقسيم:

```json
{
    "data": [
        {
            "id": 1,
            "name": "Eladio Schroeder Sr.",
            "email": "therese28@example.com"
        },
        {
            "id": 2,
            "name": "Liliana Mayert",
            "email": "evandervort@example.com"
        }
    ],
    "links":{
        "first": "http://example.com/users?page=1",
        "last": "http://example.com/users?page=1",
        "prev": null,
        "next": null
    },
    "meta":{
        "current_page": 1,
        "from": 1,
        "last_page": 1,
        "path": "http://example.com/users",
        "per_page": 15,
        "to": 10,
        "total": 10
    }
}
```

<a name="customizing-the-pagination-information"></a>
#### تخصيص معلومات التقسيم إلى صفحات

إذا أردت تخصيص المعلومات المتضمَّنة في المفتاح `links` أو `meta` في استجابة التقسيم إلى صفحات، فيمكنك تعريف التابع `paginationInformation` في المورد. يتلقى هذا التابع البيانات `$paginated` ومصفوفة المعلومات الافتراضية `$default`، وهي مصفوفة تحتوي على المفتاحين `links` و`meta`:

```php
/**
 * Customize the pagination information for the resource.
 *
 * @param  \Illuminate\Http\Request  $request
 * @param  array  $paginated
 * @param  array  $default
 * @return array
 */
public function paginationInformation($request, $paginated, $default)
{
    $default['links']['custom'] = 'https://example.com';

    return $default;
}
```

<a name="conditional-attributes"></a>
### السمات الشرطية

قد ترغب أحيانًا في تضمين سمة في استجابة المورد فقط عند تحقق شرط معيّن. فعلى سبيل المثال، قد ترغب في تضمين قيمة فقط إذا كان المستخدم الحالي «مديرًا». يوفّر Laravel مجموعة متنوعة من التوابع المساعدة لمساعدتك في هذه الحالة. يمكن استخدام التابع `when` لإضافة سمة إلى استجابة المورد بشكل شرطي:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'secret' => $this->when($request->user()->isAdmin(), 'secret-value'),
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

في هذا المثال، لن يُرجَع المفتاح `secret` في استجابة المورد النهائية إلا إذا أرجع التابع `isAdmin` للمستخدم المصادَق عليه القيمة `true`. وإذا أرجع التابع `false`، فسيُزال المفتاح `secret` من استجابة المورد قبل إرسالها إلى العميل. ويتيح لك التابع `when` تعريف مواردك بطريقة واضحة دون اللجوء إلى عبارات شرطية عند بناء المصفوفة.

يقبل التابع `when` أيضًا دالة مغلقة (closure) وسيطًا ثانيًا، ما يتيح لك حساب القيمة الناتجة فقط إذا كان الشرط المعطى `true`:

```php
'secret' => $this->when($request->user()->isAdmin(), function () {
    return 'secret-value';
}),
```

يمكن استخدام التابع `whenHas` لتضمين سمة إذا كانت موجودة فعلًا في النموذج الأساسي:

```php
'name' => $this->whenHas('name'),
```

إضافة إلى ذلك، يمكن استخدام التابع `whenNotNull` لتضمين سمة في استجابة المورد إذا لم تكن قيمتها `null`:

```php
'name' => $this->whenNotNull($this->name),
```

<a name="merging-conditional-attributes"></a>
#### دمج السمات الشرطية

قد تكون لديك أحيانًا عدة سمات لا ينبغي تضمينها في استجابة المورد إلا بناءً على الشرط نفسه. في هذه الحالة، يمكنك استخدام التابع `mergeWhen` لتضمين السمات في الاستجابة فقط عندما يكون الشرط المعطى `true`:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        $this->mergeWhen($request->user()->isAdmin(), [
            'first-secret' => 'value',
            'second-secret' => 'value',
        ]),
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

ومرة أخرى، إذا كان الشرط المعطى `false`، فستُزال هذه السمات من استجابة المورد قبل إرسالها إلى العميل.

> [!WARNING]
> لا ينبغي استخدام التابع `mergeWhen` داخل مصفوفات تخلط بين المفاتيح النصية والعددية. كما لا ينبغي استخدامه داخل مصفوفات ذات مفاتيح عددية غير مرتبة ترتيبًا تسلسليًا.

<a name="conditional-relationships"></a>
### العلاقات الشرطية

إضافة إلى تحميل السمات بشكل شرطي، يمكنك تضمين العلاقات في استجابات مواردك بشكل شرطي بناءً على ما إذا كانت العلاقة قد حُمّلت بالفعل في النموذج. وهذا يتيح للمتحكّم أن يحدّد العلاقات التي ينبغي تحميلها في النموذج، ويمكن لمواردك تضمينها بسهولة فقط عندما تكون قد حُمّلت فعلًا. وفي النهاية، يسهّل ذلك تجنّب مشكلات الاستعلامات «N+1» داخل مواردك.

يمكن استخدام التابع `whenLoaded` لتحميل علاقة بشكل شرطي. ولتجنّب تحميل العلاقات دون داعٍ، يقبل هذا التابع اسم العلاقة بدلًا من العلاقة نفسها:

```php
use App\Http\Resources\PostResource;

/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'posts' => PostResource::collection($this->whenLoaded('posts')),
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

في هذا المثال، إذا لم تكن العلاقة قد حُمّلت، فسيُزال المفتاح `posts` من استجابة المورد قبل إرسالها إلى العميل.

<a name="conditional-relationship-counts"></a>
#### أعداد العلاقات الشرطية

إضافة إلى تضمين العلاقات بشكل شرطي، يمكنك تضمين «أعداد» العلاقات في استجابات مواردك بشكل شرطي بناءً على ما إذا كان عدد العلاقة قد حُمّل في النموذج:

```php
new UserResource($user->loadCount('posts'));
```

يمكن استخدام التابع `whenCounted` لتضمين عدد العلاقة في استجابة المورد بشكل شرطي. ويتجنّب هذا التابع تضمين السمة دون داعٍ إذا لم يكن عدد العلاقة موجودًا:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'email' => $this->email,
        'posts_count' => $this->whenCounted('posts'),
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

في هذا المثال، إذا لم يكن عدد العلاقة `posts` قد حُمّل، فسيُزال المفتاح `posts_count` من استجابة المورد قبل إرسالها إلى العميل.

ويمكن أيضًا تحميل أنواع أخرى من الدوال التجميعية، مثل `avg` و`sum` و`min` و`max`، بشكل شرطي باستخدام التابع `whenAggregated`:

```php
'words_avg' => $this->whenAggregated('posts', 'words', 'avg'),
'words_sum' => $this->whenAggregated('posts', 'words', 'sum'),
'words_min' => $this->whenAggregated('posts', 'words', 'min'),
'words_max' => $this->whenAggregated('posts', 'words', 'max'),
```

<a name="conditional-pivot-information"></a>
#### معلومات الجدول الوسيط الشرطية

إضافة إلى تضمين معلومات العلاقات في استجابات مواردك بشكل شرطي، يمكنك تضمين بيانات من الجداول الوسيطة (intermediate tables) في علاقات «متعدد إلى متعدد» بشكل شرطي باستخدام التابع `whenPivotLoaded`. يقبل التابع `whenPivotLoaded` اسم الجدول الوسيط (pivot) وسيطًا أول. أما الوسيط الثاني فينبغي أن يكون دالة مغلقة تُرجع القيمة التي ستُرجَع إذا كانت معلومات الجدول الوسيط متاحة في النموذج:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'expires_at' => $this->whenPivotLoaded('role_user', function () {
            return $this->pivot->expires_at;
        }),
    ];
}
```

إذا كانت علاقتك تستخدم [نموذج جدول وسيط مخصصًا](/docs/{{version}}/eloquent-relationships#defining-custom-intermediate-table-models)، فيمكنك تمرير نسخة من نموذج الجدول الوسيط وسيطًا أول إلى التابع `whenPivotLoaded`:

```php
'expires_at' => $this->whenPivotLoaded(new Membership, function () {
    return $this->pivot->expires_at;
}),
```

إذا كان جدولك الوسيط يستخدم تابع وصول (accessor) غير `pivot`، فيمكنك استخدام التابع `whenPivotLoadedAs`:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'name' => $this->name,
        'expires_at' => $this->whenPivotLoadedAs('subscription', 'role_user', function () {
            return $this->subscription->expires_at;
        }),
    ];
}
```

<a name="adding-meta-data"></a>
### إضافة البيانات الوصفية

تتطلب بعض معايير JSON API إضافة بيانات وصفية (meta data) إلى استجابات مواردك ومجموعات مواردك. وغالبًا ما يشمل ذلك أمورًا مثل `links` إلى المورد أو إلى موارد مرتبطة، أو بيانات وصفية عن المورد نفسه. وإذا احتجت إلى إرجاع بيانات وصفية إضافية عن مورد، فضمّنها في التابع `toArray`. فعلى سبيل المثال، قد تضمّن معلومات `links` عند تحويل مجموعة موارد:

```php
/**
 * Transform the resource into an array.
 *
 * @return array<string, mixed>
 */
public function toArray(Request $request): array
{
    return [
        'data' => $this->collection,
        'links' => [
            'self' => 'link-value',
        ],
    ];
}
```

عند إرجاع بيانات وصفية إضافية من مواردك، لا داعي للقلق من أن تتجاوز عن طريق الخطأ المفتاحين `links` و`meta` اللذين يضيفهما Laravel تلقائيًا عند إرجاع الاستجابات المقسّمة إلى صفحات. وستُدمج أي `links` إضافية تعرّفها مع الروابط التي توفّرها أداة التقسيم.

<a name="top-level-meta-data"></a>
#### البيانات الوصفية للمستوى الأعلى

قد ترغب أحيانًا في تضمين بيانات وصفية معيّنة مع استجابة المورد فقط إذا كان المورد هو المورد الخارجي الذي يُرجَع. وعادةً يشمل ذلك معلومات وصفية عن الاستجابة ككل. ولتعريف هذه البيانات الوصفية، أضف التابع `with` إلى صنف المورد. ينبغي أن يُرجع هذا التابع مصفوفة من البيانات الوصفية لتُضمَّن مع استجابة المورد فقط عندما يكون المورد هو المورد الخارجي الذي يجري تحويله:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

class UserCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }

    /**
     * Get additional data that should be returned with the resource array.
     *
     * @return array<string, mixed>
     */
    public function with(Request $request): array
    {
        return [
            'meta' => [
                'key' => 'value',
            ],
        ];
    }
}
```

<a name="adding-meta-data-when-constructing-resources"></a>
#### إضافة البيانات الوصفية عند إنشاء الموارد

يمكنك أيضًا إضافة بيانات للمستوى الأعلى عند إنشاء نسخ الموارد في المسار أو المتحكّم. يقبل التابع `additional`، المتاح في جميع الموارد، مصفوفة من البيانات التي ينبغي إضافتها إلى استجابة المورد:

```php
return User::all()
    ->load('roles')
    ->toResourceCollection()
    ->additional(['meta' => [
        'key' => 'value',
    ]]);
```

<a name="jsonapi-resources"></a>
## موارد JSON:API

يأتي Laravel مع `JsonApiResource`، وهو صنف مورد ينتج استجابات متوافقة مع [مواصفة JSON:API](https://jsonapi.org/). يوسّع هذا الصنف الصنف القياسي `JsonResource`، ويتولى تلقائيًا بنية كائن المورد والعلاقات ومجموعات الحقول الجزئية (sparse fieldsets) والتضمينات (includes) والتقييم الكسول للسمات، ويضبط الترويسة `Content-Type` على `application/vnd.api+json`.

> [!NOTE]
> تتولى موارد JSON:API في Laravel تسلسل (serialization) استجاباتك. وإذا احتجت أيضًا إلى تحليل معاملات استعلام JSON:API الواردة، مثل عوامل التصفية والفرز، فإن [Laravel Query Builder من Spatie](https://spatie.be/docs/laravel-query-builder) حزمة مرافقة رائعة.

<a name="generating-jsonapi-resources"></a>
### إنشاء موارد JSON:API

لإنشاء مورد JSON:API، استخدم أمر Artisan `make:resource` مع الراية `--json-api`:

```shell
php artisan make:resource PostResource --json-api
```

سيوسّع الصنف المُنشأ الصنف `Illuminate\Http\Resources\JsonApi\JsonApiResource`، ويتضمن الخاصيتين `$attributes` و`$relationships` لتعرّفهما:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\JsonApi\JsonApiResource;

class PostResource extends JsonApiResource
{
    /**
     * The resource's attributes.
     */
    public $attributes = [
        // ...
    ];

    /**
     * The resource's relationships.
     */
    public $relationships = [
        // ...
    ];
}
```

يمكن إرجاع موارد JSON:API من المسارات والمتحكّمات تمامًا مثل الموارد القياسية:

```php
use App\Http\Resources\PostResource;
use App\Models\Post;

Route::get('/api/posts/{post}', function (Post $post) {
    return new PostResource($post);
});
```

أو، للتسهيل، يمكنك استخدام التابع `toResource` الخاص بالنموذج:

```php
Route::get('/api/posts/{post}', function (Post $post) {
    return $post->toResource();
});
```

سينتج ذلك استجابة متوافقة مع JSON:API:

```json
{
    "data": {
        "id": "1",
        "type": "posts",
        "attributes": {
            "title": "Hello World",
            "body": "This is my first post."
        }
    }
}
```

لإرجاع مجموعة من موارد JSON:API، استخدم التابع `collection` أو التابع المساعد `toResourceCollection`:

```php
return PostResource::collection(Post::all());

return Post::all()->toResourceCollection();
```

<a name="defining-jsonapi-attributes"></a>
### تعريف السمات

هناك طريقتان لتحديد السمات المتضمَّنة في مورد JSON:API.

أبسط طريقة هي تعريف الخاصية `$attributes` في المورد. ويمكنك سرد أسماء السمات قيمًا في المصفوفة، وستُقرأ مباشرةً من النموذج الأساسي:

```php
public $attributes = [
    'title',
    'body',
    'created_at',
];
```

إذا كان حساب سمة ما مكلفًا، فيمكنك إرجاعها من `toAttributes` على شكل دالة مغلقة (closure) بحيث لا تُقيَّم إلا عندما تكون السمة مطلوبة فعلًا في الاستجابة.

أو، للتحكّم الكامل في سمات المورد، يمكنك تجاوز (override) التابع `toAttributes` في المورد:

```php
/**
 * Get the resource's attributes.
 *
 * @return array<string, mixed>
 */
public function toAttributes(Request $request): array
{
    return [
        'title' => $this->title,
        'body' => $this->body,
        'is_published' => fn () => $this->published_at !== null,
        'created_at' => $this->created_at,
        'updated_at' => $this->updated_at,
    ];
}
```

<a name="defining-jsonapi-relationships"></a>
### تعريف العلاقات

تدعم موارد JSON:API تعريف العلاقات وفق مواصفة JSON:API. ولا تُسلسَل العلاقات إلا عندما يطلبها العميل عبر معامل الاستعلام `include`.

#### الخاصية `$relationships`

يمكنك تعريف العلاقات القابلة للتضمين في موردك عبر الخاصية `$relationships` في المورد:

```php
public $relationships = [
    'author',
    'comments',
];
```

عند سرد اسم علاقة بوصفه قيمة، يستخرج Laravel علاقة Eloquent المقابلة ويكتشف تلقائيًا صنف المورد المناسب. وإذا احتجت إلى تحديد صنف المورد صراحةً، فيمكنك تعريف العلاقة على شكل زوج مفتاح / صنف:

```php
use App\Http\Resources\UserResource;

public $relationships = [
    'author' => UserResource::class,
    'comments',
];
```

أو يمكنك تجاوز التابع `toRelationships` في المورد:

```php
/**
 * Get the resource's relationships.
 */
public function toRelationships(Request $request): array
{
    return [
        'author' => UserResource::class,
        'comments' => fn () => CommentResource::collection(
            $request->user()->is($this->resource)
                ? $this->comments
                : $this->comments->where('is_public', true),
        ),
    ];
}
```

يمنحك استخدام الدوال المغلقة تحكّمًا أكبر في حمولة (payload) العلاقة، مع الاستمرار في عدم استخراج العلاقة إلا عندما يطلبها العميل.

#### تضمين العلاقات

يمكن للعملاء طلب الموارد المرتبطة باستخدام معامل الاستعلام `include`:

```
GET /api/posts/1?include=author,comments
```

ينتج ذلك استجابة تحتوي على كائنات معرّفات الموارد في المفتاح `relationships`، وكائنات الموارد الكاملة في المصفوفة `included` على المستوى الأعلى:

```json
{
    "data": {
        "id": "1",
        "type": "posts",
        "attributes": {
            "title": "Hello World"
        },
        "relationships": {
            "author": {
                "data": {
                    "id": "1",
                    "type": "users"
                }
            },
            "comments": {
                "data": [
                    {
                        "id": "1",
                        "type": "comments"
                    }
                ]
            }
        }
    },
    "included": [
        {
            "id": "1",
            "type": "users",
            "attributes": {
                "name": "Taylor Otwell"
            }
        },
        {
            "id": "1",
            "type": "comments",
            "attributes": {
                "body": "Great post!"
            }
        }
    ]
}
```

يمكن تضمين العلاقات المتداخلة باستخدام صيغة النقاط (dot notation):

```
GET /api/posts/1?include=comments.author
```

<a name="jsonapi-relationship-depth"></a>
#### عمق العلاقات

افتراضيًا، يُقيَّد تضمين العلاقات المتداخلة بحد أقصى للعمق. ويمكنك تخصيص هذا الحد باستخدام التابع `maxRelationshipDepth`، عادةً في أحد مزوّدي الخدمات (service providers) في تطبيقك:

```php
use Illuminate\Http\Resources\JsonApi\JsonApiResource;

JsonApiResource::maxRelationshipDepth(3);
```

<a name="jsonapi-resource-type-and-id"></a>
### نوع المورد ومعرّفه

افتراضيًا، يُشتق `type` الخاص بالمورد من اسم صنف المورد. فعلى سبيل المثال، ينتج `PostResource` النوع `posts` وينتج `BlogPostResource` النوع `blog_posts`. ويُستخرج `id` المورد من المفتاح الأساسي للنموذج.

وإذا احتجت إلى تخصيص هذه القيم، فيمكنك تجاوز التابعين `toType` و`toId` في المورد:

```php
/**
 * Get the resource's type.
 */
public function toType(Request $request): string
{
    return 'articles';
}

/**
 * Get the resource's ID.
 */
public function toId(Request $request): string
{
    return (string) $this->uuid;
}
```

وهذا مفيد بوجه خاص عندما ينبغي أن يختلف نوع المورد عن اسم صنفه، كأن يغلّف `AuthorResource` النموذج `User` وينبغي أن يُخرج النوع `authors`.

<a name="jsonapi-sparse-fieldsets-and-includes"></a>
### مجموعات الحقول الجزئية والتضمينات

تدعم موارد JSON:API [مجموعات الحقول الجزئية (sparse fieldsets)](https://jsonapi.org/format/#fetching-sparse-fieldsets)، ما يتيح للعملاء طلب سمات محددة فقط لكل نوع مورد باستخدام معامل الاستعلام `fields`:

```
GET /api/posts?fields[posts]=title,created_at&fields[users]=name
```

سيتضمن ذلك السمتين `title` و`created_at` فقط لموارد `posts`، والسمة `name` لموارد `users`.

<a name="jsonapi-ignoring-query-string"></a>
#### تجاهل سلسلة الاستعلام

إذا أردت تعطيل تصفية مجموعات الحقول الجزئية لاستجابة مورد معيّنة، فيمكنك استدعاء التابع `ignoreFieldsAndIncludesInQueryString`:

```php
return $post->toResource()
    ->ignoreFieldsAndIncludesInQueryString();
```

<a name="jsonapi-including-previously-loaded-relationships"></a>
#### تضمين العلاقات المحمّلة مسبقًا

افتراضيًا، لا تُضمَّن العلاقات في الاستجابة إلا عند طلبها عبر معامل الاستعلام `include`. وإذا أردت تضمين جميع العلاقات المحمّلة مسبقًا بالتحميل المبكر (eager loading) بغض النظر عن سلسلة الاستعلام، فيمكنك استدعاء التابع `includePreviouslyLoadedRelationships`:

```php
return $post->load('author', 'comments')
    ->toResource()
    ->includePreviouslyLoadedRelationships();
```

<a name="jsonapi-links-and-meta"></a>
### الروابط والبيانات الوصفية

يمكنك إضافة روابط ومعلومات وصفية إلى كائنات موارد JSON:API بتجاوز التابعين `toLinks` و`toMeta` في المورد:

```php
/**
 * Get the resource's links.
 */
public function toLinks(Request $request): array
{
    return [
        'self' => route('api.posts.show', $this->resource),
    ];
}

/**
 * Get the resource's meta information.
 */
public function toMeta(Request $request): array
{
    return [
        'readable_created_at' => $this->created_at->diffForHumans(),
    ];
}
```

سيضيف ذلك المفتاحين `links` و`meta` إلى كائن المورد في الاستجابة:

```json
{
    "data": {
        "id": "1",
        "type": "posts",
        "attributes": {
            "title": "Hello World"
        },
        "links": {
            "self": "https://example.com/api/posts/1"
        },
        "meta": {
            "readable_created_at": "2 hours ago"
        }
    }
}
```

<a name="resource-responses"></a>
## استجابات الموارد

كما قرأت سابقًا، يمكن إرجاع الموارد مباشرةً من المسارات والمتحكّمات:

```php
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return User::findOrFail($id)->toResource();
});
```

لكن قد تحتاج أحيانًا إلى تخصيص استجابة HTTP الصادرة قبل إرسالها إلى العميل. وهناك طريقتان لتحقيق ذلك. أولًا، يمكنك إلحاق استدعاء التابع `response` بالمورد. يُرجع هذا التابع نسخة من `Illuminate\Http\JsonResponse`، ما يمنحك تحكّمًا كاملًا في ترويسات الاستجابة:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/user', function () {
    return User::find(1)
        ->toResource()
        ->response()
        ->header('X-Value', 'True');
});
```

أو يمكنك تعريف تابع `withResponse` داخل المورد نفسه. يُستدعى هذا التابع عندما يُرجَع المورد بوصفه المورد الخارجي في الاستجابة:

```php
<?php

namespace App\Http\Resources;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
        ];
    }

    /**
     * Customize the outgoing response for the resource.
     */
    public function withResponse(Request $request, JsonResponse $response): void
    {
        $response->header('X-Value', 'True');
    }
}
```
