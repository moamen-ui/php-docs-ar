# Eloquent: العلاقات

- [مقدمة](#introduction)
- [تعريف العلاقات](#defining-relationships)
    - [واحد إلى واحد / Has One](#one-to-one)
    - [واحد إلى متعدد / Has Many](#one-to-many)
    - [واحد إلى متعدد (عكسي) / Belongs To](#one-to-many-inverse)
    - [واحد من متعدد](#has-one-of-many)
    - [واحد عبر وسيط](#has-one-through)
    - [متعدد عبر وسيط](#has-many-through)
- [العلاقات المقيّدة بنطاق](#scoped-relationships)
- [علاقات متعدد إلى متعدد](#many-to-many)
    - [جلب أعمدة الجدول الوسيط](#retrieving-intermediate-table-columns)
    - [تصفية الاستعلامات عبر أعمدة الجدول الوسيط](#filtering-queries-via-intermediate-table-columns)
    - [ترتيب الاستعلامات عبر أعمدة الجدول الوسيط](#ordering-queries-via-intermediate-table-columns)
    - [تعريف نماذج مخصصة للجدول الوسيط](#defining-custom-intermediate-table-models)
        - [تعبئة علاقات pivot تلقائيًا](#automatically-hydrating-pivot-relationships)
- [العلاقات متعددة الأشكال](#polymorphic-relationships)
    - [واحد إلى واحد (متعددة الأشكال)](#one-to-one-polymorphic-relations)
    - [واحد إلى متعدد (متعددة الأشكال)](#one-to-many-polymorphic-relations)
    - [واحد من متعدد (متعددة الأشكال)](#one-of-many-polymorphic-relations)
    - [متعدد إلى متعدد (متعددة الأشكال)](#many-to-many-polymorphic-relations)
    - [الأنواع المخصصة في العلاقات متعددة الأشكال](#custom-polymorphic-types)
- [العلاقات الديناميكية](#dynamic-relationships)
- [الاستعلام عن العلاقات](#querying-relations)
    - [توابع العلاقات مقابل الخصائص الديناميكية](#relationship-methods-vs-dynamic-properties)
    - [الاستعلام عن وجود العلاقة](#querying-relationship-existence)
    - [الاستعلام عن غياب العلاقة](#querying-relationship-absence)
    - [الاستعلام عن علاقات Morph To](#querying-morph-to-relationships)
- [تجميع بيانات النماذج المرتبطة](#aggregating-related-models)
    - [عدّ النماذج المرتبطة](#counting-related-models)
    - [دوال التجميع الأخرى](#other-aggregate-functions)
    - [عدّ النماذج المرتبطة في علاقات Morph To](#counting-related-models-on-morph-to-relationships)
- [التحميل المبكر](#eager-loading)
    - [تقييد التحميل المبكر](#constraining-eager-loads)
    - [التحميل المبكر الكسول](#lazy-eager-loading)
    - [التحميل المبكر التلقائي](#automatic-eager-loading)
    - [منع التحميل الكسول](#preventing-lazy-loading)
- [إدراج النماذج المرتبطة وتحديثها](#inserting-and-updating-related-models)
    - [التابع `save`](#the-save-method)
    - [التابع `create`](#the-create-method)
    - [علاقات الانتماء (Belongs To)](#updating-belongs-to-relationships)
    - [علاقات متعدد إلى متعدد](#updating-many-to-many-relationships)
- [تحديث الطوابع الزمنية للنماذج الأب](#touching-parent-timestamps)

<a name="introduction"></a>
## مقدمة

غالبًا ما ترتبط جداول قاعدة البيانات ببعضها. فمثلًا، قد يحتوي منشور في مدونة على تعليقات كثيرة، وقد يرتبط الطلب بالمستخدم الذي أنشأه. يجعل Eloquent إدارة هذه العلاقات والتعامل معها أمرًا سهلًا، ويدعم مجموعة من العلاقات الشائعة:

<div class="content-list" markdown="1">

- [واحد إلى واحد](#one-to-one)
- [واحد إلى متعدد](#one-to-many)
- [متعدد إلى متعدد](#many-to-many)
- [واحد عبر وسيط](#has-one-through)
- [متعدد عبر وسيط](#has-many-through)
- [واحد إلى واحد (متعددة الأشكال)](#one-to-one-polymorphic-relations)
- [واحد إلى متعدد (متعددة الأشكال)](#one-to-many-polymorphic-relations)
- [متعدد إلى متعدد (متعددة الأشكال)](#many-to-many-polymorphic-relations)

</div>

<a name="defining-relationships"></a>
## تعريف العلاقات

تُعرَّف علاقات Eloquent على أنها توابع داخل أصناف نماذج Eloquent. وبما أن العلاقات تعمل أيضًا [منشئات استعلامات (query builders)](/docs/{{version}}/queries) قوية، فإن تعريفها على شكل توابع يمنحك تسلسل استدعاءات (method chaining) وقدرات استعلام قوية. فمثلًا، يمكننا إضافة قيود استعلام أخرى على علاقة `posts` هذه عبر تسلسل الاستدعاءات:

```php
$user->posts()->where('active', 1)->get();
```

لكن قبل التعمق في استخدام العلاقات، لنتعلم كيف نعرّف كل نوع من العلاقات التي يدعمها Eloquent.

<a name="one-to-one"></a>
### واحد إلى واحد / Has One

علاقة واحد إلى واحد هي نوع أساسي جدًا من علاقات قاعدة البيانات. فمثلًا، قد يرتبط نموذج `User` بنموذج `Phone` واحد. لتعريف هذه العلاقة، سنضع تابعًا باسم `phone` في نموذج `User`. ينبغي أن يستدعي التابع `phone` التابع `hasOne` وأن يُرجع نتيجته. يتوفر التابع `hasOne` لنموذجك عبر الصنف الأساسي `Illuminate\Database\Eloquent\Model`:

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

الوسيط الأول الذي يُمرَّر إلى التابع `hasOne` هو اسم صنف النموذج المرتبط. وبعد تعريف العلاقة، يمكننا جلب السجل المرتبط باستخدام الخصائص الديناميكية (dynamic properties) في Eloquent. تتيح لك الخصائص الديناميكية الوصول إلى توابع العلاقات كما لو كانت خصائص معرّفة في النموذج:

```php
$phone = User::find(1)->phone;
```

يحدّد Eloquent المفتاح الأجنبي للعلاقة اعتمادًا على اسم النموذج الأب. في هذه الحالة، يُفترض تلقائيًا أن نموذج `Phone` يحتوي على مفتاح أجنبي اسمه `user_id`. إذا أردت تجاوز (override) هذا العرف، يمكنك تمرير وسيط ثانٍ إلى التابع `hasOne`:

```php
return $this->hasOne(Phone::class, 'foreign_key');
```

بالإضافة إلى ذلك، يفترض Eloquent أن قيمة المفتاح الأجنبي يجب أن تطابق قيمة عمود المفتاح الأساسي في النموذج الأب. بعبارة أخرى، سيبحث Eloquent عن قيمة العمود `id` للمستخدم في العمود `user_id` ضمن سجل `Phone`. إذا أردت أن تستخدم العلاقة قيمة مفتاح أساسي غير `id` أو غير المفتاح الأساسي لنموذجك، يمكنك تمرير وسيط ثالث إلى التابع `hasOne`:

```php
return $this->hasOne(Phone::class, 'foreign_key', 'local_key');
```

<a name="one-to-one-defining-the-inverse-of-the-relationship"></a>
#### تعريف العلاقة العكسية

إذن، يمكننا الوصول إلى نموذج `Phone` من نموذج `User`. والآن لنعرّف علاقة في نموذج `Phone` تتيح لنا الوصول إلى المستخدم الذي يملك الهاتف. يمكننا تعريف العلاقة العكسية لعلاقة `hasOne` باستخدام التابع `belongsTo`:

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

عند استدعاء التابع `user`، سيحاول Eloquent إيجاد نموذج `User` تطابق قيمة `id` فيه قيمة العمود `user_id` في نموذج `Phone`.

يحدّد Eloquent اسم المفتاح الأجنبي بفحص اسم تابع العلاقة وإلحاق `_id` بهذا الاسم. لذلك يفترض Eloquent في هذه الحالة أن نموذج `Phone` يحتوي على عمود `user_id`. لكن إذا لم يكن المفتاح الأجنبي في نموذج `Phone` هو `user_id`، يمكنك تمرير اسم مفتاح مخصص وسيطًا ثانيًا إلى التابع `belongsTo`:

```php
/**
 * Get the user that owns the phone.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class, 'foreign_key');
}
```

إذا كان النموذج الأب لا يستخدم `id` مفتاحًا أساسيًا، أو أردت إيجاد النموذج المرتبط عبر عمود مختلف، فيمكنك تمرير وسيط ثالث إلى التابع `belongsTo` تحدّد فيه المفتاح المخصص في جدول النموذج الأب:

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
### واحد إلى متعدد / Has Many

تُستخدم علاقة واحد إلى متعدد لتعريف العلاقات التي يكون فيها نموذج واحد أبًا لنموذج فرعي واحد أو أكثر. فمثلًا، قد يحتوي منشور في مدونة على عدد لا نهائي من التعليقات. وككل علاقات Eloquent الأخرى، تُعرَّف علاقات واحد إلى متعدد بتعريف تابع في نموذج Eloquent:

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

تذكّر أن Eloquent سيحدّد تلقائيًا عمود المفتاح الأجنبي المناسب في نموذج `Comment`. وفق العرف، يأخذ Eloquent اسم النموذج الأب بصيغة «snake case» ويلحق به `_id`. لذلك يفترض Eloquent في هذا المثال أن عمود المفتاح الأجنبي في نموذج `Comment` هو `post_id`.

بعد تعريف تابع العلاقة، يمكننا الوصول إلى [المجموعة (collection)](/docs/{{version}}/eloquent-collections) من التعليقات المرتبطة عبر الخاصية `comments`. تذكّر أنه بما أن Eloquent يوفّر «خصائص العلاقات الديناميكية»، يمكننا الوصول إلى توابع العلاقات كما لو كانت معرّفة كخصائص في النموذج:

```php
use App\Models\Post;

$comments = Post::find(1)->comments;

foreach ($comments as $comment) {
    // ...
}
```

وبما أن جميع العلاقات تعمل أيضًا كمنشئات استعلامات، يمكنك إضافة قيود أخرى إلى استعلام العلاقة باستدعاء التابع `comments` ثم متابعة تسلسل الشروط على الاستعلام:

```php
$comment = Post::find(1)->comments()
    ->where('title', 'foo')
    ->first();
```

وكما في التابع `hasOne`، يمكنك أيضًا تجاوز المفتاح الأجنبي والمفتاح المحلي بتمرير وسائط إضافية إلى التابع `hasMany`:

```php
return $this->hasMany(Comment::class, 'foreign_key');

return $this->hasMany(Comment::class, 'foreign_key', 'local_key');
```

<a name="automatically-hydrating-parent-models-on-children"></a>
#### تعبئة النماذج الأب تلقائيًا في النماذج الفرعية

حتى عند استخدام التحميل المبكر (eager loading) في Eloquent، قد تظهر مشكلة استعلامات «N + 1» إذا حاولت الوصول إلى النموذج الأب من نموذج فرعي أثناء التكرار على النماذج الفرعية:

```php
$posts = Post::with('comments')->get();

foreach ($posts as $post) {
    foreach ($post->comments as $comment) {
        echo $comment->post->title;
    }
}
```

في المثال أعلاه، ظهرت مشكلة استعلامات «N + 1» لأنه رغم تحميل التعليقات تحميلًا مبكرًا لكل نموذج `Post`، فإن Eloquent لا يعبّئ النموذج الأب `Post` تلقائيًا في كل نموذج `Comment` فرعي.

إذا أردت أن يعبّئ Eloquent النماذج الأب تلقائيًا في نماذجها الفرعية، يمكنك استدعاء التابع `chaperone` عند تعريف علاقة `hasMany`:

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

أو إذا أردت تفعيل التعبئة التلقائية للنموذج الأب وقت التنفيذ فقط، يمكنك استدعاء التابع `chaperone` عند التحميل المبكر للعلاقة:

```php
use App\Models\Post;

$posts = Post::with([
    'comments' => fn ($comments) => $comments->chaperone(),
])->get();
```

<a name="one-to-many-inverse"></a>
### واحد إلى متعدد (عكسي) / Belongs To

بعد أن أصبح بإمكاننا الوصول إلى جميع تعليقات المنشور، لنعرّف علاقة تتيح للتعليق الوصول إلى المنشور الأب. لتعريف العلاقة العكسية لعلاقة `hasMany`، عرّف تابع علاقة في النموذج الفرعي يستدعي التابع `belongsTo`:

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

بعد تعريف العلاقة، يمكننا جلب المنشور الأب لتعليق ما عبر الوصول إلى «خاصية العلاقة الديناميكية» `post`:

```php
use App\Models\Comment;

$comment = Comment::find(1);

return $comment->post->title;
```

في المثال أعلاه، سيحاول Eloquent إيجاد نموذج `Post` تطابق قيمة `id` فيه قيمة العمود `post_id` في نموذج `Comment`.

يحدّد Eloquent اسم المفتاح الأجنبي الافتراضي بفحص اسم تابع العلاقة وإلحاق `_` به متبوعًا باسم عمود المفتاح الأساسي في النموذج الأب. لذلك يفترض Eloquent في هذا المثال أن المفتاح الأجنبي لنموذج `Post` في جدول `comments` هو `post_id`.

لكن إذا كان المفتاح الأجنبي لعلاقتك لا يتبع هذه الأعراف، يمكنك تمرير اسم مفتاح أجنبي مخصص وسيطًا ثانيًا إلى التابع `belongsTo`:

```php
/**
 * Get the post that owns the comment.
 */
public function post(): BelongsTo
{
    return $this->belongsTo(Post::class, 'foreign_key');
}
```

وإذا كان النموذج الأب لا يستخدم `id` مفتاحًا أساسيًا، أو أردت إيجاد النموذج المرتبط عبر عمود مختلف، يمكنك تمرير وسيط ثالث إلى التابع `belongsTo` تحدّد فيه المفتاح المخصص في جدول النموذج الأب:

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
#### النماذج الافتراضية

تتيح لك العلاقات `belongsTo` و`hasOne` و`hasOneThrough` و`morphOne` تعريف نموذج افتراضي يُرجَع إذا كانت العلاقة المعنية `null`. يُعرف هذا النمط غالبًا باسم [نمط الكائن الفارغ (Null Object pattern)](https://en.wikipedia.org/wiki/Null_Object_pattern)، ويمكنه أن يساعد في إزالة الفحوص الشرطية من شيفرتك. في المثال التالي، ستُرجع علاقة `user` نموذج `App\Models\User` فارغًا إذا لم يكن هناك مستخدم مرتبط بنموذج `Post`:

```php
/**
 * Get the author of the post.
 */
public function user(): BelongsTo
{
    return $this->belongsTo(User::class)->withDefault();
}
```

لتعبئة النموذج الافتراضي بسمات، يمكنك تمرير مصفوفة أو دالة مغلقة (closure) إلى التابع `withDefault`:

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
#### الاستعلام عن علاقات Belongs To

عند الاستعلام عن الأبناء في علاقة «belongs to»، يمكنك بناء جملة `where` يدويًا لجلب نماذج Eloquent المطابقة:

```php
use App\Models\Post;

$posts = Post::where('user_id', $user->id)->get();
```

لكنك قد تجد أن استخدام التابع `whereBelongsTo` أكثر راحة، إذ يحدّد تلقائيًا العلاقة والمفتاح الأجنبي المناسبين للنموذج المعطى:

```php
$posts = Post::whereBelongsTo($user)->get();
```

يمكنك أيضًا تمرير نسخة من [مجموعة](/docs/{{version}}/eloquent-collections) إلى التابع `whereBelongsTo`. عندها سيجلب Laravel النماذج التي تنتمي إلى أي من النماذج الأب الموجودة في المجموعة:

```php
$users = User::where('vip', true)->get();

$posts = Post::whereBelongsTo($users)->get();
```

افتراضيًا، يحدّد Laravel العلاقة المرتبطة بالنموذج المعطى اعتمادًا على اسم صنف النموذج؛ لكن يمكنك تحديد اسم العلاقة يدويًا بتمريره وسيطًا ثانيًا إلى التابع `whereBelongsTo`:

```php
$posts = Post::whereBelongsTo($user, 'author')->get();
```

<a name="has-one-of-many"></a>
### واحد من متعدد

أحيانًا يكون للنموذج نماذج مرتبطة كثيرة، لكنك تريد جلب النموذج المرتبط «الأحدث» أو «الأقدم» في العلاقة بسهولة. فمثلًا، قد يرتبط نموذج `User` بنماذج `Order` كثيرة، لكنك تريد تعريف طريقة مريحة للتعامل مع أحدث طلب أنشأه المستخدم. يمكنك تحقيق ذلك باستخدام علاقة `hasOne` مع توابع `ofMany`:

```php
/**
 * Get the user's most recent order.
 */
public function latestOrder(): HasOne
{
    return $this->hasOne(Order::class)->latestOfMany();
}
```

وبالمثل، يمكنك تعريف تابع لجلب النموذج المرتبط «الأقدم»، أي الأول، في العلاقة:

```php
/**
 * Get the user's oldest order.
 */
public function oldestOrder(): HasOne
{
    return $this->hasOne(Order::class)->oldestOfMany();
}
```

افتراضيًا، يجلب التابعان `latestOfMany` و`oldestOfMany` النموذج المرتبط الأحدث أو الأقدم بالاعتماد على المفتاح الأساسي للنموذج، ويجب أن يكون قابلًا للترتيب. لكنك قد ترغب أحيانًا في جلب نموذج واحد من علاقة أكبر باستخدام معيار ترتيب مختلف.

فمثلًا، باستخدام التابع `ofMany` يمكنك جلب أغلى طلب للمستخدم. يقبل التابع `ofMany` العمود القابل للترتيب وسيطًا أول، والدالة التجميعية (`min` أو `max`) التي تُطبَّق عند الاستعلام عن النموذج المرتبط وسيطًا ثانيًا:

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
> بما أن PostgreSQL لا يدعم تنفيذ الدالة `MAX` على أعمدة UUID، فلا يمكن حاليًا استخدام علاقات «واحد من متعدد» (one-of-many) مع أعمدة UUID في PostgreSQL.

<a name="converting-many-relationships-to-has-one-relationships"></a>
#### تحويل علاقات «متعدد» إلى علاقات Has One

غالبًا، عند جلب نموذج واحد باستخدام التوابع `latestOfMany` أو `oldestOfMany` أو `ofMany`، تكون قد عرّفت بالفعل علاقة «has many» للنموذج نفسه. ولتسهيل ذلك، يتيح لك Laravel تحويل هذه العلاقة بسهولة إلى علاقة «has one» باستدعاء التابع `one` على العلاقة:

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

يمكنك أيضًا استخدام التابع `one` لتحويل علاقات `HasManyThrough` إلى علاقات `HasOneThrough`:

```php
public function latestDeployment(): HasOneThrough
{
    return $this->deployments()->one()->latestOfMany();
}
```

<a name="advanced-has-one-of-many-relationships"></a>
#### علاقات Has One of Many المتقدمة

يمكن بناء علاقات «has one of many» أكثر تقدمًا. فمثلًا، قد يرتبط نموذج `Product` بنماذج `Price` كثيرة تبقى محفوظة في النظام حتى بعد نشر أسعار جديدة. بالإضافة إلى ذلك، قد تُنشر بيانات الأسعار الجديدة للمنتج مسبقًا لتصبح سارية في تاريخ مستقبلي عبر العمود `published_at`.

وخلاصة القول، نحتاج إلى جلب أحدث سعر منشور بشرط ألا يكون تاريخ نشره في المستقبل. بالإضافة إلى ذلك، إذا كان لسعرين تاريخ النشر نفسه، فسنفضّل السعر ذا المعرّف (ID) الأكبر. ولتحقيق ذلك، يجب أن نمرّر مصفوفة إلى التابع `ofMany` تحتوي على الأعمدة القابلة للترتيب التي تحدد أحدث سعر. وبالإضافة إلى ذلك، سنمرّر دالة مغلقة وسيطًا ثانيًا إلى التابع `ofMany`. ستتولى هذه الدالة إضافة قيود تاريخ النشر إلى استعلام العلاقة:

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
### واحد عبر وسيط

تعرّف علاقة «has-one-through» علاقة واحد إلى واحد مع نموذج آخر. لكنها تعني أن النموذج المعرِّف يمكن مطابقته مع نسخة واحدة من نموذج آخر بالمرور _عبر_ نموذج ثالث.

فمثلًا، في تطبيق لورشة تصليح مركبات، قد يرتبط كل نموذج `Mechanic` بنموذج `Car` واحد، وقد يرتبط كل نموذج `Car` بنموذج `Owner` واحد. ورغم أنه لا توجد علاقة مباشرة في قاعدة البيانات بين الميكانيكي والمالك، يستطيع الميكانيكي الوصول إلى المالك _عبر_ نموذج `Car`. لنلقِ نظرة على الجداول اللازمة لتعريف هذه العلاقة:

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

بعد أن فحصنا بنية الجداول الخاصة بالعلاقة، لنعرّف العلاقة في نموذج `Mechanic`:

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

الوسيط الأول الذي يُمرَّر إلى التابع `hasOneThrough` هو اسم النموذج النهائي الذي نريد الوصول إليه، أما الوسيط الثاني فهو اسم النموذج الوسيط.

أو، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع النماذج المشاركة في العلاقة، فيمكنك تعريف علاقة «has-one-through» بأسلوب سلس (fluent) باستدعاء التابع `through` وتمرير أسماء تلك العلاقات. فمثلًا، إذا كان في نموذج `Mechanic` علاقة `cars` وفي نموذج `Car` علاقة `owner`، فيمكنك تعريف علاقة «has-one-through» تربط الميكانيكي بالمالك على النحو التالي:

```php
// String based syntax...
return $this->through('cars')->has('owner');

// Dynamic syntax...
return $this->throughCars()->hasOwner();
```

<a name="has-one-through-key-conventions"></a>
#### أعراف المفاتيح

تُستخدم أعراف المفاتيح الأجنبية المعتادة في Eloquent عند تنفيذ استعلامات العلاقة. إذا أردت تخصيص مفاتيح العلاقة، يمكنك تمريرها وسيطين ثالثًا ورابعًا إلى التابع `hasOneThrough`. الوسيط الثالث هو اسم المفتاح الأجنبي في النموذج الوسيط، والوسيط الرابع هو اسم المفتاح الأجنبي في النموذج النهائي. أما الوسيط الخامس فهو المفتاح المحلي، والوسيط السادس هو المفتاح المحلي للنموذج الوسيط:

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

أو، كما ورد سابقًا، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع النماذج المشاركة في العلاقة، فيمكنك تعريف علاقة «has-one-through» بأسلوب سلس باستدعاء التابع `through` وتمرير أسماء تلك العلاقات. يتميز هذا الأسلوب بإعادة استخدام أعراف المفاتيح المعرّفة أصلًا في العلاقات الموجودة:

```php
// String based syntax...
return $this->through('cars')->has('owner');

// Dynamic syntax...
return $this->throughCars()->hasOwner();
```

<a name="has-many-through"></a>
### متعدد عبر وسيط

توفّر علاقة «has-many-through» طريقة مريحة للوصول إلى علاقات بعيدة عبر علاقة وسيطة. فمثلًا، لنفترض أننا نبني منصة نشر مثل [Laravel Cloud](https://cloud.laravel.com). قد يصل نموذج `Application` إلى نماذج `Deployment` كثيرة عبر نموذج وسيط هو `Environment`. وباستخدام هذا المثال، يمكنك بسهولة جمع جميع عمليات النشر لتطبيق معيّن. لنلقِ نظرة على الجداول اللازمة لتعريف هذه العلاقة:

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

بعد أن فحصنا بنية الجداول الخاصة بالعلاقة، لنعرّف العلاقة في نموذج `Application`:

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

الوسيط الأول الذي يُمرَّر إلى التابع `hasManyThrough` هو اسم النموذج النهائي الذي نريد الوصول إليه، أما الوسيط الثاني فهو اسم النموذج الوسيط.

أو، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع النماذج المشاركة في العلاقة، فيمكنك تعريف علاقة «has-many-through» بأسلوب سلس باستدعاء التابع `through` وتمرير أسماء تلك العلاقات. فمثلًا، إذا كان في نموذج `Application` علاقة `environments` وفي نموذج `Environment` علاقة `deployments`، فيمكنك تعريف علاقة «has-many-through» تربط التطبيق بعمليات النشر على النحو التالي:

```php
// String based syntax...
return $this->through('environments')->has('deployments');

// Dynamic syntax...
return $this->throughEnvironments()->hasDeployments();
```

مع أن جدول نموذج `Deployment` لا يحتوي على عمود `application_id`، فإن علاقة `hasManyThrough` تتيح الوصول إلى عمليات نشر التطبيق عبر `$application->deployments`. ولجلب هذه النماذج، يفحص Eloquent عمود `application_id` في جدول النموذج الوسيط `Environment`. وبعد إيجاد معرّفات البيئات المعنية، تُستخدم هذه المعرّفات للاستعلام عن جدول نموذج `Deployment`.

<a name="has-many-through-key-conventions"></a>
#### أعراف المفاتيح

تُستخدم أعراف المفاتيح الأجنبية المعتادة في Eloquent عند تنفيذ استعلامات العلاقة. إذا أردت تخصيص مفاتيح العلاقة، يمكنك تمريرها وسيطين ثالثًا ورابعًا إلى التابع `hasManyThrough`. الوسيط الثالث هو اسم المفتاح الأجنبي في النموذج الوسيط، والوسيط الرابع هو اسم المفتاح الأجنبي في النموذج النهائي. أما الوسيط الخامس فهو المفتاح المحلي، والوسيط السادس هو المفتاح المحلي للنموذج الوسيط:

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

أو، كما ورد سابقًا، إذا كانت العلاقات المعنية معرّفة أصلًا في جميع النماذج المشاركة في العلاقة، فيمكنك تعريف علاقة «has-many-through» بأسلوب سلس باستدعاء التابع `through` وتمرير أسماء تلك العلاقات. يتميز هذا الأسلوب بإعادة استخدام أعراف المفاتيح المعرّفة أصلًا في العلاقات الموجودة:

```php
// String based syntax...
return $this->through('environments')->has('deployments');

// Dynamic syntax...
return $this->throughEnvironments()->hasDeployments();
```

<a name="scoped-relationships"></a>
### العلاقات المقيّدة بنطاق

من الشائع أن تضاف إلى النماذج توابع إضافية تقيّد العلاقات. فمثلًا، قد تضيف تابع `featuredPosts` إلى نموذج `User` يقيّد علاقة `posts` الأعم بقيد `where` إضافي:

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

لكن إذا حاولت إنشاء نموذج عبر التابع `featuredPosts`، فلن تُضبط السمة `featured` فيه على `true`. وإذا أردت إنشاء نماذج عبر توابع العلاقات مع تحديد السمات التي ينبغي إضافتها إلى جميع النماذج المنشأة عبر تلك العلاقة، فيمكنك استخدام التابع `withAttributes` عند بناء استعلام العلاقة:

```php
/**
 * Get the user's featured posts.
 */
public function featuredPosts(): HasMany
{
    return $this->posts()->withAttributes(['featured' => true]);
}
```

يضيف التابع `withAttributes` شروط `where` إلى الاستعلام باستخدام السمات المعطاة، كما يضيف السمات المعطاة إلى أي نماذج تُنشأ عبر تابع العلاقة:

```php
$post = $user->featuredPosts()->create(['title' => 'Featured Post']);

$post->featured; // true
```

ولتوجيه التابع `withAttributes` إلى ألا يضيف شروط `where` إلى الاستعلام، يمكنك ضبط الوسيط `asConditions` على `false`:

```php
return $this->posts()->withAttributes(['featured' => true], asConditions: false);
```

<a name="many-to-many"></a>
## علاقات متعدد إلى متعدد

علاقات متعدد إلى متعدد أكثر تعقيدًا قليلًا من علاقتي `hasOne` و`hasMany`. ومثال عليها مستخدم له أدوار كثيرة، وهذه الأدوار يشترك فيها مستخدمون آخرون في التطبيق. فمثلًا، قد يُسنَد إلى مستخدم دورا «Author» و«Editor»؛ لكن يمكن أيضًا إسناد هذين الدورين إلى مستخدمين آخرين. أي أن للمستخدم أدوارًا كثيرة، وللدور مستخدمين كثيرين.

<a name="many-to-many-table-structure"></a>
#### بنية الجداول

لتعريف هذه العلاقة، نحتاج إلى ثلاثة جداول في قاعدة البيانات: `users` و`roles` و`role_user`. يُشتق اسم جدول `role_user` من الترتيب الأبجدي لأسماء النماذج المرتبطة، ويحتوي على العمودين `user_id` و`role_id`. يُستخدم هذا الجدول كجدول وسيط يربط المستخدمين بالأدوار.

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
#### بنية النموذج

تُعرَّف علاقات متعدد إلى متعدد بكتابة تابع يُرجع نتيجة التابع `belongsToMany`. يوفّر الصنف الأساسي `Illuminate\Database\Eloquent\Model` التابع `belongsToMany`، وتستخدمه جميع نماذج Eloquent في تطبيقك. فمثلًا، لنعرّف التابع `roles` في نموذج `User`. الوسيط الأول الذي يُمرَّر إلى هذا التابع هو اسم صنف النموذج المرتبط:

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

بعد تعريف العلاقة، يمكنك الوصول إلى أدوار المستخدم عبر خاصية العلاقة الديناميكية `roles`:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->roles as $role) {
    // ...
}
```

وبما أن جميع العلاقات تعمل أيضًا كمنشئات استعلامات، يمكنك إضافة قيود أخرى إلى استعلام العلاقة باستدعاء التابع `roles` ثم متابعة تسلسل الشروط على الاستعلام:

```php
$roles = User::find(1)->roles()->orderBy('name')->get();
```

لتحديد اسم الجدول الوسيط للعلاقة، يضم Eloquent اسمَي النموذجين المرتبطين بترتيب أبجدي. لكن يمكنك تجاوز هذا العرف بتمرير وسيط ثانٍ إلى التابع `belongsToMany`:

```php
return $this->belongsToMany(Role::class, 'role_user');
```

بالإضافة إلى تخصيص اسم الجدول الوسيط، يمكنك أيضًا تخصيص أسماء أعمدة المفاتيح في الجدول بتمرير وسائط إضافية إلى التابع `belongsToMany`. الوسيط الثالث هو اسم المفتاح الأجنبي للنموذج الذي تعرّف العلاقة فيه، والوسيط الرابع هو اسم المفتاح الأجنبي للنموذج الذي تربط به:

```php
return $this->belongsToMany(Role::class, 'role_user', 'user_id', 'role_id');
```

<a name="many-to-many-defining-the-inverse-of-the-relationship"></a>
#### تعريف العلاقة العكسية

لتعريف «العكس» في علاقة متعدد إلى متعدد، عرّف تابعًا في النموذج المرتبط يُرجع هو أيضًا نتيجة التابع `belongsToMany`. ولإكمال مثال المستخدم والدور، لنعرّف التابع `users` في نموذج `Role`:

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

كما ترى، تُعرَّف العلاقة بالطريقة نفسها تمامًا كما في نظيرتها في نموذج `User`، باستثناء الإشارة إلى نموذج `App\Models\User`. وبما أننا نعيد استخدام التابع `belongsToMany`، فإن جميع خيارات تخصيص الجداول والمفاتيح المعتادة متاحة عند تعريف «عكس» علاقات متعدد إلى متعدد.

<a name="retrieving-intermediate-table-columns"></a>
### جلب أعمدة الجدول الوسيط

كما تعلمت سابقًا، يتطلب التعامل مع علاقات متعدد إلى متعدد وجود جدول وسيط. ويوفّر Eloquent طرقًا مفيدة جدًا للتعامل مع هذا الجدول. فمثلًا، لنفترض أن نموذج `User` يرتبط بنماذج `Role` كثيرة. بعد الوصول إلى هذه العلاقة، يمكننا الوصول إلى الجدول الوسيط عبر السمة `pivot` في النماذج:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->roles as $role) {
    echo $role->pivot->created_at;
}
```

لاحظ أن كل نموذج `Role` نجلبه تُسنَد إليه تلقائيًا سمة `pivot`. تحتوي هذه السمة على نموذج يمثّل الجدول الوسيط.

افتراضيًا، لا توجد في نموذج `pivot` سوى مفاتيح النموذجين. إذا كان جدولك الوسيط يحتوي على سمات إضافية، فيجب تحديدها عند تعريف العلاقة:

```php
return $this->belongsToMany(Role::class)->withPivot('active', 'created_by');
```

إذا أردت أن يحتوي جدولك الوسيط على الطابعين الزمنيين `created_at` و`updated_at` بحيث يحدّثهما Eloquent تلقائيًا، فاستدعِ التابع `withTimestamps` عند تعريف العلاقة:

```php
return $this->belongsToMany(Role::class)->withTimestamps();
```

> [!WARNING]
> يجب أن تحتوي الجداول الوسيطة التي تستخدم الطوابع الزمنية التي يحدّثها Eloquent تلقائيًا على العمودين `created_at` و`updated_at` معًا.

<a name="customizing-the-pivot-attribute-name"></a>
#### تخصيص اسم السمة `pivot`

كما ذُكر سابقًا، يمكن الوصول إلى سمات الجدول الوسيط في النماذج عبر السمة `pivot`. لكن يمكنك تخصيص اسم هذه السمة ليعكس بشكل أفضل غرضها في تطبيقك.

فمثلًا، إذا كان تطبيقك يحتوي على مستخدمين يمكنهم الاشتراك في برامج بودكاست، فمن المرجح أن بين المستخدمين وبرامج البودكاست علاقة متعدد إلى متعدد. في هذه الحالة، قد ترغب في إعادة تسمية سمة الجدول الوسيط إلى `subscription` بدلًا من `pivot`. يمكنك فعل ذلك باستخدام التابع `as` عند تعريف العلاقة:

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
### تصفية الاستعلامات عبر أعمدة الجدول الوسيط

يمكنك أيضًا تصفية النتائج التي تُرجعها استعلامات علاقة `belongsToMany` باستخدام التوابع `wherePivot` و`wherePivotIn` و`wherePivotNotIn` و`wherePivotBetween` و`wherePivotNotBetween` و`wherePivotNull` و`wherePivotNotNull` عند تعريف العلاقة:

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
> عند التصفية بقيمة في الجدول الوسيط (pivot) تأتي من مدخلات المستخدم، يجب أن تحدّد معامل المقارنة (operator) صراحةً دائمًا: `->wherePivot('invite_code', '=', $code)`.

يضيف التابع `wherePivot` قيد `where` إلى الاستعلام، لكنه لا يضيف القيمة المحددة عند إنشاء نماذج جديدة عبر العلاقة المعرّفة. إذا كنت تحتاج إلى الاستعلام وإنشاء العلاقات بقيمة pivot معيّنة في آن واحد، فيمكنك استخدام التابع `withPivotValue`:

```php
return $this->belongsToMany(Role::class)
    ->withPivotValue('approved', 1);
```

<a name="ordering-queries-via-intermediate-table-columns"></a>
### ترتيب الاستعلامات عبر أعمدة الجدول الوسيط

يمكنك ترتيب النتائج التي تُرجعها استعلامات علاقة `belongsToMany` باستخدام التابعين `orderByPivot` و`orderByPivotDesc`. في المثال التالي، سنجلب جميع أحدث الشارات للمستخدم:

```php
return $this->belongsToMany(Badge::class)
    ->where('rank', 'gold')
    ->orderByPivotDesc('created_at');
```

<a name="defining-custom-intermediate-table-models"></a>
### تعريف نماذج مخصصة للجدول الوسيط

إذا أردت تعريف نموذج مخصص يمثّل الجدول الوسيط في علاقة متعدد إلى متعدد، يمكنك استدعاء التابع `using` عند تعريف العلاقة. تتيح لك نماذج pivot المخصصة تعريف سلوك إضافي في نموذج pivot، مثل التوابع وتحويلات النوع (casts).

ينبغي أن توسّع نماذج pivot المخصصة لعلاقات متعدد إلى متعدد الصنف `Illuminate\Database\Eloquent\Relations\Pivot`، بينما ينبغي أن توسّع نماذج pivot المخصصة لعلاقات متعدد إلى متعدد متعددة الأشكال الصنف `Illuminate\Database\Eloquent\Relations\MorphPivot`. فمثلًا، يمكننا تعريف نموذج `Role` يستخدم نموذج pivot مخصصًا باسم `RoleUser`:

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

عند تعريف نموذج `RoleUser`، ينبغي أن توسّع الصنف `Illuminate\Database\Eloquent\Relations\Pivot`:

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
> لا يمكن لنماذج pivot استخدام السمة (trait) `SoftDeletes`. إذا احتجت إلى الحذف الناعم (soft delete) لسجلات pivot، ففكّر في تحويل نموذج pivot إلى نموذج Eloquent فعلي.

<a name="custom-pivot-models-and-incrementing-ids"></a>
#### نماذج pivot المخصصة والمعرّفات المتزايدة

إذا عرّفت علاقة متعدد إلى متعدد تستخدم نموذج pivot مخصصًا، وكان لنموذج pivot هذا مفتاح أساسي متزايد تلقائيًا، فتأكد من أن صنف نموذج pivot المخصص يستخدم سمة PHP (attribute) باسم `Table` مع ضبط `incrementing` على `true`:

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
#### تعبئة علاقات pivot تلقائيًا

عندما يعرّف نموذج pivot مخصص علاقات `belongsTo` للنموذجين المعرِّف والمرتبط، يمكنك استدعاء `chaperone` لتعبئة هذه العلاقات تلقائيًا في كل نموذج pivot. يتجنب ذلك استعلامات إضافية عند الوصول إلى النماذج عبر pivot:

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

سيحاول Eloquent استنتاج أسماء علاقات pivot. وإذا كان نموذج pivot لديك يستخدم أسماء غير معتادة، فمرّر اسمَي العلاقتين المعرِّفة والمرتبطة إلى `chaperone`:

```php
return $this->belongsToMany(User::class)
    ->using(RoleUser::class)
    ->chaperone(declaring: 'role', related: 'user');
```

<a name="polymorphic-relationships"></a>
## العلاقات متعددة الأشكال

تتيح العلاقة متعددة الأشكال (polymorphic) للنموذج الفرعي أن ينتمي إلى أكثر من نوع من النماذج عبر ارتباط واحد. فمثلًا، تخيّل أنك تبني تطبيقًا يتيح للمستخدمين مشاركة منشورات المدونة ومقاطع الفيديو. في مثل هذا التطبيق، قد ينتمي نموذج `Comment` إلى نموذجي `Post` و`Video` معًا.

<a name="one-to-one-polymorphic-relations"></a>
### واحد إلى واحد (متعددة الأشكال)

<a name="one-to-one-polymorphic-table-structure"></a>
#### بنية الجداول

علاقة واحد إلى واحد متعددة الأشكال تشبه علاقة واحد إلى واحد المعتادة؛ لكن النموذج الفرعي يمكنه أن ينتمي إلى أكثر من نوع من النماذج عبر ارتباط واحد. فمثلًا، قد يشترك منشور المدونة `Post` والمستخدم `User` في علاقة متعددة الأشكال مع نموذج `Image`. يتيح لك استخدام علاقة واحد إلى واحد متعددة الأشكال أن يكون لديك جدول واحد للصور الفريدة يمكن ربطها بالمنشورات والمستخدمين. لنفحص أولًا بنية الجداول:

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

لاحظ العمودين `imageable_id` و`imageable_type` في جدول `images`. يحتوي العمود `imageable_id` على قيمة معرّف (ID) المنشور أو المستخدم، بينما يحتوي العمود `imageable_type` على اسم صنف النموذج الأب. يستخدم Eloquent العمود `imageable_type` لتحديد «نوع» النموذج الأب الذي سيُرجَع عند الوصول إلى علاقة `imageable`. وفي هذه الحالة سيحتوي العمود على `App\Models\Post` أو `App\Models\User`.

<a name="one-to-one-polymorphic-model-structure"></a>
#### بنية النموذج

بعد ذلك، لنفحص تعريفات النماذج اللازمة لبناء هذه العلاقة:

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

بعد تعريف جدول قاعدة البيانات والنماذج، يمكنك الوصول إلى العلاقات عبر نماذجك. فمثلًا، لجلب صورة منشور ما، يمكننا الوصول إلى خاصية العلاقة الديناميكية `image`:

```php
use App\Models\Post;

$post = Post::find(1);

$image = $post->image;
```

يمكنك جلب النموذج الأب للنموذج متعدد الأشكال بالوصول إلى اسم التابع الذي يستدعي `morphTo`. في هذه الحالة هو التابع `imageable` في نموذج `Image`. لذلك سنصل إلى هذا التابع كخاصية علاقة ديناميكية:

```php
use App\Models\Image;

$image = Image::find(1);

$imageable = $image->imageable;
```

ستُرجع علاقة `imageable` في نموذج `Image` نسخة من `Post` أو `User`، بحسب نوع النموذج الذي يملك الصورة.

<a name="morph-one-to-one-key-conventions"></a>
#### أعراف المفاتيح

عند الحاجة، يمكنك تحديد اسمَي عمودَي «id» و«type» اللذين يستخدمهما نموذجك الفرعي متعدد الأشكال. وإذا فعلت ذلك، فتأكد من تمرير اسم العلاقة دائمًا وسيطًا أول إلى التابع `morphTo`. عادةً ينبغي أن تطابق هذه القيمة اسم التابع، لذلك يمكنك استخدام الثابت `__FUNCTION__` في PHP:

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
### واحد إلى متعدد (متعددة الأشكال)

<a name="one-to-many-polymorphic-table-structure"></a>
#### بنية الجداول

علاقة واحد إلى متعدد متعددة الأشكال تشبه علاقة واحد إلى متعدد المعتادة؛ لكن النموذج الفرعي يمكنه أن ينتمي إلى أكثر من نوع من النماذج عبر ارتباط واحد. فمثلًا، تخيّل أن مستخدمي تطبيقك يستطيعون «التعليق» على المنشورات ومقاطع الفيديو. باستخدام العلاقات متعددة الأشكال، يمكنك استخدام جدول `comments` واحد يحتوي على تعليقات المنشورات ومقاطع الفيديو معًا. لنفحص أولًا بنية الجداول اللازمة لبناء هذه العلاقة:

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
#### بنية النموذج

بعد ذلك، لنفحص تعريفات النماذج اللازمة لبناء هذه العلاقة:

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

بعد تعريف جدول قاعدة البيانات والنماذج، يمكنك الوصول إلى العلاقات عبر خصائص العلاقات الديناميكية في نموذجك. فمثلًا، للوصول إلى جميع تعليقات منشور ما، يمكننا استخدام الخاصية الديناميكية `comments`:

```php
use App\Models\Post;

$post = Post::find(1);

foreach ($post->comments as $comment) {
    // ...
}
```

يمكنك أيضًا جلب النموذج الأب لنموذج فرعي متعدد الأشكال بالوصول إلى اسم التابع الذي يستدعي `morphTo`. في هذه الحالة هو التابع `commentable` في نموذج `Comment`. لذلك سنصل إلى هذا التابع كخاصية علاقة ديناميكية للوصول إلى النموذج الأب للتعليق:

```php
use App\Models\Comment;

$comment = Comment::find(1);

$commentable = $comment->commentable;
```

ستُرجع علاقة `commentable` في نموذج `Comment` نسخة من `Post` أو `Video`، بحسب نوع النموذج الذي يكون أبًا للتعليق.

<a name="polymorphic-automatically-hydrating-parent-models-on-children"></a>
#### تعبئة النماذج الأب تلقائيًا في النماذج الفرعية

حتى عند استخدام التحميل المبكر (eager loading) في Eloquent، قد تظهر مشكلة استعلامات «N + 1» إذا حاولت الوصول إلى النموذج الأب من نموذج فرعي أثناء التكرار على النماذج الفرعية:

```php
$posts = Post::with('comments')->get();

foreach ($posts as $post) {
    foreach ($post->comments as $comment) {
        echo $comment->commentable->title;
    }
}
```

في المثال أعلاه، ظهرت مشكلة استعلامات «N + 1» لأنه رغم تحميل التعليقات تحميلًا مبكرًا لكل نموذج `Post`، فإن Eloquent لا يعبّئ النموذج الأب `Post` تلقائيًا في كل نموذج `Comment` فرعي.

إذا أردت أن يعبّئ Eloquent النماذج الأب تلقائيًا في نماذجها الفرعية، يمكنك استدعاء التابع `chaperone` عند تعريف علاقة `morphMany`:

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

أو إذا أردت تفعيل التعبئة التلقائية للنموذج الأب وقت التنفيذ فقط، يمكنك استدعاء التابع `chaperone` عند التحميل المبكر للعلاقة:

```php
use App\Models\Post;

$posts = Post::with([
    'comments' => fn ($comments) => $comments->chaperone(),
])->get();
```

<a name="one-of-many-polymorphic-relations"></a>
### واحد من متعدد (متعددة الأشكال)

أحيانًا يكون للنموذج نماذج مرتبطة كثيرة، لكنك تريد جلب النموذج المرتبط «الأحدث» أو «الأقدم» في العلاقة بسهولة. فمثلًا، قد يرتبط نموذج `User` بنماذج `Image` كثيرة، لكنك تريد تعريف طريقة مريحة للتعامل مع أحدث صورة رفعها المستخدم. يمكنك تحقيق ذلك باستخدام علاقة `morphOne` مع توابع `ofMany`:

```php
/**
 * Get the user's most recent image.
 */
public function latestImage(): MorphOne
{
    return $this->morphOne(Image::class, 'imageable')->latestOfMany();
}
```

وبالمثل، يمكنك تعريف تابع لجلب النموذج المرتبط «الأقدم»، أي الأول، في العلاقة:

```php
/**
 * Get the user's oldest image.
 */
public function oldestImage(): MorphOne
{
    return $this->morphOne(Image::class, 'imageable')->oldestOfMany();
}
```

افتراضيًا، يجلب التابعان `latestOfMany` و`oldestOfMany` النموذج المرتبط الأحدث أو الأقدم بالاعتماد على المفتاح الأساسي للنموذج، ويجب أن يكون قابلًا للترتيب. لكنك قد ترغب أحيانًا في جلب نموذج واحد من علاقة أكبر باستخدام معيار ترتيب مختلف.

فمثلًا، باستخدام التابع `ofMany` يمكنك جلب صورة المستخدم الأكثر حصولًا على «الإعجابات». يقبل التابع `ofMany` العمود القابل للترتيب وسيطًا أول، والدالة التجميعية (`min` أو `max`) التي تُطبَّق عند الاستعلام عن النموذج المرتبط وسيطًا ثانيًا:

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
> يمكن بناء علاقات «واحد من متعدد» أكثر تقدمًا. لمزيد من المعلومات، راجع [توثيق has one of many](#advanced-has-one-of-many-relationships).

<a name="many-to-many-polymorphic-relations"></a>
### متعدد إلى متعدد (متعددة الأشكال)

<a name="many-to-many-polymorphic-table-structure"></a>
#### بنية الجداول

علاقات متعدد إلى متعدد متعددة الأشكال أكثر تعقيدًا قليلًا من علاقتي «morph one» و«morph many». فمثلًا، قد يشترك نموذجا `Post` و`Video` في علاقة متعددة الأشكال مع نموذج `Tag`. يتيح لك استخدام علاقة متعدد إلى متعدد متعددة الأشكال في هذه الحالة أن يكون لتطبيقك جدول واحد للوسوم الفريدة يمكن ربطها بالمنشورات أو مقاطع الفيديو. لنفحص أولًا بنية الجداول اللازمة لبناء هذه العلاقة:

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
> قبل التعمق في علاقات متعدد إلى متعدد متعددة الأشكال، قد يفيدك الاطلاع على التوثيق الخاص بـ[علاقات متعدد إلى متعدد](#many-to-many) المعتادة.

<a name="many-to-many-polymorphic-model-structure"></a>
#### بنية النموذج

والآن نحن جاهزون لتعريف العلاقات في النماذج. سيحتوي كل من نموذجي `Post` و`Video` على تابع `tags` يستدعي التابع `morphToMany` الذي يوفّره صنف نموذج Eloquent الأساسي.

يقبل التابع `morphToMany` اسم النموذج المرتبط و«اسم العلاقة». وبناءً على الاسم الذي أسندناه إلى الجدول الوسيط والمفاتيح التي يحتوي عليها، سنشير إلى العلاقة باسم «taggable»:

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

بعد ذلك، في نموذج `Tag`، ينبغي أن تعرّف تابعًا لكل نموذج أب محتمل له. لذلك سنعرّف في هذا المثال تابعًا باسم `posts` وآخر باسم `videos`. ينبغي أن يُرجع كلا التابعين نتيجة التابع `morphedByMany`.

يقبل التابع `morphedByMany` اسم النموذج المرتبط و«اسم العلاقة». وبناءً على الاسم الذي أسندناه إلى الجدول الوسيط والمفاتيح التي يحتوي عليها، سنشير إلى العلاقة باسم «taggable»:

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

بعد تعريف جدول قاعدة البيانات والنماذج، يمكنك الوصول إلى العلاقات عبر نماذجك. فمثلًا، للوصول إلى جميع وسوم منشور ما، يمكنك استخدام خاصية العلاقة الديناميكية `tags`:

```php
use App\Models\Post;

$post = Post::find(1);

foreach ($post->tags as $tag) {
    // ...
}
```

يمكنك جلب الأب في العلاقة متعددة الأشكال من النموذج الفرعي متعدد الأشكال بالوصول إلى اسم التابع الذي يستدعي `morphedByMany`. في هذه الحالة هو التابع `posts` أو التابع `videos` في نموذج `Tag`:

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
### الأنواع المخصصة في العلاقات متعددة الأشكال

افتراضيًا، يستخدم Laravel اسم الصنف الكامل (fully qualified class name) لتخزين «نوع» النموذج المرتبط. فمثلًا، في مثال علاقة واحد إلى متعدد أعلاه، حيث قد ينتمي نموذج `Comment` إلى نموذج `Post` أو `Video`، ستكون قيمة `commentable_type` الافتراضية إما `App\Models\Post` أو `App\Models\Video` على التوالي. لكنك قد ترغب في فصل هذه القيم عن البنية الداخلية لتطبيقك.

فمثلًا، بدلًا من استخدام أسماء النماذج كـ«نوع»، يمكننا استخدام سلاسل نصية بسيطة مثل `post` و`video`. وبذلك تبقى قيم عمود «النوع» في العلاقات متعددة الأشكال داخل قاعدة بياناتنا صالحة حتى لو أُعيدت تسمية النماذج:

```php
use Illuminate\Database\Eloquent\Relations\Relation;

Relation::enforceMorphMap([
    'post' => 'App\Models\Post',
    'video' => 'App\Models\Video',
]);
```

يمكنك استدعاء التابع `enforceMorphMap` في التابع `boot` ضمن الصنف `App\Providers\AppServiceProvider`، أو إنشاء مزوّد خدمة (service provider) منفصل إن شئت.

يمكنك تحديد الاسم المستعار (alias) للنموذج في العلاقة متعددة الأشكال وقت التنفيذ باستخدام التابع `getMorphClass` في النموذج. وعلى العكس، يمكنك تحديد اسم الصنف الكامل المرتبط باسم مستعار باستخدام التابع `Relation::getMorphedModel`:

```php
use Illuminate\Database\Eloquent\Relations\Relation;

$alias = $post->getMorphClass();

$class = Relation::getMorphedModel($alias);
```

> [!WARNING]
> عند إضافة «خريطة الأنواع متعددة الأشكال» (morph map) إلى تطبيق قائم، يجب أن تحوّل كل قيمة ما زالت تحتوي على اسم صنف كامل في أعمدة `*_type` الخاصة بالعلاقات متعددة الأشكال في قاعدة بياناتك إلى الاسم المقابل لها في هذه الخريطة (map).

<a name="dynamic-relationships"></a>
### العلاقات الديناميكية

يمكنك استخدام التابع `resolveRelationUsing` لتعريف علاقات بين نماذج Eloquent وقت التنفيذ. ورغم أن ذلك لا يوصى به عادةً في تطوير التطبيقات المعتادة، فقد يكون مفيدًا أحيانًا عند تطوير حزم Laravel.

يقبل التابع `resolveRelationUsing` اسم العلاقة المطلوب وسيطًا أول. أما الوسيط الثاني فينبغي أن يكون دالة مغلقة تقبل نسخة النموذج وتُرجع تعريف علاقة Eloquent صالحًا. وعادةً ينبغي إعداد العلاقات الديناميكية داخل التابع boot في [مزوّد الخدمة (service provider)](/docs/{{version}}/providers):

```php
use App\Models\Order;
use App\Models\Customer;

Order::resolveRelationUsing('customer', function (Order $orderModel) {
    return $orderModel->belongsTo(Customer::class, 'customer_id');
});
```

> [!WARNING]
> عند تعريف العلاقات الديناميكية، مرّر دائمًا وسائط صريحة لأسماء المفاتيح إلى توابع علاقات Eloquent.

<a name="querying-relations"></a>
## الاستعلام عن العلاقات

بما أن جميع علاقات Eloquent تُعرَّف عبر توابع، يمكنك استدعاء هذه التوابع للحصول على نسخة من العلاقة دون تنفيذ استعلام فعليًا لتحميل النماذج المرتبطة. بالإضافة إلى ذلك، تعمل جميع أنواع علاقات Eloquent أيضًا كـ[منشئات استعلامات](/docs/{{version}}/queries)، مما يتيح لك متابعة تسلسل القيود على استعلام العلاقة قبل تنفيذ استعلام SQL أخيرًا على قاعدة بياناتك.

فمثلًا، تخيّل تطبيق مدونة يرتبط فيه نموذج `User` بنماذج `Post` كثيرة:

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

يمكنك الاستعلام عن علاقة `posts` وإضافة قيود أخرى إليها على النحو التالي:

```php
use App\Models\User;

$user = User::find(1);

$user->posts()->where('active', 1)->get();
```

يمكنك استخدام أي من توابع [منشئ استعلامات](/docs/{{version}}/queries) Laravel على العلاقة، لذا احرص على استكشاف توثيق منشئ الاستعلامات للتعرف على جميع التوابع المتاحة لك.

<a name="chaining-orwhere-clauses-after-relationships"></a>
#### تسلسل جمل `orWhere` بعد العلاقات

كما يظهر في المثال أعلاه، يمكنك إضافة قيود أخرى إلى العلاقات عند الاستعلام عنها. لكن توخَّ الحذر عند تسلسل جمل `orWhere` على علاقة، لأن جمل `orWhere` ستُجمَّع منطقيًا في المستوى نفسه مع قيد العلاقة:

```php
$user->posts()
    ->where('active', 1)
    ->orWhere('votes', '>=', 100)
    ->get();
```

سينتج المثال أعلاه استعلام SQL التالي. كما ترى، توجّه جملة `or` الاستعلام إلى إرجاع _أي_ منشور حصل على أكثر من 100 تصويت. ولم يعد الاستعلام مقيّدًا بمستخدم معيّن:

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

سينتج المثال أعلاه استعلام SQL التالي. لاحظ أن التجميع المنطقي جمّع القيود بالشكل الصحيح، وبقي الاستعلام مقيّدًا بمستخدم معيّن:

```sql
select *
from posts
where user_id = ? and (active = 1 or votes >= 100)
```

<a name="relationship-methods-vs-dynamic-properties"></a>
### توابع العلاقات مقابل الخصائص الديناميكية

إذا لم تكن بحاجة إلى إضافة قيود أخرى إلى استعلام علاقة Eloquent، يمكنك الوصول إلى العلاقة كما لو كانت خاصية. فمثلًا، بمتابعة استخدام نموذجَي `User` و`Post` في أمثلتنا، يمكننا الوصول إلى جميع منشورات المستخدم على النحو التالي:

```php
use App\Models\User;

$user = User::find(1);

foreach ($user->posts as $post) {
    // ...
}
```

تنفّذ خصائص العلاقات الديناميكية «تحميلًا كسولًا» (lazy loading)، أي أنها لا تحمّل بيانات علاقتها إلا عند الوصول إليها فعليًا. ولهذا السبب، يستخدم المطورون غالبًا [التحميل المبكر](#eager-loading) لتحميل العلاقات مسبقًا إذا كانوا يعلمون أنهم سيصلون إليها بعد تحميل النموذج. يقلّل التحميل المبكر بدرجة كبيرة عدد استعلامات SQL التي يجب تنفيذها لتحميل علاقات النموذج.

<a name="querying-relationship-existence"></a>
### الاستعلام عن وجود العلاقة

عند جلب سجلات النماذج، قد ترغب في تقييد النتائج بناءً على وجود علاقة. فمثلًا، تخيّل أنك تريد جلب جميع منشورات المدونة التي لها تعليق واحد على الأقل. لتحقيق ذلك، يمكنك تمرير اسم العلاقة إلى التابعين `has` و`orHas`:

```php
use App\Models\Post;

// Retrieve all posts that have at least one comment...
$posts = Post::has('comments')->get();
```

يمكنك أيضًا تحديد معامل مقارنة (operator) وقيمة عدد لتخصيص الاستعلام أكثر:

```php
// Retrieve all posts that have three or more comments...
$posts = Post::has('comments', '>=', 3)->get();
```

يمكن بناء جمل `has` متداخلة باستخدام صيغة النقاط (dot notation). فمثلًا، يمكنك جلب جميع المنشورات التي لها تعليق واحد على الأقل يحتوي بدوره على صورة واحدة على الأقل:

```php
// Retrieve posts that have at least one comment with images...
$posts = Post::has('comments.images')->get();
```

إذا احتجت إلى قدرة أكبر، يمكنك استخدام التابعين `whereHas` و`orWhereHas` لتعريف قيود استعلام إضافية على استعلامات `has`، مثل فحص محتوى التعليق:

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
> لا يدعم Eloquent حاليًا الاستعلام عن وجود العلاقات عبر قواعد بيانات مختلفة. يجب أن توجد العلاقات داخل قاعدة البيانات نفسها.

<a name="many-to-many-relationship-existence-queries"></a>
#### استعلامات وجود علاقات متعدد إلى متعدد

يمكن استخدام التابع `whereAttachedTo` للاستعلام عن النماذج المرتبطة بعلاقة متعدد إلى متعدد بنموذج أو بمجموعة نماذج:

```php
$users = User::whereAttachedTo($role)->get();
```

يمكنك أيضًا تمرير نسخة من [مجموعة](/docs/{{version}}/eloquent-collections) إلى التابع `whereAttachedTo`. عندها سيجلب Laravel النماذج المرتبطة بأي من النماذج الموجودة في المجموعة:

```php
$tags = Tag::whereLike('name', '%laravel%')->get();

$posts = Post::whereAttachedTo($tags)->get();
```

<a name="inline-relationship-existence-queries"></a>
#### استعلامات وجود العلاقة المضمّنة

إذا أردت الاستعلام عن وجود علاقة بشرط `where` واحد بسيط مرتبط باستعلام العلاقة، فقد تجد أن استخدام التوابع `whereRelation` و`orWhereRelation` و`whereMorphRelation` و`orWhereMorphRelation` أكثر راحة. فمثلًا، يمكننا الاستعلام عن جميع المنشورات التي لها تعليقات غير معتمدة:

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

على خلاف التابع `where` في منشئ الاستعلامات، عند حذف معامل المقارنة (operator) قد تفسّر التوابع `whereRelation` و`orWhereRelation` و`whereDoesntHaveRelation` و`orWhereDoesntHaveRelation` و`whereMorphRelation` و`orWhereMorphRelation` و`whereMorphDoesntHaveRelation` و`orWhereMorphDoesntHaveRelation` قيمةً مثل `<>` على أنها معامل المقارنة. وعندما تأتي القيمة من مدخلات المستخدم، يجب أن تحدّد معامل المقارنة صراحةً دائمًا:

```php
$posts = Post::whereRelation('comments', 'author_id', '=', $request->input('author'))->get();
```

<a name="querying-relationship-absence"></a>
### الاستعلام عن غياب العلاقة

عند جلب سجلات النماذج، قد ترغب في تقييد النتائج بناءً على غياب علاقة. فمثلًا، تخيّل أنك تريد جلب جميع منشورات المدونة التي **ليس** لها أي تعليقات. لتحقيق ذلك، يمكنك تمرير اسم العلاقة إلى التابعين `doesntHave` و`orDoesntHave`:

```php
use App\Models\Post;

$posts = Post::doesntHave('comments')->get();
```

إذا احتجت إلى قدرة أكبر، يمكنك استخدام التابعين `whereDoesntHave` و`orWhereDoesntHave` لإضافة قيود استعلام أخرى على استعلامات `doesntHave`، مثل فحص محتوى التعليق:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::whereDoesntHave('comments', function (Builder $query) {
    $query->where('content', 'like', 'code%');
})->get();
```

يمكنك استخدام صيغة النقاط لتنفيذ استعلام على علاقة متداخلة. فمثلًا، سيجلب الاستعلام التالي جميع المنشورات التي ليس لها تعليقات، بالإضافة إلى المنشورات التي لها تعليقات لا يعود أي منها إلى مستخدمين محظورين:

```php
use Illuminate\Database\Eloquent\Builder;

$posts = Post::whereDoesntHave('comments.author', function (Builder $query) {
    $query->where('banned', 1);
})->get();
```

<a name="querying-morph-to-relationships"></a>
### الاستعلام عن علاقات Morph To

للاستعلام عن وجود علاقات «morph to»، يمكنك استخدام التابعين `whereHasMorph` و`whereDoesntHaveMorph`. يقبل هذان التابعان اسم العلاقة وسيطًا أول. بعد ذلك يقبلان أسماء النماذج المرتبطة التي تريد تضمينها في الاستعلام. وأخيرًا، يمكنك تمرير دالة مغلقة تخصّص استعلام العلاقة:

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

قد تحتاج أحيانًا إلى إضافة قيود استعلام بناءً على «نوع» النموذج المرتبط متعدد الأشكال. يمكن أن تستقبل الدالة المغلقة المُمرَّرة إلى التابع `whereHasMorph` القيمة `$type` وسيطًا ثانيًا. يتيح لك هذا الوسيط فحص «نوع» الاستعلام الجاري بناؤه:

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

قد ترغب أحيانًا في الاستعلام عن أبناء الأب في علاقة «morph to». يمكنك تحقيق ذلك باستخدام التابعين `whereMorphedTo` و`whereNotMorphedTo`، اللذين يحدّدان تلقائيًا تعيين نوع morph المناسب للنموذج المعطى. يقبل هذان التابعان اسم علاقة `morphTo` وسيطًا أول والنموذج الأب المرتبط وسيطًا ثانيًا:

```php
$comments = Comment::whereMorphedTo('commentable', $post)
    ->orWhereMorphedTo('commentable', $video)
    ->get();
```

<a name="querying-all-morph-to-related-models"></a>
#### الاستعلام عن جميع النماذج المرتبطة

بدلًا من تمرير مصفوفة بالنماذج المحتملة متعددة الأشكال، يمكنك تمرير `*` محرفًا بديلًا (wildcard). سيوجّه ذلك Laravel إلى جلب جميع الأنواع المحتملة متعددة الأشكال من قاعدة البيانات. سينفّذ Laravel استعلامًا إضافيًا لإتمام هذه العملية:

```php
use Illuminate\Database\Eloquent\Builder;

$comments = Comment::whereHasMorph('commentable', '*', function (Builder $query) {
    $query->where('title', 'like', 'foo%');
})->get();
```

<a name="aggregating-related-models"></a>
## تجميع بيانات النماذج المرتبطة

<a name="counting-related-models"></a>
### عدّ النماذج المرتبطة

قد ترغب أحيانًا في عدّ النماذج المرتبطة بعلاقة معيّنة دون تحميل النماذج فعليًا. لتحقيق ذلك، يمكنك استخدام التابع `withCount`. سيضيف التابع `withCount` سمة `{relation}_count` إلى النماذج الناتجة:

```php
use App\Models\Post;

$posts = Post::withCount('comments')->get();

foreach ($posts as $post) {
    echo $post->comments_count;
}
```

بتمرير مصفوفة إلى التابع `withCount`، يمكنك إضافة «عدّادات» لعدة علاقات، وكذلك إضافة قيود أخرى إلى الاستعلامات:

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

باستخدام التابع `loadCount` يمكنك تحميل عدّ علاقة بعد أن يكون النموذج الأب قد جُلب بالفعل:

```php
$book = Book::first();

$book->loadCount('genres');
```

إذا احتجت إلى ضبط قيود استعلام إضافية على استعلام العدّ، يمكنك تمرير مصفوفة مفاتيحها هي العلاقات التي تريد عدّها. ينبغي أن تكون قيم المصفوفة دوالّ مغلقة تستقبل نسخة منشئ الاستعلامات:

```php
$book->loadCount(['reviews' => function (Builder $query) {
    $query->where('rating', 5);
}]);
```

<a name="relationship-counting-and-custom-select-statements"></a>
#### عدّ العلاقات وجمل select المخصصة

إذا كنت تجمع بين `withCount` وجملة `select`، فتأكد من استدعاء `withCount` بعد التابع `select`:

```php
$posts = Post::select(['title', 'body'])
    ->withCount('comments')
    ->get();
```

<a name="other-aggregate-functions"></a>
### دوال التجميع الأخرى

بالإضافة إلى التابع `withCount`، يوفّر Eloquent التوابع `withMin` و`withMax` و`withAvg` و`withSum` و`withExists`. ستضيف هذه التوابع سمة `{relation}_{function}_{column}` إلى النماذج الناتجة:

```php
use App\Models\Post;

$posts = Post::withSum('comments', 'votes')->get();

foreach ($posts as $post) {
    echo $post->comments_sum_votes;
}
```

إذا أردت الوصول إلى نتيجة دالة التجميع باسم آخر، يمكنك تحديد اسم مستعار خاص بك:

```php
$posts = Post::withSum('comments as total_comments', 'votes')->get();

foreach ($posts as $post) {
    echo $post->total_comments;
}
```

وكما في التابع `loadCount`، تتوفر أيضًا نسخ مؤجلة من هذه التوابع. يمكن تنفيذ عمليات التجميع الإضافية هذه على نماذج Eloquent التي جُلبت بالفعل:

```php
$post = Post::first();

$post->loadSum('comments', 'votes');
```

إذا كنت تستخدم توابع التجميع هذه مع جملة `select`، فتأكد من استدعاء توابع التجميع بعد التابع `select`:

```php
$posts = Post::select(['title', 'body'])
    ->withExists('comments')
    ->get();
```

<a name="counting-related-models-on-morph-to-relationships"></a>
### عدّ النماذج المرتبطة في علاقات Morph To

إذا أردت تحميل علاقة «morph to» تحميلًا مبكرًا، مع أعداد النماذج المرتبطة بالكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام التابع `with` مع التابع `morphWithCount` الخاص بعلاقة `morphTo`.

في هذا المثال، لنفترض أن نموذجي `Photo` و`Post` يمكنهما إنشاء نماذج `ActivityFeed`. ولنفترض أن نموذج `ActivityFeed` يعرّف علاقة «morph to» باسم `parentable` تتيح لنا جلب النموذج الأب `Photo` أو `Post` لنسخة `ActivityFeed` معيّنة. بالإضافة إلى ذلك، لنفترض أن نماذج `Photo` «لها نماذج `Tag` كثيرة» (has many) وأن نماذج `Post` «لها نماذج `Comment` كثيرة».

والآن، لنفترض أننا نريد جلب نسخ `ActivityFeed` وتحميل النماذج الأب `parentable` لكل نسخة `ActivityFeed` تحميلًا مبكرًا. وبالإضافة إلى ذلك، نريد جلب عدد الوسوم المرتبطة بكل صورة أب وعدد التعليقات المرتبطة بكل منشور أب:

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

لنفترض أننا جلبنا بالفعل مجموعة من نماذج `ActivityFeed` ونريد الآن تحميل أعداد العلاقات المتداخلة للنماذج `parentable` المختلفة المرتبطة بهذه الخلاصات. يمكنك استخدام التابع `loadMorphCount` لتحقيق ذلك:

```php
$activities = ActivityFeed::with('parentable')->get();

$activities->loadMorphCount('parentable', [
    Photo::class => ['tags'],
    Post::class => ['comments'],
]);
```

<a name="eager-loading"></a>
## التحميل المبكر

عند الوصول إلى علاقات Eloquent كخصائص، تُحمَّل النماذج المرتبطة «تحميلًا كسولًا» (lazy loading). وهذا يعني أن بيانات العلاقة لا تُحمَّل فعليًا حتى تصل إلى الخاصية لأول مرة. لكن يستطيع Eloquent تحميل العلاقات «تحميلًا مبكرًا» (eager loading) وقت الاستعلام عن النموذج الأب. يخفف التحميل المبكر من مشكلة استعلامات «N + 1». لتوضيح مشكلة N + 1، لنأخذ نموذج `Book` الذي «ينتمي إلى» (belongs to) نموذج `Author`:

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

ستنفّذ هذه الحلقة استعلامًا واحدًا لجلب جميع الكتب في جدول قاعدة البيانات، ثم استعلامًا آخر لكل كتاب لجلب مؤلفه. لذلك إذا كان لدينا 25 كتابًا، فستنفّذ الشيفرة أعلاه 26 استعلامًا: استعلام واحد لجلب الكتب نفسها، و25 استعلامًا إضافيًا لجلب مؤلف كل كتاب.

لحسن الحظ، يمكننا استخدام التحميل المبكر لتقليص هذه العملية إلى استعلامين فقط. عند بناء الاستعلام، يمكنك تحديد العلاقات التي ينبغي تحميلها تحميلًا مبكرًا باستخدام التابع `with`:

```php
$books = Book::with('author')->get();

foreach ($books as $book) {
    echo $book->author->name;
}
```

في هذه العملية سيُنفَّذ استعلامان فقط: استعلام واحد لجلب جميع الكتب، واستعلام واحد لجلب جميع مؤلفي هذه الكتب:

```sql
select * from books

select * from authors where id in (1, 2, 3, 4, 5, ...)
```

<a name="eager-loading-multiple-relationships"></a>
#### التحميل المبكر لعدة علاقات

قد تحتاج أحيانًا إلى تحميل عدة علاقات مختلفة تحميلًا مبكرًا. لفعل ذلك، مرّر مصفوفة بالعلاقات إلى التابع `with`:

```php
$books = Book::with(['author', 'publisher'])->get();
```

<a name="nested-eager-loading"></a>
#### التحميل المبكر المتداخل

لتحميل علاقات العلاقة تحميلًا مبكرًا، يمكنك استخدام صيغة النقاط. فمثلًا، لنحمّل تحميلًا مبكرًا جميع مؤلفي الكتب وجميع جهات الاتصال الشخصية لكل مؤلف:

```php
$books = Book::with('author.contacts')->get();
```

أو يمكنك تحديد العلاقات المتداخلة المحمّلة تحميلًا مبكرًا بتمرير مصفوفة متداخلة إلى التابع `with`، وهو ما قد يكون مريحًا عند التحميل المبكر لعدة علاقات متداخلة:

```php
$books = Book::with([
    'author' => [
        'contacts',
        'publisher',
    ],
])->get();
```

<a name="nested-eager-loading-morphto-relationships"></a>
#### التحميل المبكر المتداخل لعلاقات `morphTo`

إذا أردت تحميل علاقة `morphTo` تحميلًا مبكرًا، مع العلاقات المتداخلة في الكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام التابع `with` مع التابع `morphWith` الخاص بعلاقة `morphTo`. ولتوضيح هذا التابع، لنأخذ النموذج التالي:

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

في هذا المثال، لنفترض أن نماذج `Event` و`Photo` و`Post` يمكنها إنشاء نماذج `ActivityFeed`. ولنفترض أيضًا أن نماذج `Event` تنتمي إلى نموذج `Calendar`، وأن نماذج `Photo` مرتبطة بنماذج `Tag`، وأن نماذج `Post` تنتمي إلى نموذج `Author`.

باستخدام تعريفات النماذج والعلاقات هذه، يمكننا جلب نسخ نموذج `ActivityFeed` وتحميل جميع نماذج `parentable` وعلاقاتها المتداخلة تحميلًا مبكرًا:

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
#### التحميل المبكر لأعمدة محددة

قد لا تحتاج دائمًا إلى كل الأعمدة من العلاقات التي تجلبها. لهذا السبب يتيح لك Eloquent تحديد أعمدة العلاقة التي تريد جلبها:

```php
$books = Book::with('author:id,name,book_id')->get();
```

> [!WARNING]
> عند استخدام هذه الميزة، ينبغي أن تضمّن دائمًا العمود `id` وأي أعمدة مفاتيح أجنبية ذات صلة في قائمة الأعمدة التي تريد جلبها.

<a name="eager-loading-by-default"></a>
#### التحميل المبكر افتراضيًا

أحيانًا قد ترغب في تحميل بعض العلاقات دائمًا عند جلب نموذج. لتحقيق ذلك، يمكنك تعريف الخاصية `$with` في النموذج:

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

إذا أردت إزالة عنصر من الخاصية `$with` في استعلام واحد، يمكنك استخدام التابع `without`:

```php
$books = Book::without('author')->get();
```

وإذا أردت تجاوز جميع العناصر الموجودة في الخاصية `$with` في استعلام واحد، يمكنك استخدام التابع `withOnly`:

```php
$books = Book::withOnly('genre')->get();
```

<a name="constraining-eager-loads"></a>
### تقييد التحميل المبكر

قد ترغب أحيانًا في تحميل علاقة تحميلًا مبكرًا مع تحديد شروط استعلام إضافية لاستعلام التحميل المبكر. يمكنك تحقيق ذلك بتمرير مصفوفة من العلاقات إلى التابع `with`، حيث يكون مفتاح المصفوفة اسم علاقة وقيمتها دالة مغلقة تضيف قيودًا إضافية إلى استعلام التحميل المبكر:

```php
use App\Models\User;

$users = User::with(['posts' => function ($query) {
    $query->where('title', 'like', '%code%');
}])->get();
```

في هذا المثال، لن يحمّل Eloquent تحميلًا مبكرًا سوى المنشورات التي يحتوي العمود `title` فيها على كلمة `code`. يمكنك استدعاء توابع أخرى من [منشئ الاستعلامات](/docs/{{version}}/queries) لتخصيص عملية التحميل المبكر أكثر:

```php
$users = User::with(['posts' => function ($query) {
    $query->orderBy('created_at', 'desc');
}])->get();
```

<a name="constraining-eager-loading-of-morph-to-relationships"></a>
#### تقييد التحميل المبكر لعلاقات `morphTo`

إذا كنت تحمّل علاقة `morphTo` تحميلًا مبكرًا، فسينفّذ Eloquent عدة استعلامات لجلب كل نوع من النماذج المرتبطة. يمكنك إضافة قيود أخرى إلى كل استعلام من هذه الاستعلامات باستخدام التابع `constrain` في علاقة `MorphTo`:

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

في هذا المثال، لن يحمّل Eloquent تحميلًا مبكرًا سوى المنشورات غير المخفية ومقاطع الفيديو التي قيمة `type` فيها «educational».

<a name="constraining-eager-loads-with-relationship-existence"></a>
#### تقييد التحميل المبكر مع التحقق من وجود العلاقة

قد تجد نفسك أحيانًا بحاجة إلى التحقق من وجود علاقة مع تحميلها في الوقت نفسه بناءً على الشروط نفسها. فمثلًا، قد ترغب في ألا تجلب سوى نماذج `User` التي لها نماذج `Post` فرعية تطابق شرط استعلام معيّنًا، مع التحميل المبكر للمنشورات المطابقة. يمكنك تحقيق ذلك باستخدام التابع `withWhereHas`:

```php
use App\Models\User;

$users = User::withWhereHas('posts', function ($query) {
    $query->where('featured', true);
})->get();
```

<a name="lazy-eager-loading"></a>
### التحميل المبكر الكسول

قد تحتاج أحيانًا إلى تحميل علاقة تحميلًا مبكرًا بعد أن يكون النموذج الأب قد جُلب بالفعل. فمثلًا، قد يفيدك ذلك إذا احتجت إلى أن تقرّر ديناميكيًا ما إذا كنت ستحمّل النماذج المرتبطة:

```php
use App\Models\Book;

$books = Book::all();

if ($condition) {
    $books->load('author', 'publisher');
}
```

إذا احتجت إلى ضبط قيود استعلام إضافية على استعلام التحميل المبكر، يمكنك تمرير مصفوفة مفاتيحها هي العلاقات التي تريد تحميلها. ينبغي أن تكون قيم المصفوفة نسخًا من دوالّ مغلقة تستقبل نسخة الاستعلام:

```php
$author->load(['books' => function ($query) {
    $query->orderBy('published_date', 'asc');
}]);
```

ولتحميل علاقة فقط إذا لم تكن قد حُمّلت بعد، استخدم التابع `loadMissing`:

```php
$book->loadMissing('author');
```

<a name="nested-lazy-eager-loading-morphto"></a>
#### التحميل المبكر الكسول المتداخل و`morphTo`

إذا أردت تحميل علاقة `morphTo` تحميلًا مبكرًا، مع العلاقات المتداخلة في الكيانات المختلفة التي قد تُرجعها تلك العلاقة، يمكنك استخدام التابع `loadMorph`.

يقبل هذا التابع اسم علاقة `morphTo` وسيطًا أول، ومصفوفة من أزواج النموذج / العلاقة وسيطًا ثانيًا. ولتوضيح هذا التابع، لنأخذ النموذج التالي:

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

في هذا المثال، لنفترض أن نماذج `Event` و`Photo` و`Post` يمكنها إنشاء نماذج `ActivityFeed`. ولنفترض أيضًا أن نماذج `Event` تنتمي إلى نموذج `Calendar`، وأن نماذج `Photo` مرتبطة بنماذج `Tag`، وأن نماذج `Post` تنتمي إلى نموذج `Author`.

باستخدام تعريفات النماذج والعلاقات هذه، يمكننا جلب نسخ نموذج `ActivityFeed` وتحميل جميع نماذج `parentable` وعلاقاتها المتداخلة تحميلًا مبكرًا:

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
### التحميل المبكر التلقائي

في حالات كثيرة، يستطيع Laravel تحميل العلاقات التي تصل إليها تحميلًا مبكرًا بشكل تلقائي. لتفعيل التحميل المبكر التلقائي، ينبغي أن تستدعي التابع `Model::automaticallyEagerLoadRelationships` داخل التابع `boot` في `AppServiceProvider` الخاص بتطبيقك:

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

عادةً، تنفّذ الشيفرة أعلاه استعلامًا لكل مستخدم لجلب منشوراته، واستعلامًا لكل منشور لجلب تعليقاته. لكن عند تفعيل الميزة `automaticallyEagerLoadRelationships`، سيحمّل Laravel تلقائيًا [تحميلًا مبكرًا كسولًا](#lazy-eager-loading) منشورات جميع المستخدمين في مجموعة المستخدمين عند محاولتك الوصول إلى منشورات أي من المستخدمين المجلوبين. وبالمثل، عند محاولتك الوصول إلى تعليقات أي منشور مجلوب، ستُحمَّل التعليقات تحميلًا مبكرًا كسولًا لجميع المنشورات التي جُلبت في الأصل.

إذا لم ترد تفعيل التحميل المبكر التلقائي على مستوى التطبيق كله، يمكنك مع ذلك تفعيل هذه الميزة لنسخة واحدة من مجموعة Eloquent باستدعاء التابع `withRelationshipAutoloading` على المجموعة:

```php
$users = User::where('vip', true)->get();

return $users->withRelationshipAutoloading();
```

<a name="preventing-lazy-loading"></a>
### منع التحميل الكسول

كما ذُكر سابقًا، يمكن للتحميل المبكر للعلاقات أن يمنح تطبيقك فوائد كبيرة في الأداء. لذلك، إن أردت، يمكنك توجيه Laravel إلى منع التحميل الكسول للعلاقات دائمًا. لتحقيق ذلك، يمكنك استدعاء التابع `preventLazyLoading` الذي يوفّره صنف نموذج Eloquent الأساسي. عادةً ينبغي استدعاء هذا التابع داخل التابع `boot` في الصنف `AppServiceProvider` الخاص بتطبيقك.

يقبل التابع `preventLazyLoading` وسيطًا منطقيًا اختياريًا يحدّد ما إذا كان ينبغي منع التحميل الكسول. فمثلًا، قد ترغب في تعطيل التحميل الكسول في البيئات غير الإنتاجية فقط، حتى تستمر بيئة الإنتاج لديك في العمل بصورة طبيعية حتى لو وُجدت علاقة محمّلة تحميلًا كسولًا عن طريق الخطأ في شيفرة الإنتاج:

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

بعد منع التحميل الكسول، سيرمي Eloquent استثناء `Illuminate\Database\LazyLoadingViolationException` عندما يحاول تطبيقك تحميل أي علاقة Eloquent تحميلًا كسولًا.

يمكنك تخصيص سلوك مخالفات التحميل الكسول باستخدام التابع `handleLazyLoadingViolationUsing`. فمثلًا، باستخدام هذا التابع يمكنك الاكتفاء بتسجيل مخالفات التحميل الكسول في السجل بدلًا من مقاطعة تنفيذ التطبيق بالاستثناءات:

```php
Model::handleLazyLoadingViolationUsing(function (Model $model, string $relation) {
    $class = $model::class;

    info("Attempted to lazy load [{$relation}] on model [{$class}].");
});
```

<a name="inserting-and-updating-related-models"></a>
## إدراج النماذج المرتبطة وتحديثها

<a name="the-save-method"></a>
### التابع `save`

يوفّر Eloquent توابع مريحة لإضافة نماذج جديدة إلى العلاقات. فمثلًا، قد تحتاج إلى إضافة تعليق جديد إلى منشور. بدلًا من ضبط السمة `post_id` يدويًا في نموذج `Comment`، يمكنك إدراج التعليق باستخدام التابع `save` في العلاقة:

```php
use App\Models\Comment;
use App\Models\Post;

$comment = new Comment(['message' => 'A new comment.']);

$post = Post::find(1);

$post->comments()->save($comment);
```

لاحظ أننا لم نصل إلى علاقة `comments` كخاصية ديناميكية. بل استدعينا التابع `comments` للحصول على نسخة من العلاقة. سيضيف التابع `save` قيمة `post_id` المناسبة تلقائيًا إلى نموذج `Comment` الجديد.

إذا احتجت إلى حفظ عدة نماذج مرتبطة، يمكنك استخدام التابع `saveMany`:

```php
$post = Post::find(1);

$post->comments()->saveMany([
    new Comment(['message' => 'A new comment.']),
    new Comment(['message' => 'Another new comment.']),
]);
```

يحفظ التابعان `save` و`saveMany` نسخ النماذج المعطاة، لكنهما لا يضيفان النماذج المحفوظة حديثًا إلى أي علاقات موجودة في الذاكرة ومحمّلة بالفعل في النموذج الأب. إذا كنت تنوي الوصول إلى العلاقة بعد استخدام `save` أو `saveMany`، فقد ترغب في استخدام التابع `refresh` لإعادة تحميل النموذج وعلاقاته:

```php
$post->comments()->save($comment);

$post->refresh();

// All comments, including the newly saved comment...
$post->comments;
```

<a name="the-push-method"></a>
#### حفظ النماذج وعلاقاتها بشكل تعاودي

إذا أردت استخدام `save` لحفظ نموذجك وجميع العلاقات المرتبطة به، يمكنك استخدام التابع `push`. في هذا المثال، سيُحفظ نموذج `Post` مع تعليقاته ومؤلفي هذه التعليقات:

```php
$post = Post::find(1);

$post->comments[0]->message = 'Message';
$post->comments[0]->author->name = 'Author Name';

$post->push();
```

يمكن استخدام التابع `pushQuietly` لحفظ نموذج وعلاقاته المرتبطة دون إطلاق أي أحداث:

```php
$post->pushQuietly();
```

<a name="the-create-method"></a>
### التابع `create`

بالإضافة إلى التابعين `save` و`saveMany`، يمكنك أيضًا استخدام التابع `create`، الذي يقبل مصفوفة من السمات وينشئ نموذجًا ويدرجه في قاعدة البيانات. الفرق بين `save` و`create` هو أن `save` يقبل نسخة كاملة من نموذج Eloquent، بينما يقبل `create` مصفوفة PHP عادية (`array`). وسيُرجع التابع `create` النموذج المنشأ حديثًا:

```php
use App\Models\Post;

$post = Post::find(1);

$comment = $post->comments()->create([
    'message' => 'A new comment.',
]);
```

يمكنك استخدام التابع `createMany` لإنشاء عدة نماذج مرتبطة:

```php
$post = Post::find(1);

$post->comments()->createMany([
    ['message' => 'A new comment.'],
    ['message' => 'Another new comment.'],
]);
```

يمكن استخدام التابعين `createQuietly` و`createManyQuietly` لإنشاء نموذج أو أكثر دون إطلاق أي أحداث:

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

يمكنك أيضًا استخدام التوابع `findOrNew` و`firstOrNew` و`firstOrCreate` و`updateOrCreate` لـ[إنشاء النماذج وتحديثها في العلاقات](/docs/{{version}}/eloquent#upserts).

> [!NOTE]
> قبل استخدام التابع `create`، احرص على مراجعة توثيق [الإسناد الجماعي (mass assignment)](/docs/{{version}}/eloquent#mass-assignment).

<a name="updating-belongs-to-relationships"></a>
### علاقات الانتماء (Belongs To)

إذا أردت إسناد نموذج فرعي إلى نموذج أب جديد، يمكنك استخدام التابع `associate`. في هذا المثال، يعرّف نموذج `User` علاقة `belongsTo` مع نموذج `Account`. سيضبط التابع `associate` المفتاح الأجنبي في النموذج الفرعي:

```php
use App\Models\Account;

$account = Account::find(10);

$user->account()->associate($account);

$user->save();
```

ولإزالة النموذج الأب من نموذج فرعي، يمكنك استخدام التابع `dissociate`. سيضبط هذا التابع المفتاح الأجنبي للعلاقة على `null`:

```php
$user->account()->dissociate();

$user->save();
```

<a name="updating-many-to-many-relationships"></a>
### علاقات متعدد إلى متعدد

<a name="attaching-detaching"></a>
#### الإرفاق / الفصل

يوفّر Eloquent أيضًا توابع تجعل التعامل مع علاقات متعدد إلى متعدد أكثر راحة. فمثلًا، لنتخيل أن للمستخدم أدوارًا كثيرة وأن للدور مستخدمين كثيرين. يمكنك استخدام التابع `attach` لإرفاق دور بمستخدم عبر إدراج سجل في الجدول الوسيط للعلاقة:

```php
use App\Models\User;

$user = User::find(1);

$user->roles()->attach($roleId);
```

عند إرفاق علاقة بنموذج، يمكنك أيضًا تمرير مصفوفة ببيانات إضافية تُدرج في الجدول الوسيط:

```php
$user->roles()->attach($roleId, ['expires' => $expires]);
```

قد يلزم أحيانًا إزالة دور من مستخدم. لإزالة سجل علاقة متعدد إلى متعدد، استخدم التابع `detach`. سيحذف التابع `detach` السجل المناسب من الجدول الوسيط؛ لكن النموذجين كليهما يبقيان في قاعدة البيانات:

```php
// Detach a single role from the user...
$user->roles()->detach($roleId);

// Detach all roles from the user...
$user->roles()->detach();
```

ولتسهيل الأمر، يقبل التابعان `attach` و`detach` أيضًا مصفوفات من المعرّفات كمدخلات:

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

يمكنك أيضًا استخدام التابع `sync` لبناء ارتباطات متعدد إلى متعدد. يقبل التابع `sync` مصفوفة من المعرّفات تُوضع في الجدول الوسيط. وأي معرّفات غير موجودة في المصفوفة المعطاة ستُزال من الجدول الوسيط. لذلك، بعد اكتمال هذه العملية، لن توجد في الجدول الوسيط سوى المعرّفات الموجودة في المصفوفة المعطاة:

```php
$user->roles()->sync([1, 2, 3]);
```

يمكنك أيضًا تمرير قيم إضافية للجدول الوسيط مع المعرّفات:

```php
$user->roles()->sync([1 => ['expires' => true], 2, 3]);
```

إذا أردت إدراج قيم الجدول الوسيط نفسها مع كل معرّف نموذج في المزامنة، يمكنك استخدام التابع `syncWithPivotValues`:

```php
$user->roles()->syncWithPivotValues([1, 2, 3], ['active' => true]);
```

إذا لم ترد فصل المعرّفات الموجودة التي لا ترد في المصفوفة المعطاة، يمكنك استخدام التابع `syncWithoutDetaching`:

```php
$user->roles()->syncWithoutDetaching([1, 2, 3]);
```

<a name="toggling-associations"></a>
#### تبديل الارتباطات

توفّر علاقة متعدد إلى متعدد أيضًا التابع `toggle` الذي «يبدّل» حالة الإرفاق لمعرّفات النماذج المرتبطة المعطاة. فإذا كان المعرّف المعطى مرفقًا حاليًا، فسيُفصل. وبالمثل، إذا كان مفصولًا حاليًا، فسيُرفق:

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
#### عمليات pivot ضمن معاملة

لكل عملية من عمليات pivot المذكورة أعلاه نسخة `OrFail` (وهي `attachOrFail` و`detachOrFail` و`syncOrFail` و`syncWithoutDetachingOrFail` و`toggleOrFail`) تغلّف العملية داخل معاملة (transaction) في قاعدة البيانات، بحيث يُتراجَع تلقائيًا (rollback) عن جميع التغييرات إذا رُمي استثناء:

```php
$user->roles()->attachOrFail([1, 2, 3]);

$user->roles()->syncOrFail([1, 2, 3]);
```

<a name="updating-a-record-on-the-intermediate-table"></a>
#### تحديث سجل في الجدول الوسيط

إذا احتجت إلى تحديث صف موجود في الجدول الوسيط لعلاقتك، يمكنك استخدام التابع `updateExistingPivot`. يقبل هذا التابع المفتاح الأجنبي للسجل الوسيط ومصفوفة بالسمات المراد تحديثها:

```php
$user = User::find(1);

$user->roles()->updateExistingPivot($roleId, [
    'active' => false,
]);
```

<a name="touching-parent-timestamps"></a>
## تحديث الطوابع الزمنية للنماذج الأب

عندما يعرّف نموذج علاقة `belongsTo` أو `belongsToMany` مع نموذج آخر، مثل `Comment` الذي ينتمي إلى `Post`، يكون من المفيد أحيانًا تحديث الطابع الزمني للنموذج الأب عند تحديث النموذج الفرعي.

فمثلًا، عند تحديث نموذج `Comment`، قد ترغب في «تحديث» (touch) الطابع الزمني `updated_at` للنموذج `Post` المالك تلقائيًا ليصبح التاريخ والوقت الحاليين. لتحقيق ذلك، يمكنك استخدام سمة PHP باسم `Touches` في نموذجك الفرعي، تحدّد فيها أسماء العلاقات التي ينبغي تحديث طوابعها الزمنية `updated_at` عند تحديث النموذج الفرعي:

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
> لن تُحدَّث الطوابع الزمنية للنماذج الأب إلا إذا حُدِّث النموذج الفرعي باستخدام التابع `save` في Eloquent.
