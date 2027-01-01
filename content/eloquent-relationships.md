# Eloquent: العلاقات

- [مقدمة](#introduction)
- [تعريف العلاقات](#defining-relationships)
    - [علاقة One to One / Has One](#one-to-one)
    - [علاقة One to Many / Has Many](#one-to-many)
    - [علاقة One to Many (عكسية) / Belongs To](#one-to-many-inverse)
    - [علاقة Has One of Many](#has-one-of-many)
    - [علاقة Has One Through](#has-one-through)
    - [علاقة Has Many Through](#has-many-through)
- [العلاقات المقيّدة بـ scope](#scoped-relationships)
- [علاقات Many to Many](#many-to-many)
    - [جلب أعمدة الجدول الوسيط](#retrieving-intermediate-table-columns)
    - [تصفية الـ queries عبر أعمدة الجدول الوسيط](#filtering-queries-via-intermediate-table-columns)
    - [ترتيب الـ queries عبر أعمدة الجدول الوسيط](#ordering-queries-via-intermediate-table-columns)
    - [تعريف models مخصصة للجدول الوسيط](#defining-custom-intermediate-table-models)
        - [عمل hydrate تلقائي لعلاقات pivot](#automatically-hydrating-pivot-relationships)
- [علاقات Polymorphic](#polymorphic-relationships)
    - [علاقة One to One (Polymorphic)](#one-to-one-polymorphic-relations)
    - [علاقة One to Many (Polymorphic)](#one-to-many-polymorphic-relations)
    - [علاقة One of Many (Polymorphic)](#one-of-many-polymorphic-relations)
    - [علاقة Many to Many (Polymorphic)](#many-to-many-polymorphic-relations)
    - [الأنواع المخصصة في علاقات Polymorphic](#custom-polymorphic-types)
- [العلاقات الديناميكية](#dynamic-relationships)
- [عمل query عن العلاقات](#querying-relations)
    - [دوال العلاقات مقابل الخصائص الديناميكية](#relationship-methods-vs-dynamic-properties)
    - [عمل query عن وجود العلاقة](#querying-relationship-existence)
    - [عمل query عن غياب العلاقة](#querying-relationship-absence)
    - [عمل query عن علاقات Morph To](#querying-morph-to-relationships)
- [تجميع بيانات الـ models المرتبطة](#aggregating-related-models)
    - [عدّ الـ models المرتبطة](#counting-related-models)
    - [دوال التجميع الأخرى](#other-aggregate-functions)
    - [عدّ الـ models المرتبطة في علاقات Morph To](#counting-related-models-on-morph-to-relationships)
- [الـ eager loading](#eager-loading)
    - [تقييد الـ eager loading](#constraining-eager-loads)
    - [الـ lazy eager loading](#lazy-eager-loading)
    - [الـ eager loading التلقائي](#automatic-eager-loading)
    - [منع الـ lazy loading](#preventing-lazy-loading)
- [إدراج الـ models المرتبطة وتحديثها](#inserting-and-updating-related-models)
    - [الدالة `save`](#the-save-method)
    - [الدالة `create`](#the-create-method)
    - [علاقات Belongs To](#updating-belongs-to-relationships)
    - [علاقات Many to Many](#updating-many-to-many-relationships)
- [تحديث الطوابع الزمنية للـ models الأب](#touching-parent-timestamps)

<a name="introduction"></a>
## مقدمة

غالبًا ما ترتبط جداول قاعدة البيانات ببعضها. فمثلًا، قد يحتوي منشور في مدونة على تعليقات كثيرة، وقد يرتبط الطلب بالمستخدم الذي أنشأه. يجعل Eloquent إدارة هذه العلاقات (relationship) والتعامل معها أمرًا سهلًا، ويدعم مجموعة من العلاقات الشائعة:

<div class="content-list" markdown="1">

- [One to One](#one-to-one)
- [One to Many](#one-to-many)
- [Many to Many](#many-to-many)
- [Has One Through](#has-one-through)
- [Has Many Through](#has-many-through)
- [One to One (Polymorphic)](#one-to-one-polymorphic-relations)
- [One to Many (Polymorphic)](#one-to-many-polymorphic-relations)
- [Many to Many (Polymorphic)](#many-to-many-polymorphic-relations)

</div>

<a name="defining-relationships"></a>
## تعريف العلاقات

تُعرَّف علاقات (relationship) Eloquent على أنها دوال الصنف (method) داخل أصناف (class) الـ models في Eloquent. وبما أن العلاقات تعمل أيضًا كـ[query builders](/docs/{{version}}/queries) قوية، فإن تعريفها على شكل دوال الصنف يمنحك تسلسل استدعاءات (method chaining) وقدرات قوية في بناء الـ queries. فمثلًا، يمكننا إضافة قيود (constraint) أخرى إلى الـ query الخاص بعلاقة `posts` هذه عبر تسلسل الاستدعاءات:

```php
$user->posts()->where('active', 1)->get();
```

لكن قبل التعمق في استخدام العلاقات، لنتعلم كيف نعرّف كل نوع من العلاقات التي يدعمها Eloquent.

<a name="one-to-one"></a>
### علاقة One to One / Has One

علاقة One to One هي نوع أساسي جدًا من علاقات (relationship) قاعدة البيانات. فمثلًا، قد يرتبط الـ model `User` بـ model `Phone` واحد. لتعريف هذه العلاقة، سنضع دالة باسم `phone` في الـ model `User`. ينبغي أن تستدعي الدالة `phone` الدالة `hasOne` وأن تُرجع نتيجتها. تتوفر الدالة `hasOne` للـ model عبر الصنف الأساسي `Illuminate\Database\Eloquent\Model`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class User extends Model
{
    /**
     * Get the phone associated with the user.
     */
    public function phone(): HasOne
    {
        return $this->hasOne(Phone::class);
    }
}
```

الوسيط (argument) الأول الذي يُمرَّر إلى الدالة `hasOne` هو اسم صنف (class) الـ model المرتبط. وبعد تعريف العلاقة، يمكننا جلب السجل المرتبط باستخدام الخصائص الديناميكية (dynamic properties) في Eloquent. تتيح لك الخصائص الديناميكية الوصول إلى العلاقات كما لو كانت خصائص معرّفة في الـ model:

```php
$phone = User::find(1)->phone;
```

يحدّد Eloquent المفتاح الأجنبي (foreign key) للعلاقة اعتمادًا على اسم الـ model الأب (parent). في هذه الحالة، يُفترض تلقائيًا أن الـ model `Phone` يحتوي على مفتاح أجنبي اسمه `user_id`. إذا أردت تجاوز (override) هذا العرف، يمكنك تمرير وسيط ثانٍ إلى الدالة `hasOne`:

```php
return $this->hasOne(Phone::class, 'foreign_key');
```

بالإضافة إلى ذلك، يفترض Eloquent أن قيمة المفتاح الأجنبي يجب أن تطابق قيمة عمود المفتاح الأساسي (primary key) في الـ model الأب. بعبارة أخرى، سيبحث Eloquent عن قيمة العمود `id` للمستخدم في العمود `user_id` ضمن سجل `Phone`. إذا أردت أن تستخدم العلاقة قيمة مفتاح أساسي غير `id` أو غير المفتاح الأساسي للـ model، يمكنك تمرير وسيط ثالث إلى الدالة `hasOne`:

```php
return $this->hasOne(Phone::class, 'foreign_key', 'local_key');
```

<a name="one-to-one-defining-the-inverse-of-the-relationship"></a>
#### تعريف العلاقة العكسية

إذن، يمكننا الوصول إلى الـ model `Phone` من الـ model `User`. والآن لنعرّف علاقة (relationship) في الـ model `Phone` تتيح لنا الوصول إلى المستخدم الذي يملك الهاتف. يمكننا تعريف العلاقة العكسية لعلاقة `hasOne` باستخدام الدالة `belongsTo`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Phone extends Model
{
    /**
     * Get the user that owns the phone.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
```

عند استدعاء الدالة `user`، سيحاول Eloquent إيجاد model `User` تطابق قيمة `id` فيه قيمة العمود `user_id` في الـ model `Phone`.

يحدّد Eloquent اسم المفتاح الأجنبي (foreign key) بفحص اسم الدالة التي تعرّف العلاقة وإلحاق `_id` بهذا الاسم. لذلك يفترض Eloquent في هذه الحالة أن الـ model `Phone` يحتوي على عمود `user_id`. لكن إذا لم يكن المفتاح الأجنبي في الـ model `Phone` هو `user_id`، يمكنك تمرير اسم مفتاح مخصص وسيطًا (argument) ثانيًا إلى الدالة `belongsTo`:

```php
/**
 * Get the user that owns the phone.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class, 'foreign_key');
}
```

إذا كان الـ model الأب (parent) لا يستخدم `id` مفتاحًا أساسيًا (primary key)، أو أردت إيجاد الـ model المرتبط عبر عمود مختلف، فيمكنك تمرير وسيط ثالث إلى الدالة `belongsTo` تحدّد فيه المفتاح المخصص في جدول الـ model الأب:

```php
/**
 * Get the user that owns the phone.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class, 'foreign_key', 'owner_key');
}
```

<a name="one-to-many"></a>
### علاقة One to Many / Has Many

تُستخدم علاقة One to Many لتعريف العلاقات (relationship) التي يكون فيها model واحد أبًا (parent) لـ model ابن (child) واحد أو أكثر. فمثلًا، قد يحتوي منشور في مدونة على عدد لا نهائي من التعليقات. وككل علاقات Eloquent الأخرى، تُعرَّف علاقات One to Many بتعريف دالة الصنف (method) في الـ Eloquent model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Post extends Model
{
    /**
     * Get the comments for the blog post.
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }
}
```

تذكّر أن Eloquent سيحدّد تلقائيًا عمود المفتاح الأجنبي (foreign key) المناسب في الـ model `Comment`. وفق العرف، يأخذ Eloquent اسم الـ model الأب بصيغة «snake case» ويلحق به `_id`. لذلك يفترض Eloquent في هذا المثال أن عمود المفتاح الأجنبي في الـ model `Comment` هو `post_id`.

بعد تعريف العلاقة، يمكننا الوصول إلى [الـ collection](/docs/{{version}}/eloquent-collections) من التعليقات المرتبطة عبر الخاصية `comments`. تذكّر أنه بما أن Eloquent يوفّر «خصائص العلاقات الديناميكية»، يمكننا الوصول إلى العلاقات كما لو كانت معرّفة كخصائص (property) في الـ model:

```php
use App\Models\Post;

$comments = Post::find(1)->comments;

foreach ($comments as $comment) {
    // ...
}
```

وبما أن جميع العلاقات تعمل أيضًا كـ query builders، يمكنك إضافة قيود (constraint) أخرى إلى الـ query الخاص بالعلاقة باستدعاء الدالة `comments` ثم متابعة تسلسل الشروط على الـ query:

```php
$comment = Post::find(1)->comments()
    ->where('title', 'foo')
    ->first();
```

وكما في الدالة `hasOne`، يمكنك أيضًا تجاوز (override) المفتاح الأجنبي والمفتاح المحلي بتمرير وسائط (argument) إضافية إلى الدالة `hasMany`:

```php
return $this->hasMany(Comment::class, 'foreign_key');

return $this->hasMany(Comment::class, 'foreign_key', 'local_key');
```

<a name="automatically-hydrating-parent-models-on-children"></a>
#### عمل hydrate تلقائي للـ models الأب في الـ models الابن

حتى عند استخدام الـ eager loading في Eloquent، قد تظهر مشكلة الـ queries «N + 1» إذا حاولت الوصول إلى الـ model الأب (parent) من model ابن (child) أثناء التكرار على الـ models الابن:

```php
$posts = Post::with('comments')->get();

foreach ($posts as $post) {
    foreach ($post->comments as $comment) {
        echo $comment->post->title;
    }
}
```

في المثال أعلاه، ظهرت مشكلة الـ queries «N + 1» لأنه رغم تحميل التعليقات بأسلوب eager لكل model `Post`، فإن Eloquent لا يعمل hydrate للـ model الأب `Post` تلقائيًا في كل model `Comment` ابن.

إذا أردت أن يعمل Eloquent hydrate للـ models الأب تلقائيًا في الـ models الابن الخاصة بها، يمكنك استدعاء الدالة `chaperone` عند تعريف علاقة `hasMany`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Post extends Model
{
    /**
     * Get the comments for the blog post.
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class)->chaperone();
    }
}
```

أو إذا أردت تفعيل عمل hydrate تلقائي للـ model الأب وقت التشغيل (runtime) فقط، يمكنك استدعاء الدالة `chaperone` عند تحميل العلاقة (relationship) بأسلوب eager:

```php
use App\Models\Post;

$posts = Post::with([
    'comments' => fn ($comments) => $comments->chaperone(),
])->get();
```

<a name="one-to-many-inverse"></a>
### علاقة One to Many (عكسية) / Belongs To

بعد أن أصبح بإمكاننا الوصول إلى جميع تعليقات المنشور، لنعرّف علاقة (relationship) تتيح للتعليق الوصول إلى المنشور الأب (parent). لتعريف العلاقة العكسية لعلاقة `hasMany`، عرّف دالة الصنف (method) للعلاقة في الـ model الابن (child) تستدعي الدالة `belongsTo`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Comment extends Model
{
    /**
     * Get the post that owns the comment.
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }
}
```

بعد تعريف العلاقة، يمكننا جلب المنشور الأب لتعليق ما عبر الوصول إلى «خاصية (property) العلاقة الديناميكية» `post`:

```php
use App\Models\Comment;

$comment = Comment::find(1);

return $comment->post->title;
```

في المثال أعلاه، سيحاول Eloquent إيجاد model `Post` تطابق قيمة `id` فيه قيمة العمود `post_id` في الـ model `Comment`.

يحدّد Eloquent اسم المفتاح الأجنبي (foreign key) الافتراضي بفحص اسم الدالة التي تعرّف العلاقة وإلحاق `_` به متبوعًا باسم عمود المفتاح الأساسي (primary key) في الـ model الأب. لذلك يفترض Eloquent في هذا المثال أن المفتاح الأجنبي للـ model `Post` في جدول `comments` هو `post_id`.

لكن إذا كان المفتاح الأجنبي لعلاقتك لا يتبع هذه الأعراف، يمكنك تمرير اسم مفتاح أجنبي مخصص وسيطًا (argument) ثانيًا إلى الدالة `belongsTo`:

```php
/**
 * Get the post that owns the comment.
 */
public function post(): BelongsTo
{
    return $this->belongsTo(Post::class, 'foreign_key');
}
```

وإذا كان الـ model الأب لا يستخدم `id` مفتاحًا أساسيًا، أو أردت إيجاد الـ model المرتبط عبر عمود مختلف، يمكنك تمرير وسيط ثالث إلى الدالة `belongsTo` تحدّد فيه المفتاح المخصص في جدول الـ model الأب:

```php
/**
 * Get the post that owns the comment.
 */
public function post(): BelongsTo
{
    return $this->belongsTo(Post::class, 'foreign_key', 'owner_key');
}
```

<a name="default-models"></a>
#### الـ models الافتراضية

تتيح لك العلاقات `belongsTo` و`hasOne` و`hasOneThrough` و`morphOne` تعريف model افتراضي يُرجَع إذا كانت العلاقة (relationship) المعنية `null`. يُعرف هذا النمط غالبًا باسم [نمط الكائن الفارغ (Null Object pattern)](https://en.wikipedia.org/wiki/Null_Object_pattern)، ويمكنه أن يساعد في إزالة الفحوص الشرطية من شيفرتك. في المثال التالي، ستُرجع علاقة `user` model `App\Models\User` فارغًا إذا لم يكن هناك مستخدم مرتبط بالـ model `Post`:

```php
/**
 * Get the author of the post.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class)->withDefault();
}
```

لتعبئة الـ model الافتراضي بسمات (attribute)، يمكنك تمرير مصفوفة (array) أو closure إلى الدالة `withDefault`:

```php
/**
 * Get the author of the post.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class)->withDefault([
        'name' => 'Guest Author',
    ]);
}

/**
 * Get the author of the post.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class)->withDefault(function (User $user, Post $post) {
        $user->name = 'Guest Author';
    });
}
```

<a name="querying-belongs-to-relationships"></a>
#### عمل query عن علاقات Belongs To

عند عمل query عن الأبناء (children) في علاقة (relationship) «belongs to»، يمكنك بناء جملة `where` يدويًا لجلب الـ Eloquent models المطابقة:

```php
use App\Models\Post;

$posts = Post::where('user_id', $user->id)->get();
```

لكنك قد تجد أن استخدام الدالة `whereBelongsTo` أكثر راحة، إذ يحدّد تلقائيًا العلاقة والمفتاح الأجنبي (foreign key) المناسبين للـ model المعطى:

```php
$posts = Post::whereBelongsTo($user)->get();
```

يمكنك أيضًا تمرير نسخة (instance) من [collection](/docs/{{version}}/eloquent-collections) إلى الدالة `whereBelongsTo`. عندها سيجلب Laravel الـ models التي تنتمي إلى أي من الـ models الأب (parent) الموجودة في الـ collection:

```php
$users = User::where('vip', true)->get();

$posts = Post::whereBelongsTo($users)->get();
```

افتراضيًا، يحدّد Laravel العلاقة المرتبطة بالـ model المعطى اعتمادًا على اسم صنف (class) الـ model؛ لكن يمكنك تحديد اسم العلاقة يدويًا بتمريره وسيطًا (argument) ثانيًا إلى الدالة `whereBelongsTo`:

```php
$posts = Post::whereBelongsTo($user, 'author')->get();
```

<a name="has-one-of-many"></a>
### علاقة Has One of Many

أحيانًا يكون للـ model عدة models مرتبطة، لكنك تريد جلب الـ model المرتبط «الأحدث» أو «الأقدم» في العلاقة (relationship) بسهولة. فمثلًا، قد يرتبط الـ model `User` بـ models `Order` كثيرة، لكنك تريد تعريف طريقة مريحة للتعامل مع أحدث طلب أنشأه المستخدم. يمكنك تحقيق ذلك باستخدام علاقة `hasOne` مع دوال `ofMany`:

```php
/**
 * Get the user's most recent order.
 */
public function latestOrder(): HasOne
{
    return $this->hasOne(Order::class)->latestOfMany();
}
```

وبالمثل، يمكنك تعريف دالة لجلب الـ model المرتبط «الأقدم»، أي الأول، في العلاقة:

```php
/**
 * Get the user's oldest order.
 */
public function oldestOrder(): HasOne
{
    return $this->hasOne(Order::class)->oldestOfMany();
}
```

افتراضيًا، تجلب الدالتان `latestOfMany` و`oldestOfMany` الـ model المرتبط الأحدث أو الأقدم بالاعتماد على المفتاح الأساسي (primary key) للـ model، ويجب أن يكون قابلًا للترتيب. لكنك قد ترغب أحيانًا في جلب model واحد من علاقة أكبر باستخدام معيار ترتيب مختلف.

فمثلًا، باستخدام الدالة `ofMany` يمكنك جلب أغلى طلب للمستخدم. تقبل الدالة `ofMany` العمود القابل للترتيب وسيطًا (argument) أول، والدالة (function) التجميعية (`min` أو `max`) التي تُطبَّق عند عمل query عن الـ model المرتبط وسيطًا ثانيًا:

```php
/**
 * Get the user's largest order.
 */
public function largestOrder(): HasOne
{
    return $this->hasOne(Order::class)->ofMany('price', 'max');
}
```

> [!WARNING]
> بما أن PostgreSQL لا يدعم تنفيذ الدالة `MAX` على أعمدة UUID، فلا يمكن حاليًا استخدام علاقات «one-of-many» مع أعمدة UUID في PostgreSQL.

<a name="converting-many-relationships-to-has-one-relationships"></a>
#### تحويل علاقات «Many» إلى علاقات Has One

غالبًا، عند جلب model واحد باستخدام الدوال `latestOfMany` أو `oldestOfMany` أو `ofMany`، تكون قد عرّفت بالفعل علاقة (relationship) «has many» للـ model نفسه. ولتسهيل ذلك، يتيح لك Laravel تحويل هذه العلاقة بسهولة إلى علاقة «has one» باستدعاء الدالة `one` على العلاقة:

```php
/**
 * Get the user's orders.
 */
public function orders(): HasMany
{
    return $this->hasMany(Order::class);
}

/**
 * Get the user's largest order.
 */
public function largestOrder(): HasOne
{
    return $this->orders()->one()->ofMany('price', 'max');
}
```

يمكنك أيضًا استخدام الدالة `one` لتحويل علاقات `HasManyThrough` إلى علاقات `HasOneThrough`:

```php
public function latestDeployment(): HasOneThrough
{
    return $this->deployments()->one()->latestOfMany();
}
```

<a name="advanced-has-one-of-many-relationships"></a>
#### علاقات Has One of Many المتقدمة

يمكن بناء علاقات (relationship) «has one of many» أكثر تقدمًا. فمثلًا، قد يرتبط الـ model `Product` بـ models `Price` كثيرة تبقى محفوظة في النظام حتى بعد نشر أسعار جديدة. بالإضافة إلى ذلك، قد تُنشر بيانات الأسعار الجديدة للمنتج مسبقًا لتصبح سارية في تاريخ مستقبلي عبر العمود `published_at`.

وخلاصة القول، نحتاج إلى جلب أحدث سعر منشور بشرط ألا يكون تاريخ نشره في المستقبل. بالإضافة إلى ذلك، إذا كان لسعرين تاريخ النشر نفسه، فسنفضّل السعر ذا المعرّف (ID) الأكبر. ولتحقيق ذلك، يجب أن نمرّر مصفوفة (array) إلى الدالة `ofMany` تحتوي على الأعمدة القابلة للترتيب التي تحدد أحدث سعر. وبالإضافة إلى ذلك، سنمرّر closure وسيطًا (argument) ثانيًا إلى الدالة `ofMany`. سيتولى هذا الـ closure إضافة قيود (constraint) تاريخ النشر إلى الـ query الخاص بالعلاقة:

```php
/**
 * Get the current pricing for the product.
 */
public function currentPricing(): HasOne
{
    return $this->hasOne(Price::class)->ofMany([
        'published_at' => 'max',
        'id' => 'max',
    ], function (Builder $query) {
        $query->where('published_at', '<', now());
    });
}
```

<a name="has-one-through"></a>
### علاقة Has One Through

تعرّف علاقة (relationship) «has-one-through» علاقة One to One مع model آخر. لكنها تعني أن الـ model المعرِّف يمكن مطابقته مع نسخة (instance) واحدة من model آخر بالمرور _عبر_ model ثالث.

فمثلًا، في تطبيق لورشة تصليح مركبات، قد يرتبط كل model `Mechanic` بـ model `Car` واحد، وقد يرتبط كل model `Car` بـ model `Owner` واحد. ورغم أنه لا توجد علاقة مباشرة في قاعدة البيانات بين الميكانيكي والمالك، يستطيع الميكانيكي الوصول إلى المالك _عبر_ الـ model `Car`. لنلقِ نظرة على الجداول اللازمة لتعريف هذه العلاقة:

```text
mechanics
    id - integer
    name - string

cars
    id - integer
    model - string
    mechanic_id - integer

owners
    id - integer
    name - string
    car_id - integer
```

بعد أن فحصنا بنية الجداول الخاصة بالعلاقة، لنعرّف العلاقة في الـ model `Mechanic`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

class Mechanic extends Model
{
    /**
     * Get the car's owner.
     */
    public function carOwner(): HasOneThrough
    {
        return $this->hasOneThrough(Owner::class, Car::class);
    }
}
```

الوسيط (argument) الأول الذي يُمرَّر إلى الدالة `hasOneThrough` هو اسم الـ model النهائي الذي نريد الوصول إليه، أما الوسيط الثاني فهو اسم الـ model الوسيط.

أو، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع الـ models المشاركة في العلاقة، فيمكنك تعريف علاقة «has-one-through» بأسلوب سلس (fluent) باستدعاء الدالة `through` وتمرير أسماء تلك العلاقات. فمثلًا، إذا كان في الـ model `Mechanic` علاقة `cars` وفي الـ model `Car` علاقة `owner`، فيمكنك تعريف علاقة «has-one-through» تربط الميكانيكي بالمالك على النحو التالي:

```php
// String based syntax...
return $this->through('cars')->has('owner');

// Dynamic syntax...
return $this->throughCars()->hasOwner();
```

<a name="has-one-through-key-conventions"></a>
#### أعراف المفاتيح

تُستخدم أعراف المفاتيح الأجنبية (foreign key) المعتادة في Eloquent عند تنفيذ الـ queries الخاصة بالعلاقة (relationship). إذا أردت تخصيص مفاتيح العلاقة، يمكنك تمريرها وسيطين (argument) ثالثًا ورابعًا إلى الدالة `hasOneThrough`. الوسيط الثالث هو اسم المفتاح الأجنبي في الـ model الوسيط، والوسيط الرابع هو اسم المفتاح الأجنبي في الـ model النهائي. أما الوسيط الخامس فهو المفتاح المحلي، والوسيط السادس هو المفتاح المحلي للـ model الوسيط:

```php
class Mechanic extends Model
{
    /**
     * Get the car's owner.
     */
    public function carOwner(): HasOneThrough
    {
        return $this->hasOneThrough(
            Owner::class,
            Car::class,
            'mechanic_id', // Foreign key on the cars table...
            'car_id', // Foreign key on the owners table...
            'id', // Local key on the mechanics table...
            'id' // Local key on the cars table...
        );
    }
}
```

أو، كما ورد سابقًا، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع الـ models المشاركة في العلاقة، فيمكنك تعريف علاقة «has-one-through» بأسلوب سلس (fluent) باستدعاء الدالة `through` وتمرير أسماء تلك العلاقات. يتميز هذا الأسلوب بإعادة استخدام أعراف المفاتيح المعرّفة أصلًا في العلاقات الموجودة:

```php
// String based syntax...
return $this->through('cars')->has('owner');

// Dynamic syntax...
return $this->throughCars()->hasOwner();
```

<a name="has-many-through"></a>
### علاقة Has Many Through

توفّر علاقة «has-many-through» طريقة مريحة للوصول إلى علاقات (relationship) بعيدة عبر علاقة وسيطة. فمثلًا، لنفترض أننا نبني منصة نشر مثل [Laravel Cloud](https://cloud.laravel.com). قد يصل الـ model `Application` إلى models `Deployment` كثيرة عبر model وسيط هو `Environment`. وباستخدام هذا المثال، يمكنك بسهولة جمع جميع عمليات النشر لتطبيق معيّن. لنلقِ نظرة على الجداول اللازمة لتعريف هذه العلاقة:

```text
applications
    id - integer
    name - string

environments
    id - integer
    application_id - integer
    name - string

deployments
    id - integer
    environment_id - integer
    commit_hash - string
```

بعد أن فحصنا بنية الجداول الخاصة بالعلاقة، لنعرّف العلاقة في الـ model `Application`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Application extends Model
{
    /**
     * Get all of the deployments for the application.
     */
    public function deployments(): HasManyThrough
    {
        return $this->hasManyThrough(Deployment::class, Environment::class);
    }
}
```

الوسيط (argument) الأول الذي يُمرَّر إلى الدالة `hasManyThrough` هو اسم الـ model النهائي الذي نريد الوصول إليه، أما الوسيط الثاني فهو اسم الـ model الوسيط.

أو، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع الـ models المشاركة في العلاقة، فيمكنك تعريف علاقة «has-many-through» بأسلوب سلس (fluent) باستدعاء الدالة `through` وتمرير أسماء تلك العلاقات. فمثلًا، إذا كان في الـ model `Application` علاقة `environments` وفي الـ model `Environment` علاقة `deployments`، فيمكنك تعريف علاقة «has-many-through» تربط التطبيق بعمليات النشر على النحو التالي:

```php
// String based syntax...
return $this->through('environments')->has('deployments');

// Dynamic syntax...
return $this->throughEnvironments()->hasDeployments();
```

مع أن جدول الـ model `Deployment` لا يحتوي على عمود `application_id`، فإن علاقة `hasManyThrough` تتيح الوصول إلى عمليات نشر التطبيق عبر `$application->deployments`. ولجلب هذه الـ models، يفحص Eloquent عمود `application_id` في جدول الـ model الوسيط `Environment`. وبعد إيجاد معرّفات البيئات المعنية، تُستخدم هذه المعرّفات لعمل query عن جدول الـ model `Deployment`.

<a name="has-many-through-key-conventions"></a>
#### أعراف المفاتيح

تُستخدم أعراف المفاتيح الأجنبية (foreign key) المعتادة في Eloquent عند تنفيذ الـ queries الخاصة بالعلاقة (relationship). إذا أردت تخصيص مفاتيح العلاقة، يمكنك تمريرها وسيطين (argument) ثالثًا ورابعًا إلى الدالة `hasManyThrough`. الوسيط الثالث هو اسم المفتاح الأجنبي في الـ model الوسيط، والوسيط الرابع هو اسم المفتاح الأجنبي في الـ model النهائي. أما الوسيط الخامس فهو المفتاح المحلي، والوسيط السادس هو المفتاح المحلي للـ model الوسيط:

```php
class Application extends Model
{
    public function deployments(): HasManyThrough
    {
        return $this->hasManyThrough(
            Deployment::class,
            Environment::class,
            'application_id', // Foreign key on the environments table...
            'environment_id', // Foreign key on the deployments table...
            'id', // Local key on the applications table...
            'id' // Local key on the environments table...
        );
    }
}
```

أو، كما ورد سابقًا، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع الـ models المشاركة في العلاقة، فيمكنك تعريف علاقة «has-many-through» بأسلوب سلس (fluent) باستدعاء الدالة `through` وتمرير أسماء تلك العلاقات. يتميز هذا الأسلوب بإعادة استخدام أعراف المفاتيح المعرّفة أصلًا في العلاقات الموجودة:

```php
// String based syntax...
return $this->through('environments')->has('deployments');

// Dynamic syntax...
return $this->throughEnvironments()->hasDeployments();
```

<a name="scoped-relationships"></a>
### العلاقات المقيّدة بـ scope

من الشائع أن تضاف إلى الـ models دوال الصنف (method) إضافية تقيّد العلاقات (relationship). فمثلًا، قد تضيف دالة `featuredPosts` إلى الـ model `User` تقيّد علاقة `posts` الأعم بقيد `where` إضافي:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Model
{
    /**
     * Get the user's posts.
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class)->latest();
    }

    /**
     * Get the user's featured posts.
     */
    public function featuredPosts(): HasMany
    {
        return $this->posts()->where('featured', true);
    }
}
```

لكن إذا حاولت إنشاء model عبر الدالة `featuredPosts`، فلن تُضبط السمة `featured` فيه على `true`. وإذا أردت إنشاء models عبر دوال العلاقات مع تحديد السمات (attribute) التي ينبغي إضافتها إلى جميع الـ models المنشأة عبر تلك العلاقة، فيمكنك استخدام الدالة `withAttributes` عند بناء الـ query الخاص بالعلاقة:

```php
/**
 * Get the user's featured posts.
 */
public function featuredPosts(): HasMany
{
    return $this->posts()->withAttributes(['featured' => true]);
}
```

تضيف الدالة `withAttributes` شروط `where` إلى الـ query باستخدام السمات المعطاة، كما تضيف السمات المعطاة إلى أي models تُنشأ عبر دالة العلاقة:

```php
$post = $user->featuredPosts()->create(['title' => 'Featured Post']);

$post->featured; // true
```

ولتوجيه الدالة `withAttributes` إلى ألا تضيف شروط `where` إلى الـ query، يمكنك ضبط الوسيط (argument) `asConditions` على `false`:

```php
return $this->posts()->withAttributes(['featured' => true], asConditions: false);
```

<a name="many-to-many"></a>
## علاقات Many to Many

علاقات (relationship) Many to Many أكثر تعقيدًا قليلًا من علاقتي `hasOne` و`hasMany`. ومثال عليها مستخدم له أدوار كثيرة، وهذه الأدوار يشترك فيها مستخدمون آخرون في التطبيق. فمثلًا، قد يُسنَد إلى مستخدم دورا «Author» و«Editor»؛ لكن يمكن أيضًا إسناد هذين الدورين إلى مستخدمين آخرين. أي أن للمستخدم أدوارًا كثيرة، وللدور مستخدمين كثيرين.

<a name="many-to-many-table-structure"></a>
#### بنية الجداول

لتعريف هذه العلاقة (relationship)، نحتاج إلى ثلاثة جداول في قاعدة البيانات: `users` و`roles` و`role_user`. يُشتق اسم جدول `role_user` من الترتيب الأبجدي لأسماء الـ models المرتبطة، ويحتوي على العمودين `user_id` و`role_id`. يُستخدم هذا الجدول كجدول وسيط يربط المستخدمين بالأدوار.

تذكّر أنه بما أن الدور قد ينتمي إلى مستخدمين كثيرين، فلا يمكننا ببساطة وضع عمود `user_id` في جدول `roles`، لأن ذلك يعني أن الدور لا ينتمي إلا إلى مستخدم واحد. ولدعم إسناد الأدوار إلى عدة مستخدمين، نحتاج إلى جدول `role_user`. يمكننا تلخيص بنية جداول العلاقة على النحو التالي:

```text
users
    id - integer
    name - string

roles
    id - integer
    name - string

role_user
    user_id - integer
    role_id - integer
```

<a name="many-to-many-model-structure"></a>
#### بنية الـ model

تُعرَّف علاقات (relationship) Many to Many بكتابة دالة تُرجع نتيجة الدالة `belongsToMany`. يوفّر الصنف الأساسي `Illuminate\Database\Eloquent\Model` الدالة `belongsToMany`، وتستخدمها جميع الـ Eloquent models في تطبيقك. فمثلًا، لنعرّف الدالة `roles` في الـ model `User`. الوسيط (argument) الأول الذي يُمرَّر إلى هذه الدالة هو اسم صنف (class) الـ model المرتبط:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Model
{
    /**
     * The roles that belong to the user.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class);
    }
}
```

بعد تعريف العلاقة، يمكنك الوصول إلى أدوار المستخدم عبر خاصية (property) العلاقة الديناميكية `roles`:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->roles as $role) {
    // ...
}
```

وبما أن جميع العلاقات تعمل أيضًا كـ query builders، يمكنك إضافة قيود (constraint) أخرى إلى الـ query الخاص بالعلاقة باستدعاء الدالة `roles` ثم متابعة تسلسل الشروط على الـ query:

```php
$roles = User::find(1)->roles()->orderBy('name')->get();
```

لتحديد اسم الجدول الوسيط للعلاقة، يضم Eloquent اسمَي الـ models المرتبطة بترتيب أبجدي. لكن يمكنك تجاوز (override) هذا العرف بتمرير وسيط ثانٍ إلى الدالة `belongsToMany`:

```php
return $this->belongsToMany(Role::class, 'role_user');
```

بالإضافة إلى تخصيص اسم الجدول الوسيط، يمكنك أيضًا تخصيص أسماء أعمدة المفاتيح في الجدول بتمرير وسائط إضافية إلى الدالة `belongsToMany`. الوسيط الثالث هو اسم المفتاح الأجنبي (foreign key) للـ model الذي تعرّف العلاقة فيه، والوسيط الرابع هو اسم المفتاح الأجنبي للـ model الذي تربط به:

```php
return $this->belongsToMany(Role::class, 'role_user', 'user_id', 'role_id');
```

<a name="many-to-many-defining-the-inverse-of-the-relationship"></a>
#### تعريف العلاقة العكسية

لتعريف «العكس» في علاقة (relationship) Many to Many، عرّف دالة في الـ model المرتبط تُرجع هي أيضًا نتيجة الدالة `belongsToMany`. ولإكمال مثال المستخدم والدور، لنعرّف الدالة `users` في الـ model `Role`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    /**
     * The users that belong to the role.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class);
    }
}
```

كما ترى، تُعرَّف العلاقة بالطريقة نفسها تمامًا كما في نظيرتها في الـ model `User`، باستثناء الإشارة إلى الـ model `App\Models\User`. وبما أننا نعيد استخدام الدالة `belongsToMany`، فإن جميع خيارات تخصيص الجداول والمفاتيح المعتادة متاحة عند تعريف «عكس» علاقات Many to Many.

<a name="retrieving-intermediate-table-columns"></a>
### جلب أعمدة الجدول الوسيط

كما تعلمت سابقًا، يتطلب التعامل مع علاقات (relationship) Many to Many وجود جدول وسيط. ويوفّر Eloquent طرقًا مفيدة جدًا للتعامل مع هذا الجدول. فمثلًا، لنفترض أن الـ model `User` يرتبط بـ models `Role` كثيرة. بعد الوصول إلى هذه العلاقة، يمكننا الوصول إلى الجدول الوسيط عبر السمة `pivot` في الـ models:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->roles as $role) {
    echo $role->pivot->created_at;
}
```

لاحظ أن كل model `Role` نجلبه تُسنَد إليه تلقائيًا سمة `pivot`. تحتوي هذه السمة (attribute) على model يمثّل الجدول الوسيط.

افتراضيًا، لا توجد في الـ model `pivot` سوى مفاتيح الـ models. إذا كان جدولك الوسيط يحتوي على سمات إضافية، فيجب تحديدها عند تعريف العلاقة:

```php
return $this->belongsToMany(Role::class)->withPivot('active', 'created_by');
```

إذا أردت أن يحتوي جدولك الوسيط على الطابعين الزمنيين `created_at` و`updated_at` بحيث يحدّثهما Eloquent تلقائيًا، فاستدعِ الدالة `withTimestamps` عند تعريف العلاقة:

```php
return $this->belongsToMany(Role::class)->withTimestamps();
```

> [!WARNING]
> يجب أن تحتوي الجداول الوسيطة التي تستخدم الطوابع الزمنية التي يحدّثها Eloquent تلقائيًا على العمودين `created_at` و`updated_at` معًا.

<a name="customizing-the-pivot-attribute-name"></a>
#### تخصيص اسم السمة `pivot`

كما ذُكر سابقًا، يمكن الوصول إلى سمات (attribute) الجدول الوسيط في الـ models عبر السمة `pivot`. لكن يمكنك تخصيص اسم هذه السمة ليعكس بشكل أفضل غرضها في تطبيقك.

فمثلًا، إذا كان تطبيقك يحتوي على مستخدمين يمكنهم الاشتراك في برامج بودكاست، فمن المرجح أن بين المستخدمين وبرامج البودكاست علاقة (relationship) Many to Many. في هذه الحالة، قد ترغب في إعادة تسمية سمة الجدول الوسيط إلى `subscription` بدلًا من `pivot`. يمكنك فعل ذلك باستخدام الدالة `as` عند تعريف العلاقة:

```php
return $this->belongsToMany(Podcast::class)
    ->as('subscription')
    ->withTimestamps();
```

بعد تحديد اسم سمة الجدول الوسيط المخصص، يمكنك الوصول إلى بيانات الجدول الوسيط باستخدام الاسم المخصص:

```php
$users = User::with('podcasts')->get();

foreach ($users->flatMap->podcasts as $podcast) {
    echo $podcast->subscription->created_at;
}
```

<a name="filtering-queries-via-intermediate-table-columns"></a>
### تصفية الـ queries عبر أعمدة الجدول الوسيط

يمكنك أيضًا تصفية النتائج التي تُرجعها الـ queries الخاصة بعلاقة `belongsToMany` باستخدام الدوال `wherePivot` و`wherePivotIn` و`wherePivotNotIn` و`wherePivotBetween` و`wherePivotNotBetween` و`wherePivotNull` و`wherePivotNotNull` عند تعريف العلاقة (relationship):

```php
return $this->belongsToMany(Role::class)
    ->wherePivot('approved', 1);

return $this->belongsToMany(Role::class)
    ->wherePivotIn('priority', [1, 2]);

return $this->belongsToMany(Role::class)
    ->wherePivotNotIn('priority', [1, 2]);

return $this->belongsToMany(Podcast::class)
    ->as('subscriptions')
    ->wherePivotBetween('created_at', ['2020-01-01 00:00:00', '2020-12-31 00:00:00']);

return $this->belongsToMany(Podcast::class)
    ->as('subscriptions')
    ->wherePivotNotBetween('created_at', ['2020-01-01 00:00:00', '2020-12-31 00:00:00']);

return $this->belongsToMany(Podcast::class)
    ->as('subscriptions')
    ->wherePivotNull('expired_at');

return $this->belongsToMany(Podcast::class)
    ->as('subscriptions')
    ->wherePivotNotNull('expired_at');
```

> [!NOTE]
> عند التصفية بقيمة pivot تأتي من مدخلات المستخدم، يجب أن تحدّد معامل المقارنة (operator) صراحةً دائمًا: `->wherePivot('invite_code', '=', $code)`.

تضيف الدالة `wherePivot` قيد `where` إلى الـ query، لكنها لا تضيف القيمة المحددة عند إنشاء models جديدة عبر العلاقة المعرّفة. إذا كنت تحتاج إلى عمل query وإنشاء العلاقات بقيمة pivot معيّنة في آن واحد، فيمكنك استخدام الدالة `withPivotValue`:

```php
return $this->belongsToMany(Role::class)
    ->withPivotValue('approved', 1);
```

<a name="ordering-queries-via-intermediate-table-columns"></a>
### ترتيب الـ queries عبر أعمدة الجدول الوسيط

يمكنك ترتيب النتائج التي تُرجعها الـ queries الخاصة بعلاقة `belongsToMany` باستخدام الدالتين `orderByPivot` و`orderByPivotDesc`. في المثال التالي، سنجلب جميع أحدث الشارات للمستخدم:

```php
return $this->belongsToMany(Badge::class)
    ->where('rank', 'gold')
    ->orderByPivotDesc('created_at');
```

<a name="defining-custom-intermediate-table-models"></a>
### تعريف models مخصصة للجدول الوسيط

إذا أردت تعريف model مخصص يمثّل الجدول الوسيط في علاقة (relationship) Many to Many، يمكنك استدعاء الدالة `using` عند تعريف العلاقة. تتيح لك الـ pivot models المخصصة تعريف سلوك إضافي في الـ pivot model، مثل دوال الصنف (method) والـ casts.

ينبغي أن توسّع الـ pivot models المخصصة لعلاقات Many to Many الصنف `Illuminate\Database\Eloquent\Relations\Pivot`، بينما ينبغي أن توسّع الـ pivot models المخصصة لعلاقات Many to Many (Polymorphic) الصنف `Illuminate\Database\Eloquent\Relations\MorphPivot`. فمثلًا، يمكننا تعريف model `Role` يستخدم pivot model مخصصًا باسم `RoleUser`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Role extends Model
{
    /**
     * The users that belong to the role.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->using(RoleUser::class);
    }
}
```

عند تعريف الـ model `RoleUser`، ينبغي أن توسّع الصنف `Illuminate\Database\Eloquent\Relations\Pivot`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class RoleUser extends Pivot
{
    // ...
}
```

> [!WARNING]
> لا يمكن للـ pivot models استخدام الـ trait `SoftDeletes`. إذا احتجت إلى الـ soft delete لسجلات pivot، ففكّر في تحويل الـ pivot model إلى Eloquent model فعلي.

<a name="custom-pivot-models-and-incrementing-ids"></a>
#### الـ pivot models المخصصة والمعرّفات المتزايدة

إذا عرّفت علاقة (relationship) Many to Many تستخدم pivot model مخصصًا، وكان للـ pivot model هذا مفتاح أساسي (primary key) متزايد تلقائيًا، فتأكد من أن صنف (class) الـ pivot model المخصص يستخدم سمة (attribute) PHP باسم `Table` مع ضبط `incrementing` على `true`:

```php
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Relations\Pivot;

#[Table(incrementing: true)]
class RoleUser extends Pivot
{
    // ...
}
```

<a name="automatically-hydrating-pivot-relationships"></a>
#### عمل hydrate تلقائي لعلاقات pivot

عندما يعرّف pivot model مخصص علاقات `belongsTo` للـ model المعرِّف والـ model المرتبط، يمكنك استدعاء `chaperone` لعمل hydrate لهذه العلاقات (relationship) تلقائيًا في كل pivot model. يتجنب ذلك queries إضافية عند الوصول إلى الـ models عبر pivot:

```php
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\Pivot;

class RoleUser extends Pivot
{
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

class Role extends Model
{
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->using(RoleUser::class)
            ->chaperone();
    }
}
```

سيحاول Eloquent استنتاج أسماء علاقات pivot. وإذا كان الـ pivot model لديك يستخدم أسماء غير معتادة، فمرّر اسمَي العلاقتين المعرِّفة والمرتبطة إلى `chaperone`:

```php
return $this->belongsToMany(User::class)
    ->using(RoleUser::class)
    ->chaperone(declaring: 'role', related: 'user');
```

<a name="polymorphic-relationships"></a>
## علاقات Polymorphic

تتيح علاقة (relationship) polymorphic للـ model الابن (child) أن ينتمي إلى أكثر من نوع (type) من الـ models عبر ارتباط واحد. فمثلًا، تخيّل أنك تبني تطبيقًا يتيح للمستخدمين مشاركة منشورات المدونة ومقاطع الفيديو. في مثل هذا التطبيق، قد ينتمي model `Comment` إلى الـ models `Post` و`Video` معًا.

<a name="one-to-one-polymorphic-relations"></a>
### علاقة One to One (Polymorphic)

<a name="one-to-one-polymorphic-table-structure"></a>
#### بنية الجداول

علاقة (relationship) One to One (Polymorphic) تشبه علاقة One to One المعتادة؛ لكن الـ model الابن (child) يمكنه أن ينتمي إلى أكثر من نوع (type) من الـ models عبر ارتباط واحد. فمثلًا، قد يشترك منشور المدونة `Post` والمستخدم `User` في علاقة polymorphic مع model `Image`. يتيح لك استخدام علاقة One to One (Polymorphic) أن يكون لديك جدول واحد للصور الفريدة يمكن ربطها بالمنشورات والمستخدمين. لنفحص أولًا بنية الجداول:

```text
posts
    id - integer
    name - string

users
    id - integer
    name - string

images
    id - integer
    url - string
    imageable_type - string
    imageable_id - integer
```

لاحظ العمودين `imageable_id` و`imageable_type` في جدول `images`. يحتوي العمود `imageable_id` على قيمة معرّف (ID) المنشور أو المستخدم، بينما يحتوي العمود `imageable_type` على اسم صنف (class) الـ model الأب (parent). يستخدم Eloquent العمود `imageable_type` لتحديد «نوع» الـ model الأب الذي سيُرجَع عند الوصول إلى علاقة `imageable`. وفي هذه الحالة سيحتوي العمود على `App\Models\Post` أو `App\Models\User`.

<a name="one-to-one-polymorphic-model-structure"></a>
#### بنية الـ model

بعد ذلك، لنفحص تعريفات الـ models اللازمة لبناء هذه العلاقة (relationship):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Image extends Model
{
    /**
     * Get the parent imageable model (user or post).
     */
    public function imageable(): MorphTo
    {
        return $this->morphTo();
    }
}

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphOne;

class Post extends Model
{
    /**
     * Get the post's image.
     */
    public function image(): MorphOne
    {
        return $this->morphOne(Image::class, 'imageable');
    }
}

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphOne;

class User extends Model
{
    /**
     * Get the user's image.
     */
    public function image(): MorphOne
    {
        return $this->morphOne(Image::class, 'imageable');
    }
}
```

<a name="one-to-one-polymorphic-retrieving-the-relationship"></a>
#### جلب العلاقة

بعد تعريف جدول قاعدة البيانات والـ models، يمكنك الوصول إلى العلاقات (relationship) عبر الـ models. فمثلًا، لجلب صورة منشور ما، يمكننا الوصول إلى خاصية (property) العلاقة الديناميكية `image`:

```php
use App\Models\Post;

$post = Post::find(1);

$image = $post->image;
```

يمكنك جلب الـ model الأب (parent) للـ polymorphic model بالوصول إلى اسم الدالة التي تستدعي `morphTo`. في هذه الحالة هي الدالة `imageable` في الـ model `Image`. لذلك سنصل إلى هذه الدالة كخاصية علاقة ديناميكية:

```php
use App\Models\Image;

$image = Image::find(1);

$imageable = $image->imageable;
```

ستُرجع علاقة `imageable` في الـ model `Image` نسخة (instance) من `Post` أو `User`، بحسب نوع (type) الـ model الذي يملك الصورة.

<a name="morph-one-to-one-key-conventions"></a>
#### أعراف المفاتيح

عند الحاجة، يمكنك تحديد اسمَي عمودَي «id» و«type» اللذين يستخدمهما الـ polymorphic model الابن (child). وإذا فعلت ذلك، فتأكد من تمرير اسم العلاقة (relationship) دائمًا وسيطًا (argument) أول إلى الدالة `morphTo`. عادةً ينبغي أن تطابق هذه القيمة اسم الدالة، لذلك يمكنك استخدام الثابت `__FUNCTION__` في PHP:

```php
/**
 * Get the model that the image belongs to.
 */
public function imageable(): MorphTo
{
    return $this->morphTo(__FUNCTION__, 'imageable_type', 'imageable_id');
}
```

<a name="one-to-many-polymorphic-relations"></a>
### علاقة One to Many (Polymorphic)

<a name="one-to-many-polymorphic-table-structure"></a>
#### بنية الجداول

علاقة (relationship) One to Many (Polymorphic) تشبه علاقة One to Many المعتادة؛ لكن الـ model الابن (child) يمكنه أن ينتمي إلى أكثر من نوع (type) من الـ models عبر ارتباط واحد. فمثلًا، تخيّل أن مستخدمي تطبيقك يستطيعون «التعليق» على المنشورات ومقاطع الفيديو. باستخدام علاقات polymorphic، يمكنك استخدام جدول `comments` واحد يحتوي على تعليقات المنشورات ومقاطع الفيديو معًا. لنفحص أولًا بنية الجداول اللازمة لبناء هذه العلاقة:

```text
posts
    id - integer
    title - string
    body - text

videos
    id - integer
    title - string
    url - string

comments
    id - integer
    body - text
    commentable_type - string
    commentable_id - integer
```

<a name="one-to-many-polymorphic-model-structure"></a>
#### بنية الـ model

بعد ذلك، لنفحص تعريفات الـ models اللازمة لبناء هذه العلاقة (relationship):

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Comment extends Model
{
    /**
     * Get the parent commentable model (post or video).
     */
    public function commentable(): MorphTo
    {
        return $this->morphTo();
    }
}

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Post extends Model
{
    /**
     * Get all of the post's comments.
     */
    public function comments(): MorphMany
    {
        return $this->morphMany(Comment::class, 'commentable');
    }
}

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Video extends Model
{
    /**
     * Get all of the video's comments.
     */
    public function comments(): MorphMany
    {
        return $this->morphMany(Comment::class, 'commentable');
    }
}
```

<a name="one-to-many-polymorphic-retrieving-the-relationship"></a>
#### جلب العلاقة

بعد تعريف جدول قاعدة البيانات والـ models، يمكنك الوصول إلى العلاقات (relationship) عبر خصائص (property) العلاقات الديناميكية في الـ models. فمثلًا، للوصول إلى جميع تعليقات منشور ما، يمكننا استخدام الخاصية الديناميكية `comments`:

```php
use App\Models\Post;

$post = Post::find(1);

foreach ($post->comments as $comment) {
    // ...
}
```

يمكنك أيضًا جلب الـ model الأب (parent) للـ polymorphic model الابن (child) بالوصول إلى اسم الدالة التي تستدعي `morphTo`. في هذه الحالة هي الدالة `commentable` في الـ model `Comment`. لذلك سنصل إلى هذه الدالة كخاصية علاقة ديناميكية للوصول إلى الـ model الأب للتعليق:

```php
use App\Models\Comment;

$comment = Comment::find(1);

$commentable = $comment->commentable;
```

ستُرجع علاقة `commentable` في الـ model `Comment` نسخة (instance) من `Post` أو `Video`، بحسب نوع (type) الـ model الذي يكون أبًا للتعليق.

<a name="polymorphic-automatically-hydrating-parent-models-on-children"></a>
#### عمل hydrate تلقائي للـ models الأب في الـ models الابن

حتى عند استخدام الـ eager loading في Eloquent، قد تظهر مشكلة الـ queries «N + 1» إذا حاولت الوصول إلى الـ model الأب (parent) من model ابن (child) أثناء التكرار على الـ models الابن:

```php
$posts = Post::with('comments')->get();

foreach ($posts as $post) {
    foreach ($post->comments as $comment) {
        echo $comment->commentable->title;
    }
}
```

في المثال أعلاه، ظهرت مشكلة الـ queries «N + 1» لأنه رغم تحميل التعليقات بأسلوب eager لكل model `Post`، فإن Eloquent لا يعمل hydrate للـ model الأب `Post` تلقائيًا في كل model `Comment` ابن.

إذا أردت أن يعمل Eloquent hydrate للـ models الأب تلقائيًا في الـ models الابن الخاصة بها، يمكنك استدعاء الدالة `chaperone` عند تعريف علاقة `morphMany`:

```php
class Post extends Model
{
    /**
     * Get all of the post's comments.
     */
    public function comments(): MorphMany
    {
        return $this->morphMany(Comment::class, 'commentable')->chaperone();
    }
}
```

أو إذا أردت تفعيل عمل hydrate تلقائي للـ model الأب وقت التشغيل (runtime) فقط، يمكنك استدعاء الدالة `chaperone` عند تحميل العلاقة (relationship) بأسلوب eager:

```php
use App\Models\Post;

$posts = Post::with([
    'comments' => fn ($comments) => $comments->chaperone(),
])->get();
```

<a name="one-of-many-polymorphic-relations"></a>
### علاقة One of Many (Polymorphic)

أحيانًا يكون للـ model عدة models مرتبطة، لكنك تريد جلب الـ model المرتبط «الأحدث» أو «الأقدم» في العلاقة (relationship) بسهولة. فمثلًا، قد يرتبط الـ model `User` بـ models `Image` كثيرة، لكنك تريد تعريف طريقة مريحة للتعامل مع أحدث صورة رفعها المستخدم. يمكنك تحقيق ذلك باستخدام علاقة `morphOne` مع دوال `ofMany`:

```php
/**
 * Get the user's most recent image.
 */
public function latestImage(): MorphOne
{
    return $this->morphOne(Image::class, 'imageable')->latestOfMany();
}
```

وبالمثل، يمكنك تعريف دالة لجلب الـ model المرتبط «الأقدم»، أي الأول، في العلاقة:

```php
/**
 * Get the user's oldest image.
 */
public function oldestImage(): MorphOne
{
    return $this->morphOne(Image::class, 'imageable')->oldestOfMany();
}
```

افتراضيًا، تجلب الدالتان `latestOfMany` و`oldestOfMany` الـ model المرتبط الأحدث أو الأقدم بالاعتماد على المفتاح الأساسي (primary key) للـ model، ويجب أن يكون قابلًا للترتيب. لكنك قد ترغب أحيانًا في جلب model واحد من علاقة أكبر باستخدام معيار ترتيب مختلف.

فمثلًا، باستخدام الدالة `ofMany` يمكنك جلب صورة المستخدم الأكثر حصولًا على «الإعجابات». تقبل الدالة `ofMany` العمود القابل للترتيب وسيطًا (argument) أول، والدالة (function) التجميعية (`min` أو `max`) التي تُطبَّق عند عمل query عن الـ model المرتبط وسيطًا ثانيًا:

```php
/**
 * Get the user's most popular image.
 */
public function bestImage(): MorphOne
{
    return $this->morphOne(Image::class, 'imageable')->ofMany('likes', 'max');
}
```

> [!NOTE]
> يمكن بناء علاقات «one of many» أكثر تقدمًا. لمزيد من المعلومات، راجع [توثيق has one of many](#advanced-has-one-of-many-relationships).

<a name="many-to-many-polymorphic-relations"></a>
### علاقة Many to Many (Polymorphic)

<a name="many-to-many-polymorphic-table-structure"></a>
#### بنية الجداول

علاقات (relationship) Many to Many (Polymorphic) أكثر تعقيدًا قليلًا من علاقتي «morph one» و«morph many». فمثلًا، قد يشترك الـ model `Post` والـ model `Video` في علاقة polymorphic مع model `Tag`. يتيح لك استخدام علاقة Many to Many (Polymorphic) في هذه الحالة أن يكون لتطبيقك جدول واحد للوسوم الفريدة يمكن ربطها بالمنشورات أو مقاطع الفيديو. لنفحص أولًا بنية الجداول اللازمة لبناء هذه العلاقة:

```text
posts
    id - integer
    name - string

videos
    id - integer
    name - string

tags
    id - integer
    name - string

taggables
    tag_id - integer
    taggable_type - string
    taggable_id - integer
```

> [!NOTE]
> قبل التعمق في علاقات Many to Many (Polymorphic)، قد يفيدك الاطلاع على التوثيق الخاص بـ[علاقات Many to Many](#many-to-many) المعتادة.

<a name="many-to-many-polymorphic-model-structure"></a>
#### بنية الـ model

والآن نحن جاهزون لتعريف العلاقات (relationship) في الـ models. سيحتوي كل من الـ models `Post` و`Video` على دالة `tags` تستدعي الدالة `morphToMany` التي يوفّرها صنف (class) الـ Eloquent model الأساسي.

تقبل الدالة `morphToMany` اسم الـ model المرتبط و«اسم العلاقة». وبناءً على الاسم الذي أسندناه إلى الجدول الوسيط والمفاتيح التي يحتوي عليها، سنشير إلى العلاقة باسم «taggable»:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

class Post extends Model
{
    /**
     * Get all of the tags for the post.
     */
    public function tags(): MorphToMany
    {
        return $this->morphToMany(Tag::class, 'taggable');
    }
}
```

<a name="many-to-many-polymorphic-defining-the-inverse-of-the-relationship"></a>
#### تعريف العلاقة العكسية

بعد ذلك، في الـ model `Tag`، ينبغي أن تعرّف دالة لكل model أب (parent) محتمل له. لذلك سنعرّف في هذا المثال دالة باسم `posts` وأخرى باسم `videos`. ينبغي أن تُرجع كلتا الدالتين نتيجة الدالة `morphedByMany`.

تقبل الدالة `morphedByMany` اسم الـ model المرتبط و«اسم العلاقة» (relationship). وبناءً على الاسم الذي أسندناه إلى الجدول الوسيط والمفاتيح التي يحتوي عليها، سنشير إلى العلاقة باسم «taggable»:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

class Tag extends Model
{
    /**
     * Get all of the posts that are assigned this tag.
     */
    public function posts(): MorphToMany
    {
        return $this->morphedByMany(Post::class, 'taggable');
    }

    /**
     * Get all of the videos that are assigned this tag.
     */
    public function videos(): MorphToMany
    {
        return $this->morphedByMany(Video::class, 'taggable');
    }
}
```

<a name="many-to-many-polymorphic-retrieving-the-relationship"></a>
#### جلب العلاقة

بعد تعريف جدول قاعدة البيانات والـ models، يمكنك الوصول إلى العلاقات (relationship) عبر الـ models. فمثلًا، للوصول إلى جميع وسوم منشور ما، يمكنك استخدام خاصية (property) العلاقة الديناميكية `tags`:

```php
use App\Models\Post;

$post = Post::find(1);

foreach ($post->tags as $tag) {
    // ...
}
```

يمكنك جلب الأب (parent) في علاقة polymorphic من الـ polymorphic model الابن (child) بالوصول إلى اسم الدالة التي تستدعي `morphedByMany`. في هذه الحالة هي الدالة `posts` أو الدالة `videos` في الـ model `Tag`:

```php
use App\Models\Tag;

$tag = Tag::find(1);

foreach ($tag->posts as $post) {
    // ...
}

foreach ($tag->videos as $video) {
    // ...
}
```

<a name="custom-polymorphic-types"></a>
### الأنواع المخصصة في علاقات Polymorphic

افتراضيًا، يستخدم Laravel اسم الصنف الكامل (fully qualified class name) لتخزين «نوع» (type) الـ model المرتبط. فمثلًا، في مثال علاقة (relationship) One to Many أعلاه، حيث قد ينتمي الـ model `Comment` إلى model `Post` أو `Video`، ستكون قيمة `commentable_type` الافتراضية إما `App\Models\Post` أو `App\Models\Video` على التوالي. لكنك قد ترغب في فصل هذه القيم عن البنية الداخلية لتطبيقك.

فمثلًا، بدلًا من استخدام أسماء الـ models كـ«نوع»، يمكننا استخدام سلاسل نصية (string) بسيطة مثل `post` و`video`. وبذلك تبقى قيم عمود «النوع» في علاقات polymorphic داخل قاعدة بياناتنا صالحة حتى لو أُعيدت تسمية الـ models:

```php
use Illuminate\Database\Eloquent\Relations\Relation;

Relation::enforceMorphMap([
    'post' => 'App\Models\Post',
    'video' => 'App\Models\Video',
]);
```

يمكنك استدعاء الدالة `enforceMorphMap` في الدالة `boot` ضمن الصنف `App\Providers\AppServiceProvider`، أو إنشاء service provider منفصل إن شئت.

يمكنك تحديد الاسم المستعار (alias) للـ model في علاقة polymorphic وقت التشغيل (runtime) باستخدام الدالة `getMorphClass` في الـ model. وعلى العكس، يمكنك تحديد اسم الصنف الكامل المرتبط باسم مستعار باستخدام الدالة `Relation::getMorphedModel`:

```php
use Illuminate\Database\Eloquent\Relations\Relation;

$alias = $post->getMorphClass();

$class = Relation::getMorphedModel($alias);
```

> [!WARNING]
> عند إضافة «خريطة أنواع polymorphic» (morph map) إلى تطبيق قائم، يجب أن تحوّل كل قيمة ما زالت تحتوي على اسم صنف كامل في أعمدة `*_type` الخاصة بعلاقات polymorphic في قاعدة بياناتك إلى الاسم المقابل لها في هذه الخريطة (map).

<a name="dynamic-relationships"></a>
### العلاقات الديناميكية

يمكنك استخدام الدالة `resolveRelationUsing` لتعريف علاقات (relationship) بين Eloquent models وقت التشغيل (runtime). ورغم أن ذلك لا يوصى به عادةً في تطوير التطبيقات المعتادة، فقد يكون مفيدًا أحيانًا عند تطوير Laravel packages.

تقبل الدالة `resolveRelationUsing` اسم العلاقة المطلوب وسيطًا (argument) أول. أما الوسيط الثاني فينبغي أن يكون closure يقبل نسخة (instance) الـ model ويُرجع تعريف علاقة Eloquent صالحًا. وعادةً ينبغي إعداد العلاقات الديناميكية داخل الدالة boot في [service provider](/docs/{{version}}/providers):

```php
use App\Models\Order;
use App\Models\Customer;

Order::resolveRelationUsing('customer', function (Order $orderModel) {
    return $orderModel->belongsTo(Customer::class, 'customer_id');
});
```

> [!WARNING]
> عند تعريف العلاقات الديناميكية، مرّر دائمًا وسائط صريحة لأسماء المفاتيح إلى دوال الصنف (method) الخاصة بعلاقات Eloquent.

<a name="querying-relations"></a>
## عمل query عن العلاقات

بما أن جميع علاقات (relationship) Eloquent تُعرَّف عبر دوال الصنف (method)، يمكنك استدعاء هذه الدوال للحصول على نسخة (instance) من العلاقة دون تنفيذ query فعليًا لتحميل الـ models المرتبطة. بالإضافة إلى ذلك، تعمل جميع أنواع علاقات Eloquent أيضًا كـ[query builders](/docs/{{version}}/queries)، مما يتيح لك متابعة تسلسل القيود (constraint) على الـ query الخاص بالعلاقة قبل تنفيذ SQL query أخيرًا على قاعدة بياناتك.

فمثلًا، تخيّل تطبيق مدونة يرتبط فيه الـ model `User` بـ models `Post` كثيرة:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Model
{
    /**
     * Get all of the posts for the user.
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }
}
```

يمكنك عمل query عن علاقة `posts` وإضافة قيود أخرى إليها على النحو التالي:

```php
use App\Models\User;

$user = User::find(1);

$user->posts()->where('active', 1)->get();
```

يمكنك استخدام أي من دوال [query builder](/docs/{{version}}/queries) Laravel على العلاقة، لذا احرص على استكشاف توثيق الـ query builder للتعرف على جميع الدوال المتاحة لك.

<a name="chaining-orwhere-clauses-after-relationships"></a>
#### تسلسل جمل `orWhere` بعد العلاقات

كما يظهر في المثال أعلاه، يمكنك إضافة قيود (constraint) أخرى إلى العلاقات (relationship) عند عمل query عنها. لكن توخَّ الحذر عند تسلسل جمل `orWhere` على علاقة، لأن جمل `orWhere` ستُجمَّع منطقيًا في المستوى نفسه مع قيد العلاقة:

```php
$user->posts()
    ->where('active', 1)
    ->orWhere('votes', '>=', 100)
    ->get();
```

سينتج المثال أعلاه الـ SQL query التالي. كما ترى، توجّه جملة `or` الـ query إلى إرجاع _أي_ منشور حصل على أكثر من 100 تصويت. ولم يعد الـ query مقيّدًا بمستخدم معيّن:

```sql
select *
from posts
where user_id = ? and active = 1 or votes >= 100
```

في معظم الحالات، ينبغي استخدام [المجموعات المنطقية](/docs/{{version}}/queries#logical-grouping) لتجميع الفحوص الشرطية بين قوسين:

```php
use Illuminate\Database\Eloquent\Builder;

$user->posts()
    ->where(function (Builder $query) {
        return $query->where('active', 1)
            ->orWhere('votes', '>=', 100);
    })
    ->get();
```

سينتج المثال أعلاه الـ SQL query التالي. لاحظ أن التجميع المنطقي جمّع القيود بالشكل الصحيح، وبقي الـ query مقيّدًا بمستخدم معيّن:

```sql
select *
from posts
where user_id = ? and (active = 1 or votes >= 100)
```

<a name="relationship-methods-vs-dynamic-properties"></a>
### دوال العلاقات مقابل الخصائص الديناميكية

إذا لم تكن بحاجة إلى إضافة قيود (constraint) أخرى إلى الـ query الخاص بعلاقة (relationship) Eloquent، يمكنك الوصول إلى العلاقة كما لو كانت خاصية (property). فمثلًا، بمتابعة استخدام الـ models `User` و`Post` في أمثلتنا، يمكننا الوصول إلى جميع منشورات المستخدم على النحو التالي:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->posts as $post) {
    // ...
}
```

تنفّذ خصائص العلاقات الديناميكية «lazy loading»، أي أنها لا تحمّل بيانات علاقتها إلا عند الوصول إليها فعليًا. ولهذا السبب، يستخدم المطورون غالبًا [الـ eager loading](#eager-loading) لتحميل العلاقات مسبقًا إذا كانوا يعلمون أنهم سيصلون إليها بعد تحميل الـ model. يقلّل الـ eager loading بدرجة كبيرة عدد الـ SQL queries التي يجب تنفيذها لتحميل علاقات الـ model.

<a name="querying-relationship-existence"></a>
### عمل query عن وجود العلاقة

عند جلب سجلات الـ models، قد ترغب في تقييد النتائج بناءً على وجود علاقة (relationship). فمثلًا، تخيّل أنك تريد جلب جميع منشورات المدونة التي لها تعليق واحد على الأقل. لتحقيق ذلك، يمكنك تمرير اسم العلاقة إلى الدالتين `has` و`orHas`:

```php
use App\Models\Post;

// Retrieve all posts that have at least one comment...
$posts = Post::has('comments')->get();
```

يمكنك أيضًا تحديد معامل مقارنة (operator) وقيمة عدد لتخصيص الـ query أكثر:

```php
// Retrieve all posts that have three or more comments...
$posts = Post::has('comments', '>=', 3)->get();
```

يمكن بناء جمل `has` متداخلة (nested) باستخدام صيغة النقاط (dot notation). فمثلًا، يمكنك جلب جميع المنشورات التي لها تعليق واحد على الأقل يحتوي بدوره على صورة واحدة على الأقل:

```php
// Retrieve posts that have at least one comment with images...
$posts = Post::has('comments.images')->get();
```

إذا احتجت إلى قدرة أكبر، يمكنك استخدام الدالتين `whereHas` و`orWhereHas` لتعريف قيود (constraint) إضافية على الـ queries `has`، مثل فحص محتوى التعليق:

```php
use Illuminate\Database\Eloquent\Builder;

// Retrieve posts with at least one comment containing words like code%...
$posts = Post::whereHas('comments', function (Builder $query) {
    $query->where('content', 'like', 'code%');
})->get();

// Retrieve posts with at least ten comments containing words like code%...
$posts = Post::whereHas('comments', function (Builder $query) {
    $query->where('content', 'like', 'code%');
}, '>=', 10)->get();
```

> [!WARNING]
> لا يدعم Eloquent حاليًا عمل query عن وجود العلاقات عبر قواعد بيانات مختلفة. يجب أن توجد العلاقات داخل قاعدة البيانات نفسها.

<a name="many-to-many-relationship-existence-queries"></a>
#### الـ queries عن وجود علاقات Many to Many

يمكن استخدام الدالة `whereAttachedTo` لعمل query عن الـ models المرتبطة بعلاقة (relationship) Many to Many بـ model أو بـ collection من الـ models:

```php
$users = User::whereAttachedTo($role)->get();
```

يمكنك أيضًا تمرير نسخة (instance) من [collection](/docs/{{version}}/eloquent-collections) إلى الدالة `whereAttachedTo`. عندها سيجلب Laravel الـ models المرتبطة بأي من الـ models الموجودة في الـ collection:

```php
$tags = Tag::whereLike('name', '%laravel%')->get();

$posts = Post::whereAttachedTo($tags)->get();
```

<a name="inline-relationship-existence-queries"></a>
#### الـ queries المضمّنة عن وجود العلاقة

إذا أردت عمل query عن وجود علاقة (relationship) بشرط `where` واحد بسيط مرتبط بالـ query الخاص بالعلاقة، فقد تجد أن استخدام الدوال `whereRelation` و`orWhereRelation` و`whereMorphRelation` و`orWhereMorphRelation` أكثر راحة. فمثلًا، يمكننا عمل query عن جميع المنشورات التي لها تعليقات غير معتمدة:

```php
use App\Models\Post;

$posts = Post::whereRelation('comments', 'is_approved', false)->get();
```

يمكنك أيضًا تحديد معامل مقارنة (operator):

```php
$posts = Post::whereRelation(
    'comments', 'created_at', '>=', now()->minus(hours: 1)
)->get();
```

على خلاف الدالة `where` في الـ query builder، عند حذف معامل المقارنة قد تفسّر الدوال `whereRelation` و`orWhereRelation` و`whereDoesntHaveRelation` و`orWhereDoesntHaveRelation` و`whereMorphRelation` و`orWhereMorphRelation` و`whereMorphDoesntHaveRelation` و`orWhereMorphDoesntHaveRelation` قيمةً مثل `<>` على أنها معامل المقارنة. وعندما تأتي القيمة من مدخلات المستخدم، يجب أن تحدّد معامل المقارنة صراحةً دائمًا:

```php
$posts = Post::whereRelation('comments', 'author_id', '=', $request->input('author'))->get();
```

<a name="querying-relationship-absence"></a>
### عمل query عن غياب العلاقة

عند جلب سجلات الـ models، قد ترغب في تقييد النتائج بناءً على غياب علاقة (relationship). فمثلًا، تخيّل أنك تريد جلب جميع منشورات المدونة التي **ليس** لها أي تعليقات. لتحقيق ذلك، يمكنك تمرير اسم العلاقة إلى الدالتين `doesntHave` و`orDoesntHave`:

```php
use App\Models\Post;

$posts = Post::doesntHave('comments')->get();
```

إذا احتجت إلى قدرة أكبر، يمكنك استخدام الدالتين `whereDoesntHave` و`orWhereDoesntHave` لإضافة قيود (constraint) أخرى على الـ queries `doesntHave`، مثل فحص محتوى التعليق:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::whereDoesntHave('comments', function (Builder $query) {
    $query->where('content', 'like', 'code%');
})->get();
```

يمكنك استخدام صيغة النقاط (dot notation) لتنفيذ query على علاقة متداخلة (nested). فمثلًا، سيجلب الـ query التالي جميع المنشورات التي ليس لها تعليقات، بالإضافة إلى المنشورات التي لها تعليقات لا يعود أي منها إلى مستخدمين محظورين:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::whereDoesntHave('comments.author', function (Builder $query) {
    $query->where('banned', 1);
})->get();
```

<a name="querying-morph-to-relationships"></a>
### عمل query عن علاقات Morph To

لعمل query عن وجود علاقات (relationship) «morph to»، يمكنك استخدام الدالتين `whereHasMorph` و`whereDoesntHaveMorph`. تقبل هاتان الدالتان اسم العلاقة وسيطًا (argument) أول. بعد ذلك تقبلان أسماء الـ models المرتبطة التي تريد تضمينها في الـ query. وأخيرًا، يمكنك تمرير closure يخصّص الـ query الخاص بالعلاقة:

```php
use App\Models\Comment;
use App\Models\Post;
use App\Models\Video;
use Illuminate\Database\Eloquent\Builder;

// Retrieve comments associated to posts or videos with a title like code%...
$comments = Comment::whereHasMorph(
    'commentable',
    [Post::class, Video::class],
    function (Builder $query) {
        $query->where('title', 'like', 'code%');
    }
)->get();

// Retrieve comments associated to posts with a title not like code%...
$comments = Comment::whereDoesntHaveMorph(
    'commentable',
    Post::class,
    function (Builder $query) {
        $query->where('title', 'like', 'code%');
    }
)->get();
```

قد تحتاج أحيانًا إلى إضافة قيود (constraint) على الـ query بناءً على «نوع» (type) الـ polymorphic model المرتبط. يمكن أن يستقبل الـ closure المُمرَّر إلى الدالة `whereHasMorph` القيمة `$type` وسيطًا ثانيًا. يتيح لك هذا الوسيط فحص «نوع» الـ query الجاري بناؤه:

```php
use Illuminate\Database\Eloquent\Builder;

$comments = Comment::whereHasMorph(
    'commentable',
    [Post::class, Video::class],
    function (Builder $query, string $type) {
        $column = $type === Post::class ? 'content' : 'title';

        $query->where($column, 'like', 'code%');
    }
)->get();
```

قد ترغب أحيانًا في عمل query عن أبناء (child) الأب (parent) في علاقة «morph to». يمكنك تحقيق ذلك باستخدام الدالتين `whereMorphedTo` و`whereNotMorphedTo`، اللتين تحدّدان تلقائيًا تعيين نوع morph المناسب للـ model المعطى. تقبل هاتان الدالتان اسم علاقة `morphTo` وسيطًا أول والـ model الأب المرتبط وسيطًا ثانيًا:

```php
$comments = Comment::whereMorphedTo('commentable', $post)
    ->orWhereMorphedTo('commentable', $video)
    ->get();
```

<a name="querying-all-morph-to-related-models"></a>
#### عمل query عن جميع الـ models المرتبطة

بدلًا من تمرير مصفوفة (array) بالـ polymorphic models المحتملة، يمكنك تمرير `*` محرفًا بديلًا (wildcard). سيوجّه ذلك Laravel إلى جلب جميع أنواع (type) polymorphic المحتملة من قاعدة البيانات. سينفّذ Laravel query إضافيًا لإتمام هذه العملية:

```php
use Illuminate\Database\Eloquent\Builder;

$comments = Comment::whereHasMorph('commentable', '*', function (Builder $query) {
    $query->where('title', 'like', 'foo%');
})->get();
```

<a name="aggregating-related-models"></a>
## تجميع بيانات الـ models المرتبطة

<a name="counting-related-models"></a>
### عدّ الـ models المرتبطة

قد ترغب أحيانًا في عدّ الـ models المرتبطة بعلاقة (relationship) معيّنة دون تحميل الـ models فعليًا. لتحقيق ذلك، يمكنك استخدام الدالة `withCount`. ستضيف الدالة `withCount` سمة `{relation}_count` إلى الـ models الناتجة:

```php
use App\Models\Post;

$posts = Post::withCount('comments')->get();

foreach ($posts as $post) {
    echo $post->comments_count;
}
```

بتمرير مصفوفة (array) إلى الدالة `withCount`، يمكنك إضافة «عدّادات» لعدة علاقات، وكذلك إضافة قيود (constraint) أخرى إلى الـ queries:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::withCount(['votes', 'comments' => function (Builder $query) {
    $query->where('content', 'like', 'code%');
}])->get();

echo $posts[0]->votes_count;
echo $posts[0]->comments_count;
```

يمكنك أيضًا إعطاء نتيجة عدّ العلاقة اسمًا مستعارًا (alias)، مما يتيح إجراء عدة عمليات عدّ على العلاقة نفسها:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::withCount([
    'comments',
    'comments as pending_comments_count' => function (Builder $query) {
        $query->where('approved', false);
    },
])->get();

echo $posts[0]->comments_count;
echo $posts[0]->pending_comments_count;
```

<a name="deferred-count-loading"></a>
#### التحميل المؤجل للعدّ

باستخدام الدالة `loadCount` يمكنك تحميل عدّ علاقة (relationship) بعد أن يكون الـ model الأب (parent) قد جُلب بالفعل:

```php
$book = Book::first();

$book->loadCount('genres');
```

إذا احتجت إلى ضبط قيود (constraint) إضافية على الـ query الخاص بالعدّ، يمكنك تمرير مصفوفة (array) مفاتيحها هي العلاقات التي تريد عدّها. ينبغي أن تكون قيم المصفوفة closures تستقبل نسخة (instance) من الـ query builder:

```php
$book->loadCount(['reviews' => function (Builder $query) {
    $query->where('rating', 5);
}]);
```

<a name="relationship-counting-and-custom-select-statements"></a>
#### عدّ العلاقات وجمل select المخصصة

إذا كنت تجمع بين `withCount` وجملة `select`، فتأكد من استدعاء `withCount` بعد الدالة `select`:

```php
$posts = Post::select(['title', 'body'])
    ->withCount('comments')
    ->get();
```

<a name="other-aggregate-functions"></a>
### دوال التجميع الأخرى

بالإضافة إلى الدالة `withCount`، يوفّر Eloquent الدوال `withMin` و`withMax` و`withAvg` و`withSum` و`withExists`. ستضيف هذه الدوال سمة `{relation}_{function}_{column}` إلى الـ models الناتجة:

```php
use App\Models\Post;

$posts = Post::withSum('comments', 'votes')->get();

foreach ($posts as $post) {
    echo $post->comments_sum_votes;
}
```

إذا أردت الوصول إلى نتيجة دالة (function) التجميع باسم آخر، يمكنك تحديد اسم مستعار (alias) خاص بك:

```php
$posts = Post::withSum('comments as total_comments', 'votes')->get();

foreach ($posts as $post) {
    echo $post->total_comments;
}
```

وكما في الدالة `loadCount`، تتوفر أيضًا نسخ مؤجلة من هذه الدوال. يمكن تنفيذ عمليات التجميع الإضافية هذه على الـ Eloquent models التي جُلبت بالفعل:

```php
$post = Post::first();

$post->loadSum('comments', 'votes');
```

إذا كنت تستخدم دوال التجميع هذه مع جملة `select`، فتأكد من استدعاء دوال التجميع بعد الدالة `select`:

```php
$posts = Post::select(['title', 'body'])
    ->withExists('comments')
    ->get();
```

<a name="counting-related-models-on-morph-to-relationships"></a>
### عدّ الـ models المرتبطة في علاقات Morph To

إذا أردت تحميل علاقة (relationship) «morph to» بأسلوب eager، مع أعداد الـ models المرتبطة بالكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام الدالة `with` مع الدالة `morphWithCount` الخاصة بعلاقة `morphTo`.

في هذا المثال، لنفترض أن الـ models `Photo` و`Post` يمكنها إنشاء models `ActivityFeed`. ولنفترض أن الـ model `ActivityFeed` يعرّف علاقة «morph to» باسم `parentable` تتيح لنا جلب الـ model الأب (parent) `Photo` أو `Post` لنسخة `ActivityFeed` معيّنة. بالإضافة إلى ذلك، لنفترض أن الـ models `Photo` «لها models `Tag` كثيرة» (has many) وأن الـ models `Post` «لها models `Comment` كثيرة».

والآن، لنفترض أننا نريد جلب نسخ `ActivityFeed` وتحميل الـ models الأب `parentable` لكل نسخة `ActivityFeed` بأسلوب eager. وبالإضافة إلى ذلك، نريد جلب عدد الوسوم المرتبطة بكل صورة أب وعدد التعليقات المرتبطة بكل منشور أب:

```php
use Illuminate\Database\Eloquent\Relations\MorphTo;

$activities = ActivityFeed::with([
    'parentable' => function (MorphTo $morphTo) {
        $morphTo->morphWithCount([
            Photo::class => ['tags'],
            Post::class => ['comments'],
        ]);
    }])->get();
```

<a name="morph-to-deferred-count-loading"></a>
#### التحميل المؤجل للعدّ

لنفترض أننا جلبنا بالفعل مجموعة من الـ models `ActivityFeed` ونريد الآن تحميل أعداد العلاقات (relationship) المتداخلة (nested) للـ models `parentable` المختلفة المرتبطة بهذه الخلاصات. يمكنك استخدام الدالة `loadMorphCount` لتحقيق ذلك:

```php
$activities = ActivityFeed::with('parentable')->get();

$activities->loadMorphCount('parentable', [
    Photo::class => ['tags'],
    Post::class => ['comments'],
]);
```

<a name="eager-loading"></a>
## الـ eager loading

عند الوصول إلى علاقات (relationship) Eloquent كخصائص (property)، تُحمَّل الـ models المرتبطة بأسلوب lazy. وهذا يعني أن بيانات العلاقة لا تُحمَّل فعليًا حتى تصل إلى الخاصية لأول مرة. لكن يستطيع Eloquent تحميل العلاقات بأسلوب eager وقت عمل query عن الـ model الأب (parent). يخفف الـ eager loading من مشكلة الـ queries «N + 1». لتوضيح مشكلة N + 1، لنأخذ model `Book` الذي «ينتمي إلى» (belongs to) model `Author`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Book extends Model
{
    /**
     * Get the author that wrote the book.
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(Author::class);
    }
}
```

والآن، لنجلب جميع الكتب ومؤلفيها:

```php
use App\Models\Book;

$books = Book::all();

foreach ($books as $book) {
    echo $book->author->name;
}
```

ستنفّذ هذه الحلقة query واحدًا لجلب جميع الكتب في جدول قاعدة البيانات، ثم query آخر لكل كتاب لجلب مؤلفه. لذلك إذا كان لدينا 25 كتابًا، فستنفّذ الشيفرة أعلاه 26 queries: query واحد لجلب الكتب نفسها، و25 queries إضافية لجلب مؤلف كل كتاب.

لحسن الحظ، يمكننا استخدام الـ eager loading لتقليص هذه العملية إلى اثنين فقط من الـ queries. عند بناء الـ query، يمكنك تحديد العلاقات التي ينبغي تحميلها بأسلوب eager باستخدام الدالة `with`:

```php
$books = Book::with('author')->get();

foreach ($books as $book) {
    echo $book->author->name;
}
```

في هذه العملية سيُنفَّذ اثنان فقط من الـ queries: query واحد لجلب جميع الكتب، وآخر لجلب جميع مؤلفي هذه الكتب:

```sql
select * from books

select * from authors where id in (1, 2, 3, 4, 5, ...)
```

<a name="eager-loading-multiple-relationships"></a>
#### الـ eager loading لعدة علاقات

قد تحتاج أحيانًا إلى تحميل عدة علاقات (relationship) مختلفة بأسلوب eager. لفعل ذلك، مرّر مصفوفة (array) بالعلاقات إلى الدالة `with`:

```php
$books = Book::with(['author', 'publisher'])->get();
```

<a name="nested-eager-loading"></a>
#### الـ eager loading المتداخل

لتحميل علاقات العلاقة (relationship) بأسلوب eager، يمكنك استخدام صياغة النقاط (syntax). فمثلًا، لنحمّل بأسلوب eager جميع مؤلفي الكتب وجميع جهات الاتصال الشخصية لكل مؤلف:

```php
$books = Book::with('author.contacts')->get();
```

أو يمكنك تحديد العلاقات المتداخلة (nested) المحمّلة بأسلوب eager بتمرير مصفوفة (array) متداخلة إلى الدالة `with`، وهو ما قد يكون مريحًا عند الـ eager loading لعدة علاقات متداخلة:

```php
$books = Book::with([
    'author' => [
        'contacts',
        'publisher',
    ],
])->get();
```

<a name="nested-eager-loading-morphto-relationships"></a>
#### الـ eager loading المتداخل لعلاقات `morphTo`

إذا أردت تحميل علاقة `morphTo` بأسلوب eager، مع العلاقات (relationship) المتداخلة (nested) في الكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام الدالة `with` مع الدالة `morphWith` الخاصة بعلاقة `morphTo`. ولتوضيح هذه الدالة، لنأخذ الـ model التالي:

```php
<?php

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ActivityFeed extends Model
{
    /**
     * Get the parent of the activity feed record.
     */
    public function parentable(): MorphTo
    {
        return $this->morphTo();
    }
}
```

في هذا المثال، لنفترض أن الـ models `Event` و`Photo` و`Post` يمكنها إنشاء models `ActivityFeed`. ولنفترض أيضًا أن الـ models `Event` تنتمي إلى الـ model `Calendar`، وأن الـ models `Photo` مرتبطة بـ models `Tag`، وأن الـ models `Post` تنتمي إلى الـ model `Author`.

باستخدام تعريفات الـ models والعلاقات هذه، يمكننا جلب نسخ (instance) الـ model `ActivityFeed` وتحميل جميع الـ models `parentable` وعلاقاتها المتداخلة بأسلوب eager:

```php
use Illuminate\Database\Eloquent\Relations\MorphTo;

$activities = ActivityFeed::query()
    ->with(['parentable' => function (MorphTo $morphTo) {
        $morphTo->morphWith([
            Event::class => ['calendar'],
            Photo::class => ['tags'],
            Post::class => ['author'],
        ]);
    }])->get();
```

<a name="eager-loading-specific-columns"></a>
#### الـ eager loading لأعمدة محددة

قد لا تحتاج دائمًا إلى كل الأعمدة من العلاقات (relationship) التي تجلبها. لهذا السبب يتيح لك Eloquent تحديد أعمدة العلاقة التي تريد جلبها:

```php
$books = Book::with('author:id,name,book_id')->get();
```

> [!WARNING]
> عند استخدام هذه الميزة، ينبغي أن تضمّن دائمًا العمود `id` وأي أعمدة مفاتيح أجنبية ذات صلة في قائمة الأعمدة التي تريد جلبها.

<a name="eager-loading-by-default"></a>
#### الـ eager loading افتراضيًا

أحيانًا قد ترغب في تحميل بعض العلاقات (relationship) دائمًا عند جلب model. لتحقيق ذلك، يمكنك تعريف الخاصية `$with` في الـ model:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Book extends Model
{
    /**
     * The relationships that should always be loaded.
     *
     * @var array
     */
    protected $with = ['author'];

    /**
     * Get the author that wrote the book.
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(Author::class);
    }

    /**
     * Get the genre of the book.
     */
    public function genre(): BelongsTo
    {
        return $this->belongsTo(Genre::class);
    }
}
```

إذا أردت إزالة عنصر من الخاصية `$with` في query واحد، يمكنك استخدام الدالة `without`:

```php
$books = Book::without('author')->get();
```

وإذا أردت تجاوز (override) جميع العناصر الموجودة في الخاصية `$with` في query واحد، يمكنك استخدام الدالة `withOnly`:

```php
$books = Book::withOnly('genre')->get();
```

<a name="constraining-eager-loads"></a>
### تقييد الـ eager loading

قد ترغب أحيانًا في تحميل علاقة (relationship) بأسلوب eager مع تحديد شروط إضافية للـ query الخاص بالـ eager loading. يمكنك تحقيق ذلك بتمرير مصفوفة (array) من العلاقات إلى الدالة `with`، حيث يكون مفتاح المصفوفة اسم علاقة وقيمتها closure يضيف قيودًا (constraint) إضافية إلى الـ query الخاص بالـ eager loading:

```php
use App\Models\User;

$users = User::with(['posts' => function ($query) {
    $query->where('title', 'like', '%code%');
}])->get();
```

في هذا المثال، لن يحمّل Eloquent بأسلوب eager سوى المنشورات التي يحتوي العمود `title` فيها على كلمة `code`. يمكنك استدعاء دوال الصنف (method) الأخرى من [الـ query builder](/docs/{{version}}/queries) لتخصيص عملية الـ eager loading أكثر:

```php
$users = User::with(['posts' => function ($query) {
    $query->orderBy('created_at', 'desc');
}])->get();
```

<a name="constraining-eager-loading-of-morph-to-relationships"></a>
#### تقييد الـ eager loading لعلاقات `morphTo`

إذا كنت تحمّل علاقة `morphTo` بأسلوب eager، فسينفّذ Eloquent عدة queries لجلب كل نوع (type) من الـ models المرتبطة. يمكنك إضافة قيود (constraint) أخرى إلى كل query من هذه الـ queries باستخدام الدالة `constrain` في علاقة `MorphTo`:

```php
use Illuminate\Database\Eloquent\Relations\MorphTo;

$comments = Comment::with(['commentable' => function (MorphTo $morphTo) {
    $morphTo->constrain([
        Post::class => function ($query) {
            $query->whereNull('hidden_at');
        },
        Video::class => function ($query) {
            $query->where('type', 'educational');
        },
    ]);
}])->get();
```

في هذا المثال، لن يحمّل Eloquent بأسلوب eager سوى المنشورات غير المخفية ومقاطع الفيديو التي قيمة `type` فيها «educational».

<a name="constraining-eager-loads-with-relationship-existence"></a>
#### تقييد الـ eager loading مع التحقق من وجود العلاقة

قد تجد نفسك أحيانًا بحاجة إلى التحقق من وجود علاقة (relationship) مع تحميلها في الوقت نفسه بناءً على الشروط نفسها. فمثلًا، قد ترغب في ألا تجلب سوى models `User` التي لها models `Post` ابن (child) تطابق شرط query معيّنًا، مع تحميل المنشورات المطابقة بأسلوب eager. يمكنك تحقيق ذلك باستخدام الدالة `withWhereHas`:

```php
use App\Models\User;

$users = User::withWhereHas('posts', function ($query) {
    $query->where('featured', true);
})->get();
```

<a name="lazy-eager-loading"></a>
### الـ lazy eager loading

قد تحتاج أحيانًا إلى تحميل علاقة (relationship) بأسلوب eager بعد أن يكون الـ model الأب (parent) قد جُلب بالفعل. فمثلًا، قد يفيدك ذلك إذا احتجت إلى أن تقرّر ديناميكيًا ما إذا كنت ستحمّل الـ models المرتبطة:

```php
use App\Models\Book;

$books = Book::all();

if ($condition) {
    $books->load('author', 'publisher');
}
```

إذا احتجت إلى ضبط قيود (constraint) إضافية على الـ query الخاص بالـ eager loading، يمكنك تمرير مصفوفة (array) مفاتيحها هي العلاقات التي تريد تحميلها. ينبغي أن تكون قيم المصفوفة closures تستقبل نسخة (instance) الـ query:

```php
$author->load(['books' => function ($query) {
    $query->orderBy('published_date', 'asc');
}]);
```

ولتحميل علاقة فقط إذا لم تكن قد حُمّلت بعد، استخدم الدالة `loadMissing`:

```php
$book->loadMissing('author');
```

<a name="nested-lazy-eager-loading-morphto"></a>
#### الـ lazy eager loading المتداخل و`morphTo`

إذا أردت تحميل علاقة (relationship) `morphTo` بأسلوب eager، مع العلاقات المتداخلة (nested) في الكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام الدالة `loadMorph`.

تقبل هذه الدالة اسم علاقة `morphTo` وسيطًا (argument) أول، ومصفوفة (array) من أزواج الـ model / العلاقة وسيطًا ثانيًا. ولتوضيح هذه الدالة، لنأخذ الـ model التالي:

```php
<?php

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ActivityFeed extends Model
{
    /**
     * Get the parent of the activity feed record.
     */
    public function parentable(): MorphTo
    {
        return $this->morphTo();
    }
}
```

في هذا المثال، لنفترض أن الـ models `Event` و`Photo` و`Post` يمكنها إنشاء models `ActivityFeed`. ولنفترض أيضًا أن الـ models `Event` تنتمي إلى الـ model `Calendar`، وأن الـ models `Photo` مرتبطة بـ models `Tag`، وأن الـ models `Post` تنتمي إلى الـ model `Author`.

باستخدام تعريفات الـ models والعلاقات هذه، يمكننا جلب نسخ (instance) الـ model `ActivityFeed` وتحميل جميع الـ models `parentable` وعلاقاتها المتداخلة بأسلوب eager:

```php
$activities = ActivityFeed::with('parentable')
    ->get()
    ->loadMorph('parentable', [
        Event::class => ['calendar'],
        Photo::class => ['tags'],
        Post::class => ['author'],
    ]);
```

<a name="automatic-eager-loading"></a>
### الـ eager loading التلقائي

في حالات كثيرة، يستطيع Laravel تحميل العلاقات (relationship) التي تصل إليها بأسلوب eager بشكل تلقائي. لتفعيل الـ eager loading التلقائي، ينبغي أن تستدعي الدالة `Model::automaticallyEagerLoadRelationships` داخل الدالة `boot` في `AppServiceProvider` الخاص بتطبيقك:

```php
use Illuminate\Database\Eloquent\Model;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Model::automaticallyEagerLoadRelationships();
}
```

عند تفعيل هذه الميزة، سيحاول Laravel أن يحمّل تلقائيًا أي علاقة تصل إليها ولم تُحمَّل من قبل. فمثلًا، لنأخذ السيناريو التالي:

```php
use App\Models\User;

$users = User::all();

foreach ($users as $user) {
    foreach ($user->posts as $post) {
        foreach ($post->comments as $comment) {
            echo $comment->content;
        }
    }
}
```

عادةً، تنفّذ الشيفرة أعلاه query لكل مستخدم لجلب منشوراته، وآخر لكل منشور لجلب تعليقاته. لكن عند تفعيل الميزة `automaticallyEagerLoadRelationships`، سيحمّل Laravel تلقائيًا بأسلوب [lazy eager](#lazy-eager-loading) منشورات جميع المستخدمين في الـ collection الخاصة بالمستخدمين عند محاولتك الوصول إلى منشورات أي من المستخدمين المجلوبين. وبالمثل، عند محاولتك الوصول إلى تعليقات أي منشور مجلوب، ستُحمَّل التعليقات بأسلوب lazy eager لجميع المنشورات التي جُلبت في الأصل.

إذا لم ترد تفعيل الـ eager loading التلقائي على مستوى التطبيق كله، يمكنك مع ذلك تفعيل هذه الميزة لنسخة (instance) واحدة من Eloquent collection باستدعاء الدالة `withRelationshipAutoloading` على الـ collection:

```php
$users = User::where('vip', true)->get();

return $users->withRelationshipAutoloading();
```

<a name="preventing-lazy-loading"></a>
### منع الـ lazy loading

كما ذُكر سابقًا، يمكن للـ eager loading للعلاقات (relationship) أن يمنح تطبيقك فوائد كبيرة في الأداء. لذلك، إن أردت، يمكنك توجيه Laravel إلى منع الـ lazy loading للعلاقات دائمًا. لتحقيق ذلك، يمكنك استدعاء الدالة `preventLazyLoading` التي يوفّرها صنف (class) الـ Eloquent model الأساسي. عادةً ينبغي استدعاء هذه الدالة داخل الدالة `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك.

تقبل الدالة `preventLazyLoading` وسيطًا (argument) منطقيًا (boolean) اختياريًا يحدّد ما إذا كان ينبغي منع الـ lazy loading. فمثلًا، قد ترغب في تعطيل الـ lazy loading في البيئات غير الإنتاجية فقط، حتى تستمر بيئة الإنتاج لديك في العمل بصورة طبيعية حتى لو وُجدت علاقة محمّلة بأسلوب lazy عن طريق الخطأ في شيفرة الإنتاج:

```php
use Illuminate\Database\Eloquent\Model;

/**
 * Bootstrap any application services.
 */
public function boot(): void
{
    Model::preventLazyLoading(! $this->app->isProduction());
}
```

بعد منع الـ lazy loading، سيرمي Eloquent استثناء `Illuminate\Database\LazyLoadingViolationException` عندما يحاول تطبيقك تحميل أي علاقة Eloquent بأسلوب lazy.

يمكنك تخصيص سلوك مخالفات الـ lazy loading باستخدام الدالة `handleLazyLoadingViolationUsing`. فمثلًا، باستخدام هذه الدالة يمكنك الاكتفاء بتسجيل مخالفات الـ lazy loading في السجل بدلًا من مقاطعة تنفيذ التطبيق بالاستثناءات (exception):

```php
Model::handleLazyLoadingViolationUsing(function (Model $model, string $relation) {
    $class = $model::class;

    info("Attempted to lazy load [{$relation}] on model [{$class}].");
});
```

<a name="inserting-and-updating-related-models"></a>
## إدراج الـ models المرتبطة وتحديثها

<a name="the-save-method"></a>
### الدالة `save`

يوفّر Eloquent دوال الصنف (method) مريحة لإضافة models جديدة إلى العلاقات (relationship). فمثلًا، قد تحتاج إلى إضافة تعليق جديد إلى منشور. بدلًا من ضبط السمة `post_id` يدويًا في الـ model `Comment`، يمكنك إدراج التعليق باستخدام الدالة `save` في العلاقة:

```php
use App\Models\Comment;
use App\Models\Post;

$comment = new Comment(['message' => 'A new comment.']);

$post = Post::find(1);

$post->comments()->save($comment);
```

لاحظ أننا لم نصل إلى علاقة `comments` كخاصية (property) ديناميكية. بل استدعينا الدالة `comments` للحصول على نسخة (instance) من العلاقة. ستضيف الدالة `save` قيمة `post_id` المناسبة تلقائيًا إلى الـ model `Comment` الجديد.

إذا احتجت إلى حفظ عدة models مرتبطة، يمكنك استخدام الدالة `saveMany`:

```php
$post = Post::find(1);

$post->comments()->saveMany([
    new Comment(['message' => 'A new comment.']),
    new Comment(['message' => 'Another new comment.']),
]);
```

تحفظ الدالتان `save` و`saveMany` نسخ الـ models المعطاة، لكنهما لا تضيفان الـ models المحفوظة حديثًا إلى أي علاقات موجودة في الذاكرة ومحمّلة بالفعل في الـ model الأب (parent). إذا كنت تنوي الوصول إلى العلاقة بعد استخدام `save` أو `saveMany`، فقد ترغب في استخدام الدالة `refresh` لإعادة تحميل الـ model وعلاقاته:

```php
$post->comments()->save($comment);

$post->refresh();

// All comments, including the newly saved comment...
$post->comments;
```

<a name="the-push-method"></a>
#### حفظ الـ models وعلاقاتها بشكل تعاودي

إذا أردت استخدام `save` لحفظ الـ model وجميع العلاقات (relationship) المرتبطة به، يمكنك استخدام الدالة `push`. في هذا المثال، سيُحفظ الـ model `Post` مع تعليقاته ومؤلفي هذه التعليقات:

```php
$post = Post::find(1);

$post->comments[0]->message = 'Message';
$post->comments[0]->author->name = 'Author Name';

$post->push();
```

يمكن استخدام الدالة `pushQuietly` لحفظ model وعلاقاته المرتبطة دون إطلاق أي أحداث (event):

```php
$post->pushQuietly();
```

<a name="the-create-method"></a>
### الدالة `create`

بالإضافة إلى الدالتين `save` و`saveMany`، يمكنك أيضًا استخدام الدالة `create`، التي تقبل مصفوفة (array) من السمات (attribute) وتنشئ model وتدرجه في قاعدة البيانات. الفرق بين `save` و`create` هو أن `save` يقبل نسخة (instance) كاملة من Eloquent model، بينما يقبل `create` مصفوفة PHP عادية (`array`). وستُرجع الدالة `create` الـ model المنشأ حديثًا:

```php
use App\Models\Post;

$post = Post::find(1);

$comment = $post->comments()->create([
    'message' => 'A new comment.',
]);
```

يمكنك استخدام الدالة `createMany` لإنشاء عدة models مرتبطة:

```php
$post = Post::find(1);

$post->comments()->createMany([
    ['message' => 'A new comment.'],
    ['message' => 'Another new comment.'],
]);
```

يمكن استخدام الدالتين `createQuietly` و`createManyQuietly` لإنشاء model أو أكثر دون إطلاق أي أحداث (event):

```php
$user = User::find(1);

$user->posts()->createQuietly([
    'title' => 'Post title.',
]);

$user->posts()->createManyQuietly([
    ['title' => 'First post.'],
    ['title' => 'Second post.'],
]);
```

يمكنك أيضًا استخدام الدوال `findOrNew` و`firstOrNew` و`firstOrCreate` و`updateOrCreate` لـ[إنشاء الـ models وتحديثها في العلاقات (relationship)](/docs/{{version}}/eloquent#upserts).

> [!NOTE]
> قبل استخدام الدالة `create`، احرص على مراجعة توثيق [الـ mass assignment](/docs/{{version}}/eloquent#mass-assignment).

<a name="updating-belongs-to-relationships"></a>
### علاقات Belongs To

إذا أردت إسناد model ابن (child) إلى model أب (parent) جديد، يمكنك استخدام الدالة `associate`. في هذا المثال، يعرّف الـ model `User` علاقة `belongsTo` مع الـ model `Account`. ستضبط الدالة `associate` المفتاح الأجنبي (foreign key) في الـ model الابن:

```php
use App\Models\Account;

$account = Account::find(10);

$user->account()->associate($account);

$user->save();
```

ولإزالة الـ model الأب من model ابن، يمكنك استخدام الدالة `dissociate`. ستضبط هذه الدالة المفتاح الأجنبي للعلاقة (relationship) على `null`:

```php
$user->account()->dissociate();

$user->save();
```

<a name="updating-many-to-many-relationships"></a>
### علاقات Many to Many

<a name="attaching-detaching"></a>
#### الإرفاق / الفصل

يوفّر Eloquent أيضًا دوال الصنف (method) تجعل التعامل مع علاقات (relationship) Many to Many أكثر راحة. فمثلًا، لنتخيل أن للمستخدم أدوارًا كثيرة وأن للدور مستخدمين كثيرين. يمكنك استخدام الدالة `attach` لإرفاق دور بمستخدم عبر إدراج سجل في الجدول الوسيط للعلاقة:

```php
use App\Models\User;

$user = User::find(1);

$user->roles()->attach($roleId);
```

عند إرفاق علاقة بـ model، يمكنك أيضًا تمرير مصفوفة (array) ببيانات إضافية تُدرج في الجدول الوسيط:

```php
$user->roles()->attach($roleId, ['expires' => $expires]);
```

قد يلزم أحيانًا إزالة دور من مستخدم. لإزالة سجل علاقة Many to Many، استخدم الدالة `detach`. ستحذف الدالة `detach` السجل المناسب من الجدول الوسيط؛ لكن كلا الـ models تبقى في قاعدة البيانات:

```php
// Detach a single role from the user...
$user->roles()->detach($roleId);

// Detach all roles from the user...
$user->roles()->detach();
```

ولتسهيل الأمر، تقبل الدالتان `attach` و`detach` أيضًا مصفوفات من المعرّفات كمدخلات:

```php
$user = User::find(1);

$user->roles()->detach([1, 2, 3]);

$user->roles()->attach([
    1 => ['expires' => $expires],
    2 => ['expires' => $expires],
]);
```

<a name="syncing-associations"></a>
#### مزامنة الارتباطات

يمكنك أيضًا استخدام الدالة `sync` لبناء ارتباطات Many to Many. تقبل الدالة `sync` مصفوفة (array) من المعرّفات تُوضع في الجدول الوسيط. وأي معرّفات غير موجودة في المصفوفة المعطاة ستُزال من الجدول الوسيط. لذلك، بعد اكتمال هذه العملية، لن توجد في الجدول الوسيط سوى المعرّفات الموجودة في المصفوفة المعطاة:

```php
$user->roles()->sync([1, 2, 3]);
```

يمكنك أيضًا تمرير قيم إضافية للجدول الوسيط مع المعرّفات:

```php
$user->roles()->sync([1 => ['expires' => true], 2, 3]);
```

إذا أردت إدراج قيم الجدول الوسيط نفسها مع كل معرّف model في المزامنة، يمكنك استخدام الدالة `syncWithPivotValues`:

```php
$user->roles()->syncWithPivotValues([1, 2, 3], ['active' => true]);
```

إذا لم ترد فصل المعرّفات الموجودة التي لا ترد في المصفوفة المعطاة، يمكنك استخدام الدالة `syncWithoutDetaching`:

```php
$user->roles()->syncWithoutDetaching([1, 2, 3]);
```

<a name="toggling-associations"></a>
#### تبديل الارتباطات

توفّر علاقة (relationship) Many to Many أيضًا الدالة `toggle` التي «تبدّل» حالة الإرفاق لمعرّفات الـ models المرتبطة المعطاة. فإذا كان المعرّف المعطى مرفقًا حاليًا، فسيُفصل. وبالمثل، إذا كان مفصولًا حاليًا، فسيُرفق:

```php
$user->roles()->toggle([1, 2, 3]);
```

يمكنك أيضًا تمرير قيم إضافية للجدول الوسيط مع المعرّفات:

```php
$user->roles()->toggle([
    1 => ['expires' => true],
    2 => ['expires' => true],
]);
```

<a name="transactional-pivot-operations"></a>
#### عمليات pivot ضمن transaction

لكل عملية من عمليات pivot المذكورة أعلاه نسخة `OrFail` (وهي `attachOrFail` و`detachOrFail` و`syncOrFail` و`syncWithoutDetachingOrFail` و`toggleOrFail`) تغلّف العملية داخل transaction في قاعدة البيانات، بحيث يُتراجَع تلقائيًا (rollback) عن جميع التغييرات إذا رُمي استثناء (exception):

```php
$user->roles()->attachOrFail([1, 2, 3]);

$user->roles()->syncOrFail([1, 2, 3]);
```

<a name="updating-a-record-on-the-intermediate-table"></a>
#### تحديث سجل في الجدول الوسيط

إذا احتجت إلى تحديث صف موجود في الجدول الوسيط لعلاقتك (relationship)، يمكنك استخدام الدالة `updateExistingPivot`. تقبل هذه الدالة المفتاح الأجنبي (foreign key) للسجل الوسيط ومصفوفة (array) بالسمات (attribute) المراد تحديثها:

```php
$user = User::find(1);

$user->roles()->updateExistingPivot($roleId, [
    'active' => false,
]);
```

<a name="touching-parent-timestamps"></a>
## تحديث الطوابع الزمنية للـ models الأب

عندما يعرّف model علاقة `belongsTo` أو `belongsToMany` مع model آخر، مثل `Comment` الذي ينتمي إلى `Post`، يكون من المفيد أحيانًا تحديث الطابع الزمني للـ model الأب (parent) عند تحديث الـ model الابن (child).

فمثلًا، عند تحديث الـ model `Comment`، قد ترغب في «تحديث» (touch) الطابع الزمني `updated_at` للـ model `Post` المالك تلقائيًا ليصبح التاريخ والوقت الحاليين. لتحقيق ذلك، يمكنك استخدام سمة (attribute) PHP باسم `Touches` في الـ model الابن، تحدّد فيها أسماء العلاقات (relationship) التي ينبغي تحديث طوابعها الزمنية `updated_at` عند تحديث الـ model الابن:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Touches;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Touches(['post'])]
class Comment extends Model
{
    /**
     * Get the post that the comment belongs to.
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }
}
```

> [!WARNING]
> لن تُحدَّث الطوابع الزمنية للـ models الأب إلا إذا حُدِّث الـ model الابن باستخدام الدالة `save` في Eloquent.
