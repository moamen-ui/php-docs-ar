# Eloquent: الـ factories

- [مقدمة](#introduction)
- [تعريف الـ model factories](#defining-model-factories)
    - [توليد الـ factories](#generating-factories)
    - [حالات الـ factory](#factory-states)
    - [الـ callbacks في الـ factory](#factory-callbacks)
- [إنشاء الـ models باستخدام الـ factories](#creating-models-using-factories)
    - [إنشاء نسخ من الـ models](#instantiating-models)
    - [حفظ الـ models](#persisting-models)
    - [التسلسلات](#sequences)
- [العلاقات في الـ factories](#factory-relationships)
    - [علاقات has many](#has-many-relationships)
    - [علاقات belongs to](#belongs-to-relationships)
    - [علاقات many to many](#many-to-many-relationships)
    - [علاقات polymorphic](#polymorphic-relationships)
    - [تعريف العلاقات داخل الـ factories](#defining-relationships-within-factories)
    - [إعادة استخدام model موجود في العلاقات](#recycling-an-existing-model-for-relationships)

<a name="introduction"></a>
## مقدمة

عند اختبار تطبيقك أو عمل seeding لقاعدة بياناتك، قد تحتاج إلى إدراج بعض السجلات في قاعدة بياناتك. وبدلًا من تحديد قيمة كل عمود يدويًا، يتيح لك Laravel تعريف مجموعة من السمات (attribute) الافتراضية لكل [Eloquent model](/docs/{{version}}/eloquent) باستخدام الـ model factories.

للاطلاع على مثال لكتابة factory، ألقِ نظرة على الملف `database/factories/UserFactory.php` في تطبيقك. يأتي هذا الـ factory مع جميع تطبيقات Laravel الجديدة، ويحتوي على تعريف الـ factory التالي:

```php
namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
```

كما ترى، الـ factories في أبسط صورها أصناف (class) توسّع صنف الـ factory الأساسي في Laravel وتعرّف الدالة `definition`. تُرجع الدالة `definition` مجموعة قيم السمات الافتراضية التي ينبغي تطبيقها عند إنشاء model باستخدام الـ factory.

وعبر الدالة المساعدة `fake`، تستطيع الـ factories الوصول إلى مكتبة PHP المسماة [Faker](https://github.com/FakerPHP/Faker)، التي تتيح لك توليد أنواع مختلفة من البيانات العشوائية بسهولة لأغراض الاختبار والـ seeding.

> [!NOTE]
> يمكنك تغيير اللغة المحلية (locale) لمكتبة Faker في تطبيقك بتحديث الخيار `faker_locale` في ملف الإعدادات `config/app.php`.

<a name="defining-model-factories"></a>
## تعريف الـ model factories

<a name="generating-factories"></a>
### توليد الـ factories

لإنشاء factory، نفّذ [أمر Artisan](/docs/{{version}}/artisan) المسمى `make:factory`:

```shell
php artisan make:factory PostFactory
```

سيوضع صنف (class) الـ factory الجديد في المجلد `database/factories`.

<a name="factory-and-model-discovery-conventions"></a>
#### أعراف اكتشاف الـ model والـ factory

بعد تعريف الـ factories، يمكنك استخدام الدالة `factory` الثابتة (static) التي يوفّرها الـ trait `Illuminate\Database\Eloquent\Factories\HasFactory` للـ models، لإنشاء نسخة (instance) من الـ factory الخاص بذلك الـ model.

تعتمد الدالة `factory` في الـ trait `HasFactory` على أعراف لتحديد الـ factory المناسب للـ model الذي أُسند إليه الـ trait. وتحديدًا، ستبحث الدالة عن factory في مساحة الأسماء (namespace) `Database\Factories` يطابق اسم صنفه (class) اسمَ الـ model وينتهي باللاحقة `Factory`. إذا لم تنطبق هذه الأعراف على تطبيقك أو الـ factory، فيمكنك إضافة سمة PHP `UseFactory` إلى الـ model لتحديد الـ factory الخاص به يدويًا:

```php
use Illuminate\Database\Eloquent\Attributes\UseFactory;
use Database\Factories\Administration\FlightFactory;

#[UseFactory(FlightFactory::class)]
class Flight extends Model
{
    // ...
}
```

وبدلًا من ذلك، يمكنك تجاوز (override) الدالة `newFactory` في الـ model ليُرجع مباشرةً نسخة من الـ factory المقابل للـ model:

```php
use Database\Factories\Administration\FlightFactory;

/**
 * Create a new factory instance for the model.
 */
protected static function newFactory()
{
    return FlightFactory::new();
}
```

ثم استخدم سمة PHP `UseModel` في الـ factory المقابل لتحديد الـ model:

```php
use App\Administration\Flight;
use Illuminate\Database\Eloquent\Factories\Attributes\UseModel;
use Illuminate\Database\Eloquent\Factories\Factory;

#[UseModel(Flight::class)]
class FlightFactory extends Factory
{
    // ...
}
```

<a name="factory-states"></a>
### حالات الـ factory

تتيح لك دوال معالجة الحالة (state) تعريف تعديلات منفصلة يمكن تطبيقها على الـ model factories بأي تركيبة. فمثلًا، قد يحتوي الـ factory `Database\Factories\UserFactory` على دالة حالة باسم `suspended` تعدّل إحدى قيم السمات (attribute) الافتراضية.

عادةً تستدعي دوال تحويل الحالة الدالة `state` التي يوفّرها صنف (class) الـ factory الأساسي في Laravel. تقبل الدالة `state` closure يستقبل مصفوفة (array) السمات الخام المعرّفة للـ factory، ويجب أن يُرجع مصفوفة بالسمات المراد تعديلها:

```php
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Indicate that the user is suspended.
 */
public function suspended(): Factory
{
    return $this->state(function (array $attributes) {
        return [
            'account_status' => 'suspended',
        ];
    });
}
```

<a name="trashed-state"></a>
#### حالة «trashed»

إذا كان Eloquent model يدعم [الـ soft delete](/docs/{{version}}/eloquent#soft-deleting)، فيمكنك استدعاء دالة الحالة (state) المضمّنة `trashed` للإشارة إلى أن الـ model المُنشأ ينبغي أن يكون «soft deleted» منذ البداية. ولا تحتاج إلى تعريف الحالة `trashed` يدويًا، إذ هي متاحة تلقائيًا لجميع الـ factories:

```php
use App\Models\User;

$user = User::factory()->trashed()->create();
```

<a name="factory-callbacks"></a>
### الـ callbacks في الـ factory

تُسجَّل الـ callbacks الخاصة بالـ factory باستخدام الدالتين `afterMaking` و`afterCreating`، وتتيح لك تنفيذ مهام إضافية بعد إنشاء الـ model في الذاكرة (making) أو بعد إنشائه وحفظه (creating). ينبغي أن تسجّل هذه الـ callbacks بتعريف الدالة `configure` في صنف (class) الـ factory. وسيستدعي Laravel هذه الدالة تلقائيًا عند إنشاء نسخة (instance) من الـ factory:

```php
namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class UserFactory extends Factory
{
    /**
     * Configure the model factory.
     */
    public function configure(): static
    {
        return $this->afterMaking(function (User $user) {
            // ...
        })->afterCreating(function (User $user) {
            // ...
        });
    }

    // ...
}
```

ويمكنك أيضًا تسجيل الـ callbacks الخاصة بالـ factory داخل دوال الحالة (state) لتنفيذ مهام إضافية خاصة بحالة معينة:

```php
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Indicate that the user is suspended.
 */
public function suspended(): Factory
{
    return $this->state(function (array $attributes) {
        return [
            'account_status' => 'suspended',
        ];
    })->afterMaking(function (User $user) {
        // ...
    })->afterCreating(function (User $user) {
        // ...
    });
}
```

<a name="creating-models-using-factories"></a>
## إنشاء الـ models باستخدام الـ factories

<a name="instantiating-models"></a>
### إنشاء نسخ من الـ models

بعد تعريف الـ factories، يمكنك استخدام الدالة `factory` الثابتة (static) التي يوفّرها الـ trait `Illuminate\Database\Eloquent\Factories\HasFactory` للـ models، لإنشاء نسخة (instance) من الـ factory الخاص بذلك الـ model. لنلقِ نظرة على بعض أمثلة إنشاء الـ models. أولًا، سنستخدم الدالة `make` لإنشاء models دون حفظها في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->make();
```

ويمكنك إنشاء collection من عدة models باستخدام الدالة `count`:

```php
$users = User::factory()->count(3)->make();
```

<a name="applying-states"></a>
#### تطبيق الحالات

يمكنك أيضًا تطبيق أي من [الحالات (state)](#factory-states) على الـ models. وإذا أردت تطبيق عدة تحويلات حالة على الـ models، فيمكنك ببساطة استدعاء دوال تحويل الحالة مباشرةً:

```php
$users = User::factory()->count(5)->suspended()->make();
```

<a name="overriding-attributes"></a>
#### تجاوز السمات

إذا أردت تجاوز (override) بعض القيم الافتراضية للـ models، فيمكنك تمرير مصفوفة (array) قيم إلى الدالة `make`. ستُستبدل السمات (attribute) المحددة فقط، بينما تبقى بقية السمات على قيمها الافتراضية كما حددها الـ factory:

```php
$user = User::factory()->make([
    'name' => 'Abigail Otwell',
]);
```

وبدلًا من ذلك، يمكن استدعاء الدالة `state` مباشرةً على نسخة (instance) الـ factory لتنفيذ تحويل حالة (state) ضمن السطر نفسه:

```php
$user = User::factory()->state([
    'name' => 'Abigail Otwell',
])->make();
```

> [!NOTE]
> تُعطَّل [حماية الـ mass assignment](/docs/{{version}}/eloquent#mass-assignment) تلقائيًا عند إنشاء الـ models باستخدام الـ factories.

<a name="persisting-models"></a>
### حفظ الـ models

تنشئ الدالة `create` نسخًا (instance) من الـ models وتحفظها في قاعدة البيانات باستخدام الدالة `save` في Eloquent:

```php
use App\Models\User;

// Create a single App\Models\User instance...
$user = User::factory()->create();

// Create three App\Models\User instances...
$users = User::factory()->count(3)->create();
```

ويمكنك تجاوز (override) سمات (attribute) الـ model الافتراضية في الـ factory بتمرير مصفوفة (array) سمات إلى الدالة `create`:

```php
$user = User::factory()->create([
    'name' => 'Abigail',
]);
```

<a name="sequences"></a>
### التسلسلات

قد ترغب أحيانًا في تبديل قيمة سمة (attribute) معينة من سمات الـ model لكل model يُنشأ. يمكنك تحقيق ذلك بتعريف تحويل حالة (state) على شكل تسلسل (sequence). فمثلًا، قد ترغب في تبديل قيمة العمود `admin` بين `Y` و`N` لكل مستخدم يُنشأ:

```php
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Sequence;

$users = User::factory()
    ->count(10)
    ->state(new Sequence(
        ['admin' => 'Y'],
        ['admin' => 'N'],
    ))
    ->create();
```

في هذا المثال، سيُنشأ خمسة مستخدمين بقيمة `admin` تساوي `Y`، وخمسة مستخدمين بقيمة `admin` تساوي `N`.

وإذا لزم الأمر، يمكنك تضمين closure قيمةً في التسلسل. سيُستدعى الـ closure في كل مرة يحتاج فيها التسلسل إلى قيمة جديدة:

```php
use Illuminate\Database\Eloquent\Factories\Sequence;

$users = User::factory()
    ->count(10)
    ->state(new Sequence(
        fn (Sequence $sequence) => ['role' => UserRoles::all()->random()],
    ))
    ->create();
```

داخل الـ closure الخاص بالتسلسل، يمكنك الوصول إلى الخاصية `$index` في نسخة (instance) التسلسل التي تُحقن في الـ closure. تحتوي الخاصية `$index` على عدد مرات التكرار التي مرّ بها التسلسل حتى الآن:

```php
$users = User::factory()
    ->count(10)
    ->state(new Sequence(
        fn (Sequence $sequence) => ['name' => 'Name '.$sequence->index],
    ))
    ->create();
```

وللتسهيل، يمكن أيضًا تطبيق التسلسلات باستخدام الدالة `sequence`، التي تستدعي الدالة `state` داخليًا. تقبل الدالة `sequence` closure أو مصفوفات (array) من السمات المتسلسلة:

```php
$users = User::factory()
    ->count(2)
    ->sequence(
        ['name' => 'First User'],
        ['name' => 'Second User'],
    )
    ->create();
```

<a name="factory-relationships"></a>
## العلاقات في الـ factories

<a name="has-many-relationships"></a>
### علاقات has many

لننتقل الآن إلى بناء علاقات (relationship) الـ Eloquent models باستخدام دوال الـ factories السلسة (fluent) في Laravel. أولًا، لنفترض أن تطبيقنا يحتوي على الـ model `App\Models\User` والـ model `App\Models\Post`. ولنفترض أيضًا أن الـ model `User` يعرّف علاقة `hasMany` مع `Post`. يمكننا إنشاء مستخدم لديه ثلاثة منشورات باستخدام الدالة `has` التي توفّرها الـ factories في Laravel. تقبل الدالة `has` نسخة (instance) من factory:

```php
use App\Models\Post;
use App\Models\User;

$user = User::factory()
    ->has(Post::factory()->count(3))
    ->create();
```

وفق الأعراف، عند تمرير model `Post` إلى الدالة `has`، سيفترض Laravel أن الـ model `User` لا بد أن يحتوي على دالة `posts` تعرّف العلاقة. وإذا لزم الأمر، يمكنك تحديد اسم العلاقة التي تريد التعامل معها صراحةً:

```php
$user = User::factory()
    ->has(Post::factory()->count(3), 'posts')
    ->create();
```

وبالطبع، يمكنك تطبيق تعديلات الحالة (state) على الـ models المرتبطة. بالإضافة إلى ذلك، يمكنك تمرير تحويل حالة قائم على closure إذا كان تغيير الحالة يتطلب الوصول إلى الـ model الأب (parent):

```php
$user = User::factory()
    ->has(
        Post::factory()
            ->count(3)
            ->state(function (array $attributes, User $user) {
                return ['user_type' => $user->type];
            })
    )
    ->create();
```

<a name="has-many-relationships-using-magic-methods"></a>
#### استخدام الدوال السحرية

للتسهيل، يمكنك استخدام دوال علاقات الـ factory السحرية (magic methods) في Laravel لبناء العلاقات (relationship). فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن الـ models المرتبطة ينبغي إنشاؤها عبر دالة العلاقة `posts` في الـ model `User`:

```php
$user = User::factory()
    ->hasPosts(3)
    ->create();
```

عند استخدام الدوال السحرية لإنشاء علاقات الـ factory، يمكنك تمرير مصفوفة (array) سمات (attribute) لتجاوزها (override) في الـ models المرتبطة:

```php
$user = User::factory()
    ->hasPosts(3, [
        'published' => false,
    ])
    ->create();
```

ويمكنك أيضًا تمرير عدة مصفوفات سمات لإنشاء models مرتبطة بحالة (state) خاصة بكل model. سيطبّق Laravel كل مصفوفة بالترتيب:

```php
$user = User::factory()
    ->hasPosts(
        ['title' => 'First Post'],
        ['title' => 'Second Post'],
        ['title' => 'Third Post'],
    )
    ->create();
```

ويمكنك تمرير تحويل حالة قائم على closure إذا كان تغيير الحالة يتطلب الوصول إلى الـ model الأب (parent):

```php
$user = User::factory()
    ->hasPosts(3, function (array $attributes, User $user) {
        return ['user_type' => $user->type];
    })
    ->create();
```

<a name="belongs-to-relationships"></a>
### علاقات belongs to

بعد أن استعرضنا كيفية بناء علاقات (relationship) «has many» باستخدام الـ factories، لنستعرض العلاقة العكسية. يمكن استخدام الدالة `for` لتحديد الـ model الأب (parent) الذي تنتمي إليه الـ models التي ينشئها الـ factory. فمثلًا، يمكننا إنشاء ثلاث نسخ (instance) من الـ model `App\Models\Post` تنتمي إلى مستخدم واحد:

```php
use App\Models\Post;
use App\Models\User;

$posts = Post::factory()
    ->count(3)
    ->for(User::factory()->state([
        'name' => 'Jessica Archer',
    ]))
    ->create();
```

وإذا كانت لديك بالفعل نسخة من الـ model الأب ينبغي ربطها بالـ models التي تنشئها، فيمكنك تمرير نسخة الـ model إلى الدالة `for`:

```php
$user = User::factory()->create();

$posts = Post::factory()
    ->count(3)
    ->for($user)
    ->create();
```

<a name="belongs-to-relationships-using-magic-methods"></a>
#### استخدام الدوال السحرية

للتسهيل، يمكنك استخدام دوال علاقات الـ factory السحرية (magic methods) في Laravel لتعريف علاقات «belongs to» (relationship). فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن المنشورات الثلاثة ينبغي أن تنتمي إلى علاقة `user` في الـ model `Post`:

```php
$posts = Post::factory()
    ->count(3)
    ->forUser([
        'name' => 'Jessica Archer',
    ])
    ->create();
```

<a name="many-to-many-relationships"></a>
### علاقات many to many

مثل [علاقات (relationship) has many](#has-many-relationships)، يمكن إنشاء علاقات «many to many» باستخدام الدالة `has`:

```php
use App\Models\Role;
use App\Models\User;

$user = User::factory()
    ->has(Role::factory()->count(3))
    ->create();
```

<a name="pivot-table-attributes"></a>
#### سمات جدول الـ pivot

إذا احتجت إلى تعريف سمات (attribute) ينبغي تعيينها في جدول الـ pivot الذي يربط بين اثنين من الـ models، فيمكنك استخدام الدالة `hasAttached`. تقبل هذه الدالة مصفوفة (array) بأسماء سمات جدول الـ pivot وقيمها وسيطًا (argument) ثانيًا:

```php
use App\Models\Role;
use App\Models\User;

$user = User::factory()
    ->hasAttached(
        Role::factory()->count(3),
        ['active' => true]
    )
    ->create();
```

ويمكنك تمرير تحويل حالة (state) قائم على closure إذا كان تغيير الحالة يتطلب الوصول إلى الـ model المرتبط:

```php
$user = User::factory()
    ->hasAttached(
        Role::factory()
            ->count(3)
            ->state(function (array $attributes, User $user) {
                return ['name' => $user->name.' Role'];
            }),
        ['active' => true]
    )
    ->create();
```

ويمكنك أيضًا تمرير مصفوفة من مصفوفات جدول الـ pivot لتوفير بيانات فريدة في جدول الـ pivot لكل model مرتبط:

```php
$user = User::factory()
    ->hasAttached(
        Role::factory(),
        [
            ['active' => true],
            ['active' => false],
        ]
    )
    ->create();
```

وإذا كانت لديك بالفعل نسخ (instance) من الـ models ترغب في إرفاقها بالـ models التي تنشئها، فيمكنك تمرير نسخ الـ models إلى الدالة `hasAttached`. في هذا المثال، ستُرفق الأدوار الثلاثة نفسها بالمستخدمين الثلاثة جميعًا:

```php
$roles = Role::factory()->count(3)->create();

$users = User::factory()
    ->count(3)
    ->hasAttached($roles, ['active' => true])
    ->create();
```

<a name="many-to-many-relationships-using-magic-methods"></a>
#### استخدام الدوال السحرية

للتسهيل، يمكنك استخدام دوال علاقات الـ factory السحرية (magic methods) في Laravel لتعريف علاقات (relationship) «many to many». فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن الـ models المرتبطة ينبغي إنشاؤها عبر دالة العلاقة `roles` في الـ model `User`:

```php
$user = User::factory()
    ->hasRoles(1, [
        'name' => 'Editor'
    ])
    ->create();
```

<a name="polymorphic-relationships"></a>
### علاقات polymorphic

يمكن أيضًا إنشاء [علاقات (relationship) polymorphic](/docs/{{version}}/eloquent-relationships#polymorphic-relationships) باستخدام الـ factories. تُنشأ علاقات «morph many» بالطريقة نفسها التي تُنشأ بها علاقات «has many» المعتادة. فمثلًا، إذا كان الـ model `App\Models\Post` يملك علاقة `morphMany` مع الـ model `App\Models\Comment`:

```php
use App\Models\Post;

$post = Post::factory()->hasComments(3)->create();
```

<a name="morph-to-relationships"></a>
#### علاقات morph to

لا يمكن استخدام الدوال السحرية (magic methods) لإنشاء علاقات `morphTo`. وبدلًا من ذلك، يجب استخدام الدالة `for` مباشرةً مع تحديد اسم العلاقة (relationship) صراحةً. فمثلًا، تخيّل أن الـ model `Comment` يحتوي على دالة `commentable` تعرّف علاقة `morphTo`. في هذه الحالة، يمكننا إنشاء ثلاثة تعليقات تنتمي إلى منشور واحد باستخدام الدالة `for` مباشرةً:

```php
$comments = Comment::factory()->count(3)->for(
    Post::factory(), 'commentable'
)->create();
```

<a name="polymorphic-many-to-many-relationships"></a>
#### علاقات many to many polymorphic

يمكن إنشاء علاقات (relationship) «many to many» polymorphic (`morphToMany` / `morphedByMany`) تمامًا مثل علاقات «many to many» غير polymorphic:

```php
use App\Models\Tag;
use App\Models\Video;

$video = Video::factory()
    ->hasAttached(
        Tag::factory()->count(3),
        ['public' => true]
    )
    ->create();
```

وبالطبع، يمكن أيضًا استخدام الدالة السحرية (magic method) `has` لإنشاء علاقات «many to many» polymorphic:

```php
$video = Video::factory()
    ->hasTags(3, ['public' => true])
    ->create();
```

<a name="defining-relationships-within-factories"></a>
### تعريف العلاقات داخل الـ factories

لتعريف علاقة (relationship) داخل الـ model factory، ستسند عادةً نسخة (instance) جديدة من factory إلى المفتاح الأجنبي (foreign key) للعلاقة. ويحدث هذا عادةً في العلاقات «العكسية» مثل `belongsTo` و`morphTo`. فمثلًا، إذا أردت إنشاء مستخدم جديد عند إنشاء منشور، فيمكنك فعل ما يلي:

```php
use App\Models\User;

/**
 * Define the model's default state.
 *
 * @return array<string, mixed>
 */
public function definition(): array
{
    return [
        'user_id' => User::factory(),
        'title' => fake()->title(),
        'content' => fake()->paragraph(),
    ];
}
```

وإذا كانت أعمدة العلاقة تعتمد على الـ factory الذي يعرّفها، فيمكنك إسناد closure إلى سمة (attribute). سيستقبل الـ closure مصفوفة (array) سمات الـ factory بعد تقييمها:

```php
/**
 * Define the model's default state.
 *
 * @return array<string, mixed>
 */
public function definition(): array
{
    return [
        'user_id' => User::factory(),
        'user_type' => function (array $attributes) {
            return User::find($attributes['user_id'])->type;
        },
        'title' => fake()->title(),
        'content' => fake()->paragraph(),
    ];
}
```

<a name="recycling-an-existing-model-for-relationships"></a>
### إعادة استخدام model موجود في العلاقات

إذا كانت لديك models تشترك في علاقة (relationship) مع model آخر، فيمكنك استخدام الدالة `recycle` لضمان إعادة استخدام نسخة (instance) واحدة من الـ model المرتبط في جميع العلاقات التي ينشئها الـ factory.

فمثلًا، تخيّل أن لديك الـ models `Airline` و`Flight` و`Ticket`، حيث تنتمي التذكرة إلى شركة طيران وإلى رحلة، وتنتمي الرحلة أيضًا إلى شركة طيران. عند إنشاء التذاكر، سترغب على الأرجح في أن تكون شركة الطيران نفسها للتذكرة وللرحلة، لذا يمكنك تمرير نسخة من شركة الطيران إلى الدالة `recycle`:

```php
Ticket::factory()
    ->recycle(Airline::factory()->create())
    ->create();
```

قد تجد الدالة `recycle` مفيدة بصورة خاصة إذا كانت لديك models تنتمي إلى مستخدم أو فريق مشترك.

وتقبل الدالة `recycle` أيضًا collection من الـ models الموجودة. وعندما يُمرَّر collection إلى الدالة `recycle`، سيُختار model عشوائي من الـ collection كلما احتاج الـ factory إلى model من ذلك النوع:

```php
Ticket::factory()
    ->recycle($airlines)
    ->create();
```
