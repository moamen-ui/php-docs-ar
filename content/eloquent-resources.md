# Eloquent: الـ API resources

- [مقدمة](#introduction)
- [إنشاء الـ resources](#generating-resources)
- [نظرة عامة على المفاهيم](#concept-overview)
    - [الـ resource collections](#resource-collections)
- [كتابة الـ resources](#writing-resources)
    - [تغليف البيانات](#data-wrapping)
    - [الـ pagination](#pagination)
    - [السمات الشرطية](#conditional-attributes)
    - [العلاقات الشرطية](#conditional-relationships)
    - [إضافة الـ metadata](#adding-meta-data)
- [الـ JSON:API resources](#jsonapi-resources)
    - [إنشاء الـ JSON:API resources](#generating-jsonapi-resources)
    - [تعريف السمات](#defining-jsonapi-attributes)
    - [تعريف العلاقات](#defining-jsonapi-relationships)
    - [نوع الـ resource ومعرّفه](#jsonapi-resource-type-and-id)
    - [مجموعات الحقول الجزئية والتضمينات](#jsonapi-sparse-fieldsets-and-includes)
    - [الروابط والـ metadata](#jsonapi-links-and-meta)
- [استجابات الـ resources](#resource-responses)

<a name="introduction"></a>
## مقدمة

عند بناء API، قد تحتاج إلى طبقة تحويل تقع بين الـ Eloquent models واستجابات (response) JSON التي تُرجَع فعليًا إلى مستخدمي تطبيقك. فعلى سبيل المثال، قد ترغب في عرض سمات (attribute) معيّنة لمجموعة من المستخدمين دون غيرهم، أو قد ترغب في تضمين علاقات (relationship) معيّنة دائمًا في تمثيل JSON للـ models. تتيح لك أصناف (class) الـ resource في Eloquent تحويل الـ models والـ collections من الـ models إلى JSON بطريقة واضحة وسهلة.

وبالطبع، يمكنك دائمًا تحويل الـ Eloquent models أو الـ collections إلى JSON باستخدام الدالة `toJson`؛ لكن الـ resources في Eloquent توفّر تحكّمًا أدق وأقوى في الـ serialization إلى JSON للـ models وعلاقاتها.

<a name="generating-resources"></a>
## إنشاء الـ resources

لإنشاء صنف (class) الـ resource، يمكنك استخدام أمر Artisan `make:resource`. وافتراضيًا، توضع الـ resources في المجلد `app/Http/Resources` من تطبيقك. وتوسّع الـ resources الصنف `Illuminate\Http\Resources\Json\JsonResource`:

```shell
php artisan make:resource UserResource
```

<a name="generating-resource-collections"></a>
#### الـ resource collections

إضافة إلى إنشاء الـ resources التي تحوّل models فردية، يمكنك إنشاء resources مسؤولة عن تحويل collections من الـ models. وهذا يتيح لاستجابات (response) JSON أن تتضمن روابط وmetadata أخرى ذات صلة بالـ collection بأكمله من resource معيّن.

لإنشاء resource collection، ينبغي أن تستخدم خيار سطر الأوامر (flag) `--collection` عند إنشاء الـ resource. أو يمكنك تضمين الكلمة `Collection` في اسم الـ resource، وهذا يخبر Laravel بأنه ينبغي أن ينشئ resource collection. وتوسّع الـ resource collections الصنف `Illuminate\Http\Resources\Json\ResourceCollection`:

```shell
php artisan make:resource User --collection

php artisan make:resource UserCollection
```

<a name="concept-overview"></a>
## نظرة عامة على المفاهيم

> [!NOTE]
> هذه نظرة عامة على الـ resources والـ resource collections. ننصحك بشدة بقراءة بقية أقسام هذا التوثيق لتكوّن فهمًا أعمق لما توفّره لك الـ resources من قوة وإمكانيات للتخصيص.

قبل الخوض في جميع الخيارات المتاحة عند كتابة الـ resources، لنلقِ أولًا نظرة عامة على كيفية استخدام الـ resources في Laravel. يمثّل صنف (class) الـ resource model واحدًا يحتاج إلى تحويله إلى بنية JSON. فعلى سبيل المثال، إليك صنف الـ resource البسيط `UserResource`:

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

يعرّف كل صنف resource الدالة `toArray` التي تُرجع مصفوفة (array) السمات (attribute) التي ينبغي تحويلها إلى JSON عندما يُرجَع الـ resource استجابةً (response) من route أو من دالة الصنف (method) في الـ controller.

لاحظ أنه يمكننا الوصول إلى خصائص (property) الـ model مباشرةً من المتغير `$this`. وذلك لأن صنف الـ resource يمرّر تلقائيًا الوصول إلى الخصائص ودوال الصنف إلى الـ model الأساسي، لتسهيل الوصول. وبعد تعريف الـ resource، يمكن إرجاعه من route أو controller. ويقبل الـ resource نسخة (instance) الـ model الأساسي عبر الـ constructor الخاص به:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return new UserResource(User::findOrFail($id));
});
```

للتسهيل، يمكنك استخدام الدالة `toResource` الخاصة بالـ model، التي تستخدم أعراف إطار العمل (framework) لاكتشاف الـ resource الأساسي للـ model تلقائيًا:

```php
return User::findOrFail($id)->toResource();
```

عند استدعاء الدالة `toResource`، سيحاول Laravel إيجاد resource يطابق اسم الـ model، وقد يكون اسمه منتهيًا بالملحق `Resource`، وذلك ضمن مساحة الأسماء (namespace) `Http\Resources` الأقرب إلى مساحة أسماء الـ model.

إذا كان صنف الـ resource لا يتبع هذا العرف في التسمية أو كان في مساحة أسماء مختلفة، فيمكنك تحديد الـ resource الافتراضي للـ model باستخدام سمة PHP `UseResource`:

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

أو يمكنك تحديد صنف الـ resource بتمريره إلى الدالة `toResource`:

```php
return User::findOrFail($id)->toResource(CustomUserResource::class);
```

<a name="resource-collections"></a>
### الـ resource collections

إذا كنت تُرجع collection من الـ resources أو استجابة (response) تستخدم الـ pagination، فينبغي أن تستخدم الدالة `collection` التي يوفّرها صنف (class) الـ resource عند إنشاء نسخة (instance) الـ resource في الـ route أو الـ controller:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/users', function () {
    return UserResource::collection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام الدالة `toResourceCollection` الخاصة بالـ Eloquent collection، التي تستخدم أعراف إطار العمل (framework) لاكتشاف الـ resource collection الأساسي للـ model تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء الدالة `toResourceCollection`، سيحاول Laravel إيجاد resource collection يطابق اسم الـ model وينتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء (namespace) `Http\Resources` الأقرب إلى مساحة أسماء الـ model.

إذا كان صنف الـ resource collection لا يتبع هذا العرف في التسمية أو كان في مساحة أسماء مختلفة، فيمكنك تحديد الـ resource collection الافتراضي للـ model باستخدام سمة PHP (attribute) `UseResourceCollection`:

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

أو يمكنك تحديد صنف الـ resource collection بتمريره إلى الدالة `toResourceCollection`:

```php
return User::all()->toResourceCollection(CustomUserCollection::class);
```

<a name="custom-resource-collections"></a>
#### الـ resource collections المخصصة

افتراضيًا، لا تسمح الـ resource collections بإضافة أي metadata مخصص قد تحتاج إلى إرجاعه مع الـ collection. وإذا أردت تخصيص استجابة (response) الـ resource collection، فيمكنك إنشاء resource مخصص يمثّل الـ collection:

```shell
php artisan make:resource UserCollection
```

بعد إنشاء صنف (class) الـ resource collection، يمكنك بسهولة تعريف أي metadata ينبغي تضمينه في الاستجابة:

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

بعد تعريف الـ resource collection، يمكن إرجاعه من route أو controller:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام الدالة `toResourceCollection` الخاصة بالـ Eloquent collection، التي تستخدم أعراف إطار العمل (framework) لاكتشاف الـ resource collection الأساسي للـ model تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء الدالة `toResourceCollection`، سيحاول Laravel إيجاد resource collection يطابق اسم الـ model وينتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء (namespace) `Http\Resources` الأقرب إلى مساحة أسماء الـ model.

<a name="preserving-collection-keys"></a>
#### الحفاظ على مفاتيح الـ collection

عند إرجاع resource collection من route، يعيد Laravel ضبط مفاتيح الـ collection بحيث تكون مرتبة ترتيبًا عدديًا. ومع ذلك، يمكنك استخدام سمة PHP (attribute) `PreserveKeys` على صنف (class) الـ resource لتحديد ما إذا كان ينبغي الحفاظ على المفاتيح الأصلية للـ collection:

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

عندما تُضبط الخاصية `preserveKeys` على `true`، تُحفظ مفاتيح الـ collection عند إرجاعه من route أو controller:

```php
use App\Http\Resources\UserResource;
use App\Models\User;

Route::get('/users', function () {
    return UserResource::collection(User::all()->keyBy->id);
});
```

<a name="customizing-the-underlying-resource-class"></a>
#### تخصيص صنف الـ resource الأساسي

عادةً، تُملأ الخاصية `$this->collection` في الـ resource collection تلقائيًا بنتيجة تحويل كل عنصر في الـ collection إلى صنف (class) الـ resource المفرد الخاص به. ويُفترض أن صنف الـ resource المفرد هو اسم صنف الـ collection دون الجزء الأخير `Collection` من اسم الصنف. وبحسب تفضيلك الشخصي، قد ينتهي صنف الـ resource المفرد بالملحق `Resource` أو لا.

فعلى سبيل المثال، سيحاول `UserCollection` تحويل نسخ (instance) المستخدمين المعطاة إلى الـ resource `UserResource`. ولتخصيص هذا السلوك، يمكنك استخدام سمة PHP (attribute) `Collects` على الـ resource collection:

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
## كتابة الـ resources

> [!NOTE]
> إذا لم تقرأ [النظرة العامة على المفاهيم](#concept-overview)، فننصحك بشدة بقراءتها قبل متابعة هذا التوثيق.

لا تحتاج الـ resources إلا إلى تحويل model معيّن إلى مصفوفة (array). لذلك يحتوي كل resource على الدالة `toArray` التي تترجم سمات (attribute) الـ model إلى مصفوفة مناسبة للـ API، يمكن إرجاعها من الـ routes أو الـ controllers في تطبيقك:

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

بعد تعريف الـ resource، يمكن إرجاعه مباشرةً من route أو controller:

```php
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return User::findOrFail($id)->toResource();
});
```

<a name="relationships"></a>
#### العلاقات

إذا أردت تضمين resources مرتبطة في استجابتك (response)، فيمكنك إضافتها إلى المصفوفة (array) التي تُرجعها الدالة `toArray` في الـ resource. في هذا المثال، سنستخدم الدالة `collection` في الـ resource `PostResource` لإضافة مقالات المدونة الخاصة بالمستخدم إلى استجابة الـ resource:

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
> إذا أردت تضمين العلاقات (relationship) فقط عندما تكون قد حُمّلت بالفعل، فراجع التوثيق الخاص بـ[العلاقات الشرطية](#conditional-relationships).

<a name="writing-resource-collections"></a>
#### الـ resource collections

بينما تحوّل الـ resources model واحدًا إلى مصفوفة (array)، تحوّل الـ resource collections collection من الـ models إلى مصفوفة. ومع ذلك، ليس من الضروري تمامًا تعريف صنف (class) resource collection لكل model لديك، لأن جميع الـ collections التي تضم Eloquent models توفّر الدالة `toResourceCollection` لإنشاء resource collection «مؤقت» (ad-hoc) آنيًا عند الحاجة:

```php
use App\Models\User;

Route::get('/users', function () {
    return User::all()->toResourceCollection();
});
```

لكن إذا احتجت إلى تخصيص الـ metadata المُرجَع مع الـ collection، فمن الضروري تعريف resource collection خاص بك:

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

كما هو الحال مع الـ resources المفردة، يمكن إرجاع الـ resource collections مباشرةً من الـ routes أو الـ controllers:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::all());
});
```

أو، للتسهيل، يمكنك استخدام الدالة `toResourceCollection` الخاصة بالـ Eloquent collection، التي تستخدم أعراف إطار العمل (framework) لاكتشاف الـ resource collection الأساسي للـ model تلقائيًا:

```php
return User::all()->toResourceCollection();
```

عند استدعاء الدالة `toResourceCollection`، سيحاول Laravel إيجاد resource collection يطابق اسم الـ model وينتهي بالملحق `Collection`، وذلك ضمن مساحة الأسماء (namespace) `Http\Resources` الأقرب إلى مساحة أسماء الـ model.

<a name="data-wrapping"></a>
### تغليف البيانات

افتراضيًا، يُغلَّف الـ resource الخارجي (outermost) في المفتاح `data` عند تحويل استجابة (response) الـ resource إلى JSON. فعلى سبيل المثال، تبدو استجابة الـ resource collection النموذجية كما يلي:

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

إذا أردت تعطيل تغليف الـ resource الخارجي، فينبغي أن تستدعي الدالة `withoutWrapping` على الصنف الأساسي `Illuminate\Http\Resources\Json\JsonResource`. وعادةً ينبغي استدعاء هذه الدالة من `AppServiceProvider` أو من [service provider](/docs/{{version}}/providers) آخر يُحمَّل مع كل طلب (request) إلى تطبيقك:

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
> تؤثر الدالة `withoutWrapping` في الاستجابة الخارجية فقط، ولن تزيل المفاتيح `data` التي تضيفها يدويًا إلى الـ resource collections الخاصة بك.

<a name="wrapping-nested-resources"></a>
#### تغليف الـ resources المتداخلة

لديك حرية كاملة في تحديد كيفية تغليف علاقات (relationship) الـ resources. وإذا أردت تغليف جميع الـ resource collections في المفتاح `data` بغض النظر عن مستوى تداخلها، فينبغي أن تعرّف صنف (class) resource collection لكل resource وأن تُرجع الـ collection داخل المفتاح `data`.

وقد تتساءل عما إذا كان ذلك سيجعل الـ resource الخارجي مغلّفًا بمفتاحَي `data`. لا تقلق، فلن يسمح Laravel أبدًا بتغليف الـ resources مرتين عن طريق الخطأ، لذلك لا داعي للقلق بشأن مستوى تداخل الـ resource collection الذي تحوّله:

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
#### تغليف البيانات والـ pagination

عند إرجاع collections تستخدم الـ pagination عبر استجابة (response) resource، يغلّف Laravel بيانات الـ resource في المفتاح `data` حتى لو استُدعيت الدالة `withoutWrapping`. وذلك لأن الاستجابات التي تستخدم الـ pagination تحتوي دائمًا على المفتاحين `meta` و`links` بمعلومات عن حالة (state) الـ paginator:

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
### الـ pagination

يمكنك تمرير نسخة (instance) من الـ paginator في Laravel إلى الدالة `collection` في الـ resource أو إلى resource collection مخصص:

```php
use App\Http\Resources\UserCollection;
use App\Models\User;

Route::get('/users', function () {
    return new UserCollection(User::paginate());
});
```

أو، للتسهيل، يمكنك استخدام الدالة `toResourceCollection` الخاصة بالـ paginator، التي تستخدم أعراف إطار العمل (framework) لاكتشاف الـ resource collection الأساسي للـ model الذي يشمله الـ paginator تلقائيًا:

```php
return User::paginate()->toResourceCollection();
```

تحتوي الاستجابات (response) التي تستخدم الـ pagination دائمًا على المفتاحين `meta` و`links` بمعلومات عن حالة (state) الـ paginator:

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
#### تخصيص معلومات الـ pagination

إذا أردت تخصيص المعلومات المتضمَّنة في المفتاح `links` أو `meta` في استجابة (response) الـ pagination، فيمكنك تعريف الدالة `paginationInformation` في الـ resource. تتلقى هذه الدالة البيانات `$paginated` ومصفوفة (array) المعلومات الافتراضية `$default`، وهي مصفوفة تحتوي على المفتاحين `links` و`meta`:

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

قد ترغب أحيانًا في تضمين سمة (attribute) في استجابة (response) الـ resource فقط عند تحقق شرط معيّن. فعلى سبيل المثال، قد ترغب في تضمين قيمة فقط إذا كان المستخدم الحالي «مديرًا». يوفّر Laravel مجموعة متنوعة من الدوال المساعدة (helper method) لمساعدتك في هذه الحالة. يمكن استخدام الدالة `when` لإضافة سمة إلى استجابة الـ resource بشكل شرطي:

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

في هذا المثال، لن يُرجَع المفتاح `secret` في استجابة الـ resource النهائية إلا إذا أرجعت الدالة `isAdmin` للمستخدم المصادَق عليه القيمة `true`. وإذا أرجعت الدالة `false`، فسيُزال المفتاح `secret` من استجابة الـ resource قبل إرسالها إلى العميل (client). وتتيح لك الدالة `when` تعريف الـ resources بطريقة واضحة دون اللجوء إلى عبارات شرطية عند بناء المصفوفة (array).

تقبل الدالة `when` أيضًا closure وسيطًا (argument) ثانيًا، ما يتيح لك حساب القيمة الناتجة فقط إذا كان الشرط المعطى `true`:

```php
'secret' => $this->when($request->user()->isAdmin(), function () {
    return 'secret-value';
}),
```

يمكن استخدام الدالة `whenHas` لتضمين سمة إذا كانت موجودة فعلًا في الـ model الأساسي:

```php
'name' => $this->whenHas('name'),
```

إضافة إلى ذلك، يمكن استخدام الدالة `whenNotNull` لتضمين سمة في استجابة الـ resource إذا لم تكن قيمتها `null`:

```php
'name' => $this->whenNotNull($this->name),
```

<a name="merging-conditional-attributes"></a>
#### دمج السمات الشرطية

قد تكون لديك أحيانًا عدة سمات (attribute) لا ينبغي تضمينها في استجابة (response) الـ resource إلا بناءً على الشرط نفسه. في هذه الحالة، يمكنك استخدام الدالة `mergeWhen` لتضمين السمات في الاستجابة فقط عندما يكون الشرط المعطى `true`:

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

ومرة أخرى، إذا كان الشرط المعطى `false`، فستُزال هذه السمات من استجابة الـ resource قبل إرسالها إلى العميل (client).

> [!WARNING]
> لا ينبغي استخدام الدالة `mergeWhen` داخل مصفوفات (array) تخلط بين المفاتيح النصية (string) والعددية. كما لا ينبغي استخدامها داخل مصفوفات ذات مفاتيح عددية غير مرتبة ترتيبًا تسلسليًا.

<a name="conditional-relationships"></a>
### العلاقات الشرطية

إضافة إلى تحميل السمات (attribute) بشكل شرطي، يمكنك تضمين العلاقات (relationship) في استجابات (response) الـ resources بشكل شرطي بناءً على ما إذا كانت العلاقة قد حُمّلت بالفعل في الـ model. وهذا يتيح للـ controller أن يحدّد العلاقات التي ينبغي تحميلها في الـ model، ويمكن للـ resource تضمينها بسهولة فقط عندما تكون قد حُمّلت فعلًا. وفي النهاية، يسهّل ذلك تجنّب مشكلات الـ queries «N+1» داخل الـ resources.

يمكن استخدام الدالة `whenLoaded` لتحميل علاقة بشكل شرطي. ولتجنّب تحميل العلاقات دون داعٍ، تقبل هذه الدالة اسم العلاقة بدلًا من العلاقة نفسها:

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

في هذا المثال، إذا لم تكن العلاقة قد حُمّلت، فسيُزال المفتاح `posts` من استجابة الـ resource قبل إرسالها إلى العميل (client).

<a name="conditional-relationship-counts"></a>
#### أعداد العلاقات الشرطية

إضافة إلى تضمين العلاقات (relationship) بشكل شرطي، يمكنك تضمين «أعداد» العلاقات في استجابات (response) الـ resources بشكل شرطي بناءً على ما إذا كان عدد العلاقة قد حُمّل في الـ model:

```php
new UserResource($user->loadCount('posts'));
```

يمكن استخدام الدالة `whenCounted` لتضمين عدد العلاقة في استجابة الـ resource بشكل شرطي. وتتجنّب هذه الدالة تضمين السمة (attribute) دون داعٍ إذا لم يكن عدد العلاقة موجودًا:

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

في هذا المثال، إذا لم يكن عدد العلاقة `posts` قد حُمّل، فسيُزال المفتاح `posts_count` من استجابة الـ resource قبل إرسالها إلى العميل (client).

ويمكن أيضًا تحميل أنواع أخرى من الدوال التجميعية، مثل `avg` و`sum` و`min` و`max`، بشكل شرطي باستخدام الدالة `whenAggregated`:

```php
'words_avg' => $this->whenAggregated('posts', 'words', 'avg'),
'words_sum' => $this->whenAggregated('posts', 'words', 'sum'),
'words_min' => $this->whenAggregated('posts', 'words', 'min'),
'words_max' => $this->whenAggregated('posts', 'words', 'max'),
```

<a name="conditional-pivot-information"></a>
#### معلومات الـ pivot الشرطية

إضافة إلى تضمين معلومات العلاقات (relationship) في استجابات (response) الـ resources بشكل شرطي، يمكنك تضمين بيانات من الجداول الوسيطة (intermediate table) في علاقات many to many بشكل شرطي باستخدام الدالة `whenPivotLoaded`. تقبل الدالة `whenPivotLoaded` اسم جدول الـ pivot وسيطًا (argument) أول. أما الوسيط الثاني فينبغي أن يكون closure يُرجع القيمة التي ستُرجَع إذا كانت معلومات الـ pivot متاحة في الـ model:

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

إذا كانت علاقتك تستخدم [model مخصصًا للجدول الوسيط](/docs/{{version}}/eloquent-relationships#defining-custom-intermediate-table-models)، فيمكنك تمرير نسخة (instance) من الـ model الخاص بالجدول الوسيط وسيطًا أول إلى الدالة `whenPivotLoaded`:

```php
'expires_at' => $this->whenPivotLoaded(new Membership, function () {
    return $this->pivot->expires_at;
}),
```

إذا كان جدولك الوسيط يستخدم accessor غير `pivot`، فيمكنك استخدام الدالة `whenPivotLoadedAs`:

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
### إضافة الـ metadata

تتطلب بعض معايير JSON API إضافة metadata إلى استجابات (response) الـ resources والـ resource collections. وغالبًا ما يشمل ذلك أمورًا مثل `links` إلى الـ resource أو إلى resources مرتبطة، أو metadata عن الـ resource نفسه. وإذا احتجت إلى إرجاع metadata إضافي عن resource، فضمّنه في الدالة `toArray`. فعلى سبيل المثال، قد تضمّن معلومات `links` عند تحويل resource collection:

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

عند إرجاع metadata إضافي من الـ resources، لا داعي للقلق من أن تتجاوز (override) عن طريق الخطأ المفتاحين `links` و`meta` اللذين يضيفهما Laravel تلقائيًا عند إرجاع الاستجابات التي تستخدم الـ pagination. وستُدمج أي `links` إضافية تعرّفها مع الروابط التي يوفّرها الـ paginator.

<a name="top-level-meta-data"></a>
#### الـ metadata للمستوى الأعلى

قد ترغب أحيانًا في تضمين metadata معيّن مع استجابة (response) الـ resource فقط إذا كان الـ resource هو الـ resource الخارجي الذي يُرجَع. وعادةً يشمل ذلك metadata عن الاستجابة ككل. ولتعريف هذا الـ metadata، أضف الدالة `with` إلى صنف (class) الـ resource. ينبغي أن تُرجع هذه الدالة مصفوفة (array) من الـ metadata لتُضمَّن مع استجابة الـ resource فقط عندما يكون الـ resource هو الـ resource الخارجي الذي يجري تحويله:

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
#### إضافة الـ metadata عند إنشاء الـ resources

يمكنك أيضًا إضافة بيانات للمستوى الأعلى عند إنشاء نسخ (instance) الـ resources في الـ route أو الـ controller. تقبل الدالة `additional`، المتاحة في جميع الـ resources، مصفوفة (array) من البيانات التي ينبغي إضافتها إلى استجابة (response) الـ resource:

```php
return User::all()
    ->load('roles')
    ->toResourceCollection()
    ->additional(['meta' => [
        'key' => 'value',
    ]]);
```

<a name="jsonapi-resources"></a>
## الـ JSON:API resources

يأتي Laravel مع `JsonApiResource`، وهو صنف (class) resource ينتج استجابات (response) متوافقة مع [مواصفة JSON:API](https://jsonapi.org/). يوسّع هذا الصنف الصنف القياسي `JsonResource`، ويتولى تلقائيًا بنية كائن (object) الـ resource والعلاقات (relationship) ومجموعات الحقول الجزئية (sparse fieldsets) والتضمينات (include) والتقييم بأسلوب lazy للسمات (attribute)، ويضبط الـ header `Content-Type` على `application/vnd.api+json`.

> [!NOTE]
> تتولى الـ JSON:API resources في Laravel الـ serialization لاستجاباتك. وإذا احتجت أيضًا إلى تحليل معاملات (parameter) الـ query الواردة في JSON:API، مثل عوامل التصفية والفرز، فإن [Laravel Query Builder من Spatie](https://spatie.be/docs/laravel-query-builder) هو package مرافق رائع.

<a name="generating-jsonapi-resources"></a>
### إنشاء الـ JSON:API resources

لإنشاء JSON:API resource، استخدم أمر Artisan `make:resource` مع خيار سطر الأوامر (flag) `--json-api`:

```shell
php artisan make:resource PostResource --json-api
```

سيوسّع الصنف (class) المُنشأ الصنف `Illuminate\Http\Resources\JsonApi\JsonApiResource`، ويتضمن الخاصيتين `$attributes` و`$relationships` لتعرّفهما:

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

يمكن إرجاع الـ JSON:API resources من الـ routes والـ controllers تمامًا مثل الـ resources القياسية:

```php
use App\Http\Resources\PostResource;
use App\Models\Post;

Route::get('/api/posts/{post}', function (Post $post) {
    return new PostResource($post);
});
```

أو، للتسهيل، يمكنك استخدام الدالة `toResource` الخاصة بالـ model:

```php
Route::get('/api/posts/{post}', function (Post $post) {
    return $post->toResource();
});
```

سينتج ذلك استجابة (response) متوافقة مع JSON:API:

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

لإرجاع collection من الـ JSON:API resources، استخدم الدالة `collection` أو الدالة `toResourceCollection` المريحة:

```php
return PostResource::collection(Post::all());

return Post::all()->toResourceCollection();
```

<a name="defining-jsonapi-attributes"></a>
### تعريف السمات

هناك طريقتان لتحديد السمات (attribute) المتضمَّنة في الـ JSON:API resource.

أبسط طريقة هي تعريف الخاصية `$attributes` في الـ resource. ويمكنك سرد أسماء السمات قيمًا، وستُقرأ مباشرةً من الـ model الأساسي:

```php
public $attributes = [
    'title',
    'body',
    'created_at',
];
```

إذا كان حساب سمة ما مكلفًا، فيمكنك إرجاعها من `toAttributes` على شكل closure بحيث لا تُقيَّم إلا عندما تكون السمة مطلوبة فعلًا في الاستجابة (response).

أو، للتحكّم الكامل في سمات الـ resource، يمكنك تجاوز (override) الدالة `toAttributes` في الـ resource:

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

تدعم الـ JSON:API resources تعريف العلاقات (relationship) وفق مواصفة JSON:API. ولا تخضع العلاقات للـ serialization إلا عندما يطلبها العميل (client) عبر معامل (parameter) الـ query `include`.

#### الخاصية `$relationships`

يمكنك تعريف العلاقات (relationship) القابلة للتضمين في الـ resource عبر الخاصية `$relationships` فيه:

```php
public $relationships = [
    'author',
    'comments',
];
```

عند سرد اسم علاقة بوصفه قيمة، يستخرج Laravel علاقة Eloquent المقابلة ويكتشف تلقائيًا صنف (class) الـ resource المناسب. وإذا احتجت إلى تحديد صنف الـ resource صراحةً، فيمكنك تعريف العلاقة على شكل زوج مفتاح / صنف:

```php
use App\Http\Resources\UserResource;

public $relationships = [
    'author' => UserResource::class,
    'comments',
];
```

أو يمكنك تجاوز (override) الدالة `toRelationships` في الـ resource:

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

يمنحك استخدام الـ closures تحكّمًا أكبر في الـ payload الخاص بالعلاقة، مع الاستمرار في عدم استخراج العلاقة إلا عندما يطلبها العميل (client).

#### تضمين العلاقات

يمكن للعملاء (client) طلب الـ resources المرتبطة باستخدام معامل (parameter) الـ query `include`:

```
GET /api/posts/1?include=author,comments
```

ينتج ذلك استجابة (response) تحتوي على كائنات (object) معرّف الـ resource في المفتاح `relationships`، وكائنات الـ resources الكاملة في المصفوفة `included` على المستوى الأعلى:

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

يمكن تضمين العلاقات (relationship) المتداخلة (nested) باستخدام صيغة النقاط (dot notation):

```
GET /api/posts/1?include=comments.author
```

<a name="jsonapi-relationship-depth"></a>
#### عمق العلاقات

افتراضيًا، يُقيَّد تضمين العلاقات (relationship) المتداخلة (nested) بحد أقصى للعمق. ويمكنك تخصيص هذا الحد باستخدام الدالة `maxRelationshipDepth`، عادةً في أحد الـ service providers في تطبيقك:

```php
use Illuminate\Http\Resources\JsonApi\JsonApiResource;

JsonApiResource::maxRelationshipDepth(3);
```

<a name="jsonapi-resource-type-and-id"></a>
### نوع الـ resource ومعرّفه

افتراضيًا، يُشتق `type` الخاص بالـ resource من اسم صنف (class) الـ resource. فعلى سبيل المثال، ينتج `PostResource` النوع `posts` وينتج `BlogPostResource` النوع `blog_posts`. ويُستخرج `id` الـ resource من المفتاح الأساسي (primary key) للـ model.

وإذا احتجت إلى تخصيص هذه القيم، فيمكنك تجاوز (override) الدالتين `toType` و`toId` في الـ resource:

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

وهذا مفيد بوجه خاص عندما ينبغي أن يختلف نوع (type) الـ resource عن اسم صنفه، كأن يغلّف `AuthorResource` الـ model `User` وينبغي أن يُخرج النوع `authors`.

<a name="jsonapi-sparse-fieldsets-and-includes"></a>
### مجموعات الحقول الجزئية والتضمينات

تدعم الـ JSON:API resources [مجموعات الحقول الجزئية (sparse fieldsets)](https://jsonapi.org/format/#fetching-sparse-fieldsets)، ما يتيح للعملاء (client) طلب سمات (attribute) محددة فقط لكل نوع (type) resource باستخدام معامل (parameter) الـ query `fields`:

```
GET /api/posts?fields[posts]=title,created_at&fields[users]=name
```

سيتضمن ذلك السمتين `title` و`created_at` فقط للـ resources من نوع `posts`، والسمة `name` للـ resources من نوع `users`.

<a name="jsonapi-ignoring-query-string"></a>
#### تجاهل الـ query string

إذا أردت تعطيل تصفية مجموعات الحقول الجزئية (sparse fieldset) لاستجابة (response) resource معيّنة، فيمكنك استدعاء الدالة `ignoreFieldsAndIncludesInQueryString`:

```php
return $post->toResource()
    ->ignoreFieldsAndIncludesInQueryString();
```

<a name="jsonapi-including-previously-loaded-relationships"></a>
#### تضمين العلاقات المحمّلة مسبقًا

افتراضيًا، لا تُضمَّن العلاقات (relationship) في الاستجابة (response) إلا عند طلبها عبر معامل (parameter) الـ query `include`. وإذا أردت تضمين جميع العلاقات التي حُمّلت مسبقًا بأسلوب eager بغض النظر عن الـ query string، فيمكنك استدعاء الدالة `includePreviouslyLoadedRelationships`:

```php
return $post->load('author', 'comments')
    ->toResource()
    ->includePreviouslyLoadedRelationships();
```

<a name="jsonapi-links-and-meta"></a>
### الروابط والـ metadata

يمكنك إضافة روابط وmetadata إلى كائنات (object) الـ JSON:API resources بتجاوز (override) الدالتين `toLinks` و`toMeta` في الـ resource:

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

سيضيف ذلك المفتاحين `links` و`meta` إلى كائن الـ resource في الاستجابة (response):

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
## استجابات الـ resources

كما قرأت سابقًا، يمكن إرجاع الـ resources مباشرةً من الـ routes والـ controllers:

```php
use App\Models\User;

Route::get('/user/{id}', function (string $id) {
    return User::findOrFail($id)->toResource();
});
```

لكن قد تحتاج أحيانًا إلى تخصيص استجابة (response) HTTP الصادرة قبل إرسالها إلى العميل (client). وهناك طريقتان لتحقيق ذلك. أولًا، يمكنك إلحاق استدعاء الدالة `response` بالـ resource. تُرجع هذه الدالة نسخة (instance) من `Illuminate\Http\JsonResponse`، ما يمنحك تحكّمًا كاملًا في الـ headers الخاصة بالاستجابة:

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

أو يمكنك تعريف الدالة `withResponse` داخل الـ resource نفسه. تُستدعى هذه الدالة عندما يُرجَع الـ resource بوصفه الـ resource الخارجي في الاستجابة:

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
