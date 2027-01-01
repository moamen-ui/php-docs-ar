# Eloquent: الـ collections

- [مقدمة](#introduction)
- [الدوال المتاحة](#available-methods)
- [الـ collections المخصصة](#custom-collections)

<a name="introduction"></a>
## مقدمة

تُرجع جميع دوال الصنف (method) في Eloquent التي تجلب أكثر من نتيجة model واحدة نسخًا (instance) من الصنف `Illuminate\Database\Eloquent\Collection`، بما في ذلك النتائج المجلوبة عبر الدالة `get` أو التي يجري الوصول إليها عبر علاقة (relationship). ويوسّع كائن (object) الـ Eloquent collection [الـ collection الأساسي](/docs/{{version}}/collections) في Laravel، لذا يرث بطبيعته عشرات الدوال المستخدمة للتعامل بأسلوب سلس (fluent) مع المصفوفة (array) الأساسية من الـ Eloquent models. احرص على مراجعة توثيق الـ collections في Laravel لتتعرّف على كل هذه الدوال المفيدة.

وتعمل جميع الـ collections أيضًا بوصفها مكرِّرات (iterators)، مما يتيح لك المرور على عناصرها بحلقة تكرارية كما لو كانت مصفوفات PHP بسيطة:

```php
use App\Models\User;

$users = User::where('active', 1)->get();

foreach ($users as $user) {
    echo $user->name;
}
```

ومع ذلك، وكما ذُكر سابقًا، فإن الـ collections أقوى بكثير من المصفوفات، وتتيح عمليات map / reduce متنوعة يمكن تسلسل استدعاءاتها عبر واجهة بديهية. فمثلًا، يمكننا إزالة جميع الـ models غير النشطة ثم جمع الاسم الأول لكل مستخدم متبقٍّ:

```php
$names = User::all()->reject(function (User $user) {
    return $user->active === false;
})->map(function (User $user) {
    return $user->name;
});
```

<a name="eloquent-collection-conversion"></a>
#### تحويل الـ Eloquent collection

بينما تُرجع معظم دوال الـ Eloquent collection نسخة (instance) جديدة من Eloquent collection، فإن الدوال `collapse` و`flatten` و`flip` و`keys` و`pluck` و`zip` تُرجع نسخة من [الـ collection الأساسي](/docs/{{version}}/collections). وبالمثل، إذا أرجعت عملية `map` collection لا يحتوي على أي Eloquent models، فسيُحوَّل إلى نسخة من الـ collection الأساسي.

<a name="available-methods"></a>
## الدوال المتاحة

تُوسّع جميع الـ Eloquent collections كائن (object) [Laravel collection](/docs/{{version}}/collections#available-methods) الأساسي، ولذلك ترث جميع الدوال القوية التي يوفّرها صنف (class) الـ collection الأساسي.

وإضافة إلى ذلك، يوفّر الصنف `Illuminate\Database\Eloquent\Collection` مجموعة أوسع من الدوال تساعد على إدارة الـ collections التي تضم الـ models. تُرجع معظم الدوال نسخًا (instance) من `Illuminate\Database\Eloquent\Collection`، لكن بعضها، مثل `pluck`، يُرجع نسخة من `Illuminate\Support\Collection`.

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

يمكن استخدام الدالة `append` للإشارة إلى أن سمة (attribute) ما يجب [إلحاقها](/docs/{{version}}/eloquent-serialization#appending-values-to-json) بكل model في الـ collection. تقبل هذه الدالة مصفوفة (array) من السمات أو سمة واحدة:

```php
$users->append('team');

$users->append(['team', 'is_admin']);
```

<a name="method-contains"></a>
#### `contains($key, $operator = null, $value = null)` {.collection-method}

يمكن استخدام الدالة `contains` لمعرفة ما إذا كانت نسخة (instance) معيّنة من الـ model موجودة في الـ collection. تقبل هذه الدالة مفتاحًا أساسيًا (primary key) أو نسخة من الـ model:

```php
$users->contains(1);

$users->contains(User::find(1));
```

<a name="method-diff"></a>
#### `diff($items)` {.collection-method}

تُرجع الدالة `diff` جميع الـ models غير الموجودة في الـ collection المعطى:

```php
use App\Models\User;

$users = $users->diff(User::whereIn('id', [1, 2, 3])->get());
```

<a name="method-except"></a>
#### `except($keys)` {.collection-method}

تُرجع الدالة `except` جميع الـ models التي لا تحمل المفاتيح الأساسية (primary key) المعطاة:

```php
$users = $users->except([1, 2, 3]);
```

<a name="method-find"></a>
#### `find($key)` {.collection-method}

تُرجع الدالة `find` الـ model الذي يطابق مفتاحه الأساسي (primary key) المفتاحَ المعطى. وإذا كانت `$key` نسخة (instance) من model، فستحاول `find` إرجاع model يطابق المفتاح الأساسي. وإذا كانت `$key` مصفوفة (array) مفاتيح، فستُرجع `find` جميع الـ models التي يقع مفتاحها الأساسي في المصفوفة المعطاة:

```php
$users = User::all();

$user = $users->find(1);
```

<a name="method-find-or-fail"></a>
#### `findOrFail($key)` {.collection-method}

تُرجع الدالة `findOrFail` الـ model الذي يطابق مفتاحه الأساسي (primary key) المفتاحَ المعطى، أو ترمي الاستثناء `Illuminate\Database\Eloquent\ModelNotFoundException` إذا تعذّر العثور على model مطابق في الـ collection:

```php
$users = User::all();

$user = $users->findOrFail(1);
```

<a name="method-fresh"></a>
#### `fresh($with = [])` {.collection-method}

تجلب الدالة `fresh` من قاعدة البيانات نسخة (instance) حديثة من كل model في الـ collection. وإضافة إلى ذلك، تُحمَّل أي علاقات (relationship) محددة بأسلوب eager:

```php
$users = $users->fresh();

$users = $users->fresh('comments');
```

<a name="method-intersect"></a>
#### `intersect($items)` {.collection-method}

تُرجع الدالة `intersect` جميع الـ models الموجودة أيضًا في الـ collection المعطى:

```php
use App\Models\User;

$users = $users->intersect(User::whereIn('id', [1, 2, 3])->get());
```

<a name="method-load"></a>
#### `load($relations)` {.collection-method}

تحمّل الدالة `load` العلاقات (relationship) المعطاة بأسلوب eager لجميع الـ models في الـ collection:

```php
$users->load(['comments', 'posts']);

$users->load('comments.author');

$users->load(['comments', 'posts' => fn ($query) => $query->where('active', 1)]);
```

<a name="method-loadMissing"></a>
#### `loadMissing($relations)` {.collection-method}

تحمّل الدالة `loadMissing` العلاقات (relationship) المعطاة بأسلوب eager لجميع الـ models في الـ collection إذا لم تكن العلاقات محمّلة بالفعل:

```php
$users->loadMissing(['comments', 'posts']);

$users->loadMissing('comments.author');

$users->loadMissing(['comments', 'posts' => fn ($query) => $query->where('active', 1)]);
```

<a name="method-modelKeys"></a>
#### `modelKeys()` {.collection-method}

تُرجع الدالة `modelKeys` المفاتيح الأساسية (primary key) لجميع الـ models في الـ collection:

```php
$users->modelKeys();

// [1, 2, 3, 4, 5]
```

<a name="method-makeVisible"></a>
#### `makeVisible($attributes)` {.collection-method}

تجعل الدالة `makeVisible` السمات (attribute) التي تكون عادةً «مخفية» [مرئية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) في كل model من الـ collection:

```php
$users = $users->makeVisible(['address', 'phone_number']);
```

<a name="method-makeHidden"></a>
#### `makeHidden($attributes)` {.collection-method}

[تُخفي](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) الدالة `makeHidden` السمات (attribute) التي تكون عادةً «مرئية» في كل model من الـ collection:

```php
$users = $users->makeHidden(['address', 'phone_number']);
```

<a name="method-mergeVisible"></a>
#### `mergeVisible($attributes)` {.collection-method}

تجعل الدالة `mergeVisible` [سمات (attribute) إضافية مرئية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) مع الإبقاء على السمات المرئية الحالية:

```php
$users = $users->mergeVisible(['middle_name']);
```

<a name="method-mergeHidden"></a>
#### `mergeHidden($attributes)` {.collection-method}

تُخفي الدالة `mergeHidden` [سمات (attribute) إضافية](/docs/{{version}}/eloquent-serialization#hiding-attributes-from-json) مع الإبقاء على السمات المخفية الحالية:

```php
$users = $users->mergeHidden(['last_login_at']);
```

<a name="method-only"></a>
#### `only($keys)` {.collection-method}

تُرجع الدالة `only` جميع الـ models التي تحمل المفاتيح الأساسية (primary key) المعطاة:

```php
$users = $users->only([1, 2, 3]);
```

<a name="method-partition"></a>
#### `partition` {.collection-method}

تُرجع الدالة `partition` نسخة (instance) من `Illuminate\Support\Collection` تحتوي على نسخ من الـ collections من النوع `Illuminate\Database\Eloquent\Collection`:

```php
$partition = $users->partition(fn ($user) => $user->age > 18);

dump($partition::class);    // Illuminate\Support\Collection
dump($partition[0]::class); // Illuminate\Database\Eloquent\Collection
dump($partition[1]::class); // Illuminate\Database\Eloquent\Collection
```

<a name="method-setAppends"></a>
#### `setAppends($attributes)` {.collection-method}

تتجاوز (override) الدالة `setAppends` مؤقتًا جميع [السمات (attribute) الملحقة](/docs/{{version}}/eloquent-serialization#appending-values-to-json) في كل model من الـ collection:

```php
$users = $users->setAppends(['is_admin']);
```

<a name="method-setVisible"></a>
#### `setVisible($attributes)` {.collection-method}

تتجاوز (override) الدالة `setVisible` [مؤقتًا](/docs/{{version}}/eloquent-serialization#temporarily-modifying-attribute-visibility) جميع السمات (attribute) المرئية في كل model من الـ collection:

```php
$users = $users->setVisible(['id', 'name']);
```

<a name="method-setHidden"></a>
#### `setHidden($attributes)` {.collection-method}

تتجاوز (override) الدالة `setHidden` [مؤقتًا](/docs/{{version}}/eloquent-serialization#temporarily-modifying-attribute-visibility) جميع السمات (attribute) المخفية في كل model من الـ collection:

```php
$users = $users->setHidden(['email', 'password', 'remember_token']);
```

<a name="method-toquery"></a>
#### `toQuery()` {.collection-method}

تُرجع الدالة `toQuery` نسخة (instance) من الـ Eloquent query builder تحتوي على قيد `whereIn` على المفاتيح الأساسية (primary key) للـ models في الـ collection:

```php
use App\Models\User;

$users = User::where('status', 'VIP')->get();

$users->toQuery()->update([
    'status' => 'Administrator',
]);
```

<a name="method-unique"></a>
#### `unique($key = null, $strict = false)` {.collection-method}

تُرجع الدالة `unique` جميع الـ models الفريدة في الـ collection. وتُزال أي models يطابق مفتاحها الأساسي (primary key) مفتاحَ model آخر في الـ collection:

```php
$users = $users->unique();
```

<a name="method-withoutAppends"></a>
#### `withoutAppends()` {.collection-method}

تزيل الدالة `withoutAppends` مؤقتًا جميع [السمات (attribute) الملحقة](/docs/{{version}}/eloquent-serialization#appending-values-to-json) من كل model في الـ collection:

```php
$users = $users->withoutAppends();
```

<a name="custom-collections"></a>
## الـ collections المخصصة

إذا أردت استخدام كائن `Collection` مخصص عند التعامل مع model معيّن، يمكنك إضافة سمة PHP `CollectedBy` إلى الـ model:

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

وبدلًا من ذلك، يمكنك تعريف الدالة `newCollection` في الـ model:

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

وبعد تعريف الدالة `newCollection` أو إضافة سمة PHP `CollectedBy` إلى الـ model، ستحصل على نسخة (instance) من الـ collection المخصص في أي وقت كان Eloquent سيُرجع فيه عادةً نسخة من `Illuminate\Database\Eloquent\Collection`.

وإذا أردت استخدام collection مخصص لكل model في تطبيقك، فعرّف الدالة `newCollection` في صنف (class) الـ model الأساسي الذي ترثه جميع الـ models في تطبيقك.
