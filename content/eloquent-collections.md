# Eloquent: المجموعات (Collections)

- [مقدمة](#introduction)
- [التوابع المتاحة](#available-methods)
- [المجموعات المخصصة](#custom-collections)

<a name="introduction"></a>
## مقدمة

تُرجع جميع توابع Eloquent التي تجلب أكثر من نتيجة نموذج واحدة نسخًا من الصنف `Illuminate\Database\Eloquent\Collection`، بما في ذلك النتائج المجلوبة عبر التابع `get` أو التي يجري الوصول إليها عبر علاقة. وكائن مجموعة Eloquent يوسّع [المجموعة الأساسية](/docs/{{version}}/collections) في Laravel، لذا يرث بطبيعته عشرات التوابع المستخدمة للتعامل بأسلوب سلس (fluent) مع المصفوفة الأساسية من نماذج Eloquent. احرص على مراجعة توثيق مجموعات Laravel لتتعرّف على كل هذه التوابع المفيدة.

وتعمل جميع المجموعات أيضًا بوصفها مكرِّرات (iterators)، مما يتيح لك المرور على عناصرها بحلقة تكرارية كما لو كانت مصفوفات PHP بسيطة:

```php
use App\Models\User;

$users = User::where('active', 1)->get();

foreach ($users as $user) {
    echo $user->name;
}
```

ومع ذلك، وكما ذُكر سابقًا، فإن المجموعات أقوى بكثير من المصفوفات، وتتيح عمليات map / reduce متنوعة يمكن تسلسل استدعاءاتها عبر واجهة بديهية. فمثلًا، يمكننا إزالة جميع النماذج غير النشطة ثم جمع الاسم الأول لكل مستخدم متبقٍّ:

```php
$names = User::all()->reject(function (User $user) {
    return $user->active === false;
})->map(function (User $user) {
    return $user->name;
});
```

<a name="eloquent-collection-conversion"></a>
#### تحويل مجموعة Eloquent

بينما تُرجع معظم توابع مجموعة Eloquent نسخة جديدة من مجموعة Eloquent، فإن التوابع `collapse` و`flatten` و`flip` و`keys` و`pluck` و`zip` تُرجع نسخة من [المجموعة الأساسية](/docs/{{version}}/collections). وبالمثل، إذا أرجعت عملية `map` مجموعة لا تحتوي على أي نماذج Eloquent، فستُحوَّل إلى نسخة من المجموعة الأساسية.

<a name="available-methods"></a>
## التوابع المتاحة

تُوسّع جميع مجموعات Eloquent كائن [مجموعة Laravel](/docs/{{version}}/collections#available-methods) الأساسي، ولذلك ترث جميع التوابع القوية التي يوفّرها صنف المجموعة الأساسي.

وإضافة إلى ذلك، يوفّر الصنف `Illuminate\Database\Eloquent\Collection` مجموعة أوسع من التوابع تساعد على إدارة مجموعات النماذج. تُرجع معظم التوابع نسخًا من `Illuminate\Database\Eloquent\Collection`، لكن بعضها، مثل `pluck`، يُرجع نسخة من `Illuminate\Support\Collection`.

<style>
    .collection-method-list > p {
        columns: 14.4em 1; -moz-columns: 14.4em 1; -webkit-columns: 14.4em 1;
    }

    .collection-method-list a {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .collection-method code {
        font-size: 14px;
    }

    .collection-method:not(.first-collection-method) {
        margin-top: 50px;
    }
</style>

<div class="collection-method-list" markdown="1">

[append](#method-append)
[contains](#method-contains)
[diff](#method-diff)
[except](#method-except)
[find](#method-find)
[findOrFail](#method-find-or-fail)
[fresh](#method-fresh)
[intersect](#method-intersect)
[load](#method-load)
[loadMissing](#method-loadMissing)
[modelKeys](#method-modelKeys)
[makeVisible](#method-makeVisible)
[makeHidden](#method-makeHidden)
[mergeVisible](#method-mergeVisible)
[mergeHidden](#method-mergeHidden)
[only](#method-only)
[partition](#method-partition)
[setAppends](#method-setAppends)
[setVisible](#method-setVisible)
[setHidden](#method-setHidden)
[toQuery](#method-toquery)
[unique](#method-unique)
[withoutAppends](#method-withoutAppends)

</div>

<a name="method-append"></a>
#### `append($attributes)` {.collection-method .first-collection-method}

يمكن استخدام التابع `append` للإشارة إلى أن سمة ما يجب [إلحاقها](/docs/{{version}}/eloquent-serialization#appending-values-to-json) بكل نموذج في المجموعة. يقبل هذا التابع مصفوفة من السمات أو سمة واحدة:

```php
$users->append('team');

$users->append(['team', 'is_admin']);
```

<a name="method-contains"></a>
#### `contains($key, $operator = null, $value = null)` {.collection-method}

يمكن استخدام التابع `contains` لمعرفة ما إذا كانت نسخة نموذج معينة موجودة في المجموعة. يقبل هذا التابع مفتاحًا أساسيًا أو نسخة نموذج:

```php
$users->contains(1);

$users->contains(User::find(1));
```

<a name="method-diff"></a>
#### `diff($items)` {.collection-method}

يُرجع التابع `diff` جميع النماذج غير الموجودة في المجموعة المعطاة:

```php
use App\Models\User;

$users = $users->diff(User::whereIn('id', [1, 2, 3])->get());
```

<a name="method-except"></a>
#### `except($keys)` {.collection-method}

يُرجع التابع `except` جميع النماذج التي لا تحمل المفاتيح الأساسية المعطاة:

```php
$users = $users->except([1, 2, 3]);
```

<a name="method-find"></a>
#### `find($key)` {.collection-method}

يُرجع التابع `find` النموذج الذي يطابق مفتاحه الأساسي المفتاحَ المعطى. وإذا كانت `$key` نسخة نموذج، فسيحاول `find` إرجاع نموذج يطابق المفتاح الأساسي. وإذا كانت `$key` مصفوفة مفاتيح، فسيُرجع `find` جميع النماذج التي يقع مفتاحها الأساسي في المصفوفة المعطاة:

```php
$users = User::all();

$user = $users->find(1);
```

<a name="method-find-or-fail"></a>
#### `findOrFail($key)` {.collection-method}

يُرجع التابع `findOrFail` النموذج الذي يطابق مفتاحه الأساسي المفتاحَ المعطى، أو يرمي الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException` إذا تعذّر العثور على نموذج مطابق في المجموعة:

```php
$users = User::all();

$user = $users->findOrFail(1);
```

<a name="method-fresh"></a>
#### `fresh($with = [])` {.collection-method}

يجلب التابع `fresh` من قاعدة البيانات نسخة حديثة من كل نموذج في المجموعة. وإضافة إلى ذلك، تُحمَّل أي علاقات محددة تحميلًا مبكرًا (eager loading):

```php
$users = $users->fresh();

$users = $users->fresh('comments');
```

<a name="method-intersect"></a>
#### `intersect($items)` {.collection-method}

يُرجع التابع `intersect` جميع النماذج الموجودة أيضًا في المجموعة المعطاة:

```php
use App\Models\User;

$users = $users->intersect(User::whereIn('id', [1, 2, 3])->get());
```

<a name="method-load"></a>
#### `load($relations)` {.collection-method}

يحمّل التابع `load` العلاقات المعطاة تحميلًا مبكرًا لجميع النماذج في المجموعة:

```php
$users->load(['comments', 'posts']);

$users->load('comments.author');

$users->load(['comments', 'posts' => fn ($query) => $query->where('active', 1)]);
```

<a name="method-loadMissing"></a>
#### `loadMissing($relations)` {.collection-method}

يحمّل التابع `loadMissing` العلاقات المعطاة تحميلًا مبكرًا لجميع النماذج في المجموعة إذا لم تكن العلاقات محمّلة بالفعل:

```php
$users->loadMissing(['comments', 'posts']);

$users->loadMissing('comments.author');

$users->loadMissing(['comments', 'posts' => fn ($query) => $query->where('active', 1)]);
```

<a name="method-modelKeys"></a>
#### `modelKeys()` {.collection-method}

يُرجع التابع `modelKeys` المفاتيح الأساسية لجميع النماذج في المجموعة:

```php
$users->modelKeys();

// [1, 2, 3, 4, 5]
```

<a name="method-makeVisible"></a>
#### `makeVisible($attributes)` {.collection-method}

يجعل التابع `makeVisible` السمات التي تكون عادةً «مخفية» [مرئية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) في كل نموذج من المجموعة:

```php
$users = $users->makeVisible(['address', 'phone_number']);
```

<a name="method-makeHidden"></a>
#### `makeHidden($attributes)` {.collection-method}

[يُخفي](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) التابع `makeHidden` السمات التي تكون عادةً «مرئية» في كل نموذج من المجموعة:

```php
$users = $users->makeHidden(['address', 'phone_number']);
```

<a name="method-mergeVisible"></a>
#### `mergeVisible($attributes)` {.collection-method}

يجعل التابع `mergeVisible` [سمات إضافية مرئية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) مع الإبقاء على السمات المرئية الحالية:

```php
$users = $users->mergeVisible(['middle_name']);
```

<a name="method-mergeHidden"></a>
#### `mergeHidden($attributes)` {.collection-method}

يُخفي التابع `mergeHidden` [سمات إضافية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) مع الإبقاء على السمات المخفية الحالية:

```php
$users = $users->mergeHidden(['last_login_at']);
```

<a name="method-only"></a>
#### `only($keys)` {.collection-method}

يُرجع التابع `only` جميع النماذج التي تحمل المفاتيح الأساسية المعطاة:

```php
$users = $users->only([1, 2, 3]);
```

<a name="method-partition"></a>
#### `partition` {.collection-method}

يُرجع التابع `partition` نسخة من `Illuminate\Support\Collection` تحتوي على نسخ مجموعات من النوع `Illuminate\Database\Eloquent\Collection`:

```php
$partition = $users->partition(fn ($user) => $user->age > 18);

dump($partition::class);    // Illuminate\Support\Collection
dump($partition[0]::class); // Illuminate\Database\Eloquent\Collection
dump($partition[1]::class); // Illuminate\Database\Eloquent\Collection
```

<a name="method-setAppends"></a>
#### `setAppends($attributes)` {.collection-method}

يتجاوز التابع `setAppends` مؤقتًا جميع [السمات الملحقة](/docs/{{version}}/eloquent-serialization#appending-values-to-json) في كل نموذج من المجموعة:

```php
$users = $users->setAppends(['is_admin']);
```

<a name="method-setVisible"></a>
#### `setVisible($attributes)` {.collection-method}

يتجاوز التابع `setVisible` [مؤقتًا](/docs/{{version}}/eloquent-serialization#temporarily-modifying-attribute-visibility) جميع السمات المرئية في كل نموذج من المجموعة:

```php
$users = $users->setVisible(['id', 'name']);
```

<a name="method-setHidden"></a>
#### `setHidden($attributes)` {.collection-method}

يتجاوز التابع `setHidden` [مؤقتًا](/docs/{{version}}/eloquent-serialization#temporarily-modifying-attribute-visibility) جميع السمات المخفية في كل نموذج من المجموعة:

```php
$users = $users->setHidden(['email', 'password', 'remember_token']);
```

<a name="method-toquery"></a>
#### `toQuery()` {.collection-method}

يُرجع التابع `toQuery` نسخة من منشئ استعلامات Eloquent تحتوي على قيد `whereIn` على المفاتيح الأساسية لنماذج المجموعة:

```php
use App\Models\User;

$users = User::where('status', 'VIP')->get();

$users->toQuery()->update([
    'status' => 'Administrator',
]);
```

<a name="method-unique"></a>
#### `unique($key = null, $strict = false)` {.collection-method}

يُرجع التابع `unique` جميع النماذج الفريدة في المجموعة. وتُزال أي نماذج يطابق مفتاحها الأساسي مفتاحَ نموذج آخر في المجموعة:

```php
$users = $users->unique();
```

<a name="method-withoutAppends"></a>
#### `withoutAppends()` {.collection-method}

يزيل التابع `withoutAppends` مؤقتًا جميع [السمات الملحقة](/docs/{{version}}/eloquent-serialization#appending-values-to-json) من كل نموذج في المجموعة:

```php
$users = $users->withoutAppends();
```

<a name="custom-collections"></a>
## المجموعات المخصصة

إذا أردت استخدام كائن `Collection` مخصص عند التعامل مع نموذج معيّن، يمكنك إضافة سمة PHP (attribute) `CollectedBy` إلى نموذجك:

```php
<?php

namespace App\Models;

use App\Support\UserCollection;
use Illuminate\Database\Eloquent\Attributes\CollectedBy;
use Illuminate\Database\Eloquent\Model;

#[CollectedBy(UserCollection::class)]
class User extends Model
{
    // ...
}
```

وبدلًا من ذلك، يمكنك تعريف التابع `newCollection` في نموذجك:

```php
<?php

namespace App\Models;

use App\Support\UserCollection;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    /**
     * Create a new Eloquent Collection instance.
     *
     * @param  array<int, \Illuminate\Database\Eloquent\Model>  $models
     * @return \Illuminate\Database\Eloquent\Collection<int, \Illuminate\Database\Eloquent\Model>
     */
    public function newCollection(array $models = []): Collection
    {
        $collection = new UserCollection($models);

        if (Model::isAutomaticallyEagerLoadingRelationships()) {
            $collection->withRelationshipAutoloading();
        }

        return $collection;
    }
}
```

وبعد تعريف التابع `newCollection` أو إضافة سمة PHP `CollectedBy` إلى نموذجك، ستحصل على نسخة من مجموعتك المخصصة في أي وقت كان Eloquent سيُرجع فيه عادةً نسخة من `Illuminate\Database\Eloquent\Collection`.

وإذا أردت استخدام مجموعة مخصصة لكل نموذج في تطبيقك، فعرّف التابع `newCollection` في صنف نموذج أساسي ترثه جميع نماذج تطبيقك.
