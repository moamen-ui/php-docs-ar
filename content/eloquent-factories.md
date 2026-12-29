# Eloquent: المصانع (Factories)

- [مقدمة](#introduction)
- [تعريف مصانع النماذج](#defining-model-factories)
    - [توليد المصانع](#generating-factories)
    - [حالات المصنع](#factory-states)
    - [دوال رد النداء في المصنع](#factory-callbacks)
- [إنشاء النماذج باستخدام المصانع](#creating-models-using-factories)
    - [إنشاء نسخ من النماذج](#instantiating-models)
    - [حفظ النماذج](#persisting-models)
    - [التسلسلات (Sequences)](#sequences)
- [العلاقات في المصانع](#factory-relationships)
    - [علاقات واحد إلى متعدد (Has Many)](#has-many-relationships)
    - [علاقات الانتماء (Belongs To)](#belongs-to-relationships)
    - [علاقات متعدد إلى متعدد](#many-to-many-relationships)
    - [العلاقات متعددة الأشكال](#polymorphic-relationships)
    - [تعريف العلاقات داخل المصانع](#defining-relationships-within-factories)
    - [إعادة استخدام نموذج موجود في العلاقات](#recycling-an-existing-model-for-relationships)

<a name="introduction"></a>
## مقدمة

عند اختبار تطبيقك أو بذر قاعدة بياناتك (seeding)، قد تحتاج إلى إدراج بعض السجلات في قاعدة بياناتك. وبدلًا من تحديد قيمة كل عمود يدويًا، يتيح لك Laravel تعريف مجموعة من السمات الافتراضية لكل نموذج من [نماذج Eloquent](/docs/{{version}}/eloquent) باستخدام مصانع النماذج (model factories).

للاطلاع على مثال لكتابة مصنع، ألقِ نظرة على الملف `database/factories/UserFactory.php` في تطبيقك. يأتي هذا المصنع مع جميع تطبيقات Laravel الجديدة، ويحتوي على تعريف المصنع التالي:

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

كما ترى، المصانع في أبسط صورها أصناف توسّع صنف المصنع الأساسي في Laravel وتعرّف التابع `definition`. يُرجع التابع `definition` مجموعة قيم السمات الافتراضية التي ينبغي تطبيقها عند إنشاء نموذج باستخدام المصنع.

وعبر الدالة المساعدة `fake`، تستطيع المصانع الوصول إلى مكتبة PHP المسماة [Faker](https://github.com/FakerPHP/Faker)، التي تتيح لك توليد أنواع مختلفة من البيانات العشوائية بسهولة لأغراض الاختبار والبذر.

> [!NOTE]
> يمكنك تغيير اللغة المحلية (locale) لمكتبة Faker في تطبيقك بتحديث الخيار `faker_locale` في ملف الإعدادات `config/app.php`.

<a name="defining-model-factories"></a>
## تعريف مصانع النماذج

<a name="generating-factories"></a>
### توليد المصانع

لإنشاء مصنع، نفّذ [أمر Artisan](/docs/{{version}}/artisan) المسمى `make:factory`:

```shell
php artisan make:factory PostFactory
```

سيوضع صنف المصنع الجديد في المجلد `database/factories`.

<a name="factory-and-model-discovery-conventions"></a>
#### أعراف اكتشاف النموذج والمصنع

بعد تعريف مصانعك، يمكنك استخدام التابع الساكن `factory` الذي توفّره السمة (trait) `Illuminate\Database\Eloquent\Factories\HasFactory` لنماذجك، لإنشاء نسخة من المصنع الخاص بذلك النموذج.

يعتمد التابع `factory` في السمة (trait) `HasFactory` على أعراف لتحديد المصنع المناسب للنموذج الذي أُسندت إليه السمة. وتحديدًا، سيبحث التابع عن مصنع في مساحة الأسماء (namespace) `Database\Factories` يطابق اسم صنفه اسمَ النموذج وينتهي باللاحقة `Factory`. إذا لم تنطبق هذه الأعراف على تطبيقك أو مصنعك، فيمكنك إضافة سمة PHP (attribute) `UseFactory` إلى النموذج لتحديد مصنعه يدويًا:

```php
use Illuminate\Database\Eloquent\Attributes\UseFactory;
use Database\Factories\Administration\FlightFactory;

#[UseFactory(FlightFactory::class)]
class Flight extends Model
{
    // ...
}
```

وبدلًا من ذلك، يمكنك تجاوز (override) التابع `newFactory` في نموذجك ليُرجع مباشرةً نسخة من المصنع المقابل للنموذج:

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

ثم استخدم سمة PHP `UseModel` في المصنع المقابل لتحديد النموذج:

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
### حالات المصنع

تتيح لك توابع معالجة الحالة (state) تعريف تعديلات منفصلة يمكن تطبيقها على مصانع نماذجك بأي تركيبة. فمثلًا، قد يحتوي المصنع `Database\Factories\UserFactory` على تابع حالة باسم `suspended` يعدّل إحدى قيم السمات الافتراضية.

عادةً تستدعي توابع تحويل الحالة التابع `state` الذي يوفّره صنف المصنع الأساسي في Laravel. يقبل التابع `state` دالة مغلقة (closure) تستقبل مصفوفة السمات الخام المعرّفة للمصنع، ويجب أن تُرجع مصفوفة بالسمات المراد تعديلها:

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
#### حالة «المحذوف» (Trashed)

إذا كان نموذج Eloquent لديك يدعم [الحذف الناعم](/docs/{{version}}/eloquent#soft-deleting) (soft delete)، فيمكنك استدعاء تابع الحالة المضمّن `trashed` للإشارة إلى أن النموذج المُنشأ ينبغي أن يكون «محذوفًا حذفًا ناعمًا» منذ البداية. ولا تحتاج إلى تعريف الحالة `trashed` يدويًا، إذ هي متاحة تلقائيًا لجميع المصانع:

```php
use App\Models\User;

$user = User::factory()->trashed()->create();
```

<a name="factory-callbacks"></a>
### دوال رد النداء في المصنع

تُسجَّل دوال رد النداء (callbacks) الخاصة بالمصنع باستخدام التابعين `afterMaking` و`afterCreating`، وتتيح لك تنفيذ مهام إضافية بعد إنشاء النموذج في الذاكرة (making) أو بعد إنشائه وحفظه (creating). ينبغي أن تسجّل دوال رد النداء هذه بتعريف التابع `configure` في صنف المصنع. وسيستدعي Laravel هذا التابع تلقائيًا عند إنشاء نسخة من المصنع:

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

ويمكنك أيضًا تسجيل دوال رد النداء الخاصة بالمصنع داخل توابع الحالة لتنفيذ مهام إضافية خاصة بحالة معينة:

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
## إنشاء النماذج باستخدام المصانع

<a name="instantiating-models"></a>
### إنشاء نسخ من النماذج

بعد تعريف مصانعك، يمكنك استخدام التابع الساكن `factory` الذي توفّره السمة (trait) `Illuminate\Database\Eloquent\Factories\HasFactory` لنماذجك، لإنشاء نسخة من المصنع الخاص بذلك النموذج. لنلقِ نظرة على بعض أمثلة إنشاء النماذج. أولًا، سنستخدم التابع `make` لإنشاء نماذج دون حفظها في قاعدة البيانات:

```php
use App\Models\User;

$user = User::factory()->make();
```

ويمكنك إنشاء مجموعة (collection) من عدة نماذج باستخدام التابع `count`:

```php
$users = User::factory()->count(3)->make();
```

<a name="applying-states"></a>
#### تطبيق الحالات

يمكنك أيضًا تطبيق أي من [الحالات](#factory-states) على النماذج. وإذا أردت تطبيق عدة تحويلات حالة على النماذج، فيمكنك ببساطة استدعاء توابع تحويل الحالة مباشرةً:

```php
$users = User::factory()->count(5)->suspended()->make();
```

<a name="overriding-attributes"></a>
#### تجاوز السمات

إذا أردت تجاوز بعض القيم الافتراضية لنماذجك، فيمكنك تمرير مصفوفة قيم إلى التابع `make`. ستُستبدل السمات المحددة فقط، بينما تبقى بقية السمات على قيمها الافتراضية كما حددها المصنع:

```php
$user = User::factory()->make([
    'name' => 'Abigail Otwell',
]);
```

وبدلًا من ذلك، يمكن استدعاء التابع `state` مباشرةً على نسخة المصنع لتنفيذ تحويل حالة ضمن السطر نفسه:

```php
$user = User::factory()->state([
    'name' => 'Abigail Otwell',
])->make();
```

> [!NOTE]
> تُعطَّل [حماية الإسناد الجماعي](/docs/{{version}}/eloquent#mass-assignment) تلقائيًا عند إنشاء النماذج باستخدام المصانع.

<a name="persisting-models"></a>
### حفظ النماذج

ينشئ التابع `create` نسخًا من النماذج ويحفظها في قاعدة البيانات باستخدام التابع `save` في Eloquent:

```php
use App\Models\User;

// Create a single App\Models\User instance...
$user = User::factory()->create();

// Create three App\Models\User instances...
$users = User::factory()->count(3)->create();
```

ويمكنك تجاوز سمات النموذج الافتراضية في المصنع بتمرير مصفوفة سمات إلى التابع `create`:

```php
$user = User::factory()->create([
    'name' => 'Abigail',
]);
```

<a name="sequences"></a>
### التسلسلات (Sequences)

قد ترغب أحيانًا في تبديل قيمة سمة معينة من سمات النموذج لكل نموذج يُنشأ. يمكنك تحقيق ذلك بتعريف تحويل حالة على شكل تسلسل. فمثلًا، قد ترغب في تبديل قيمة العمود `admin` بين `Y` و`N` لكل مستخدم يُنشأ:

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

وإذا لزم الأمر، يمكنك تضمين دالة مغلقة قيمةً في التسلسل. ستُستدعى الدالة المغلقة في كل مرة يحتاج فيها التسلسل إلى قيمة جديدة:

```php
use Illuminate\Database\Eloquent\Factories\Sequence;

$users = User::factory()
    ->count(10)
    ->state(new Sequence(
        fn (Sequence $sequence) => ['role' => UserRoles::all()->random()],
    ))
    ->create();
```

داخل الدالة المغلقة للتسلسل، يمكنك الوصول إلى الخاصية `$index` في نسخة التسلسل التي تُحقن في الدالة المغلقة. تحتوي الخاصية `$index` على عدد مرات التكرار التي مرّ بها التسلسل حتى الآن:

```php
$users = User::factory()
    ->count(10)
    ->state(new Sequence(
        fn (Sequence $sequence) => ['name' => 'Name '.$sequence->index],
    ))
    ->create();
```

وللتسهيل، يمكن أيضًا تطبيق التسلسلات باستخدام التابع `sequence`، الذي يستدعي التابع `state` داخليًا. يقبل التابع `sequence` دالة مغلقة أو مصفوفات من السمات المتسلسلة:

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
## العلاقات في المصانع

<a name="has-many-relationships"></a>
### علاقات واحد إلى متعدد (Has Many)

لننتقل الآن إلى بناء علاقات نماذج Eloquent باستخدام توابع المصانع السلسة (fluent) في Laravel. أولًا، لنفترض أن تطبيقنا يحتوي على النموذجين `App\Models\User` و`App\Models\Post`. ولنفترض أيضًا أن النموذج `User` يعرّف علاقة `hasMany` مع `Post`. يمكننا إنشاء مستخدم لديه ثلاثة منشورات باستخدام التابع `has` الذي توفّره مصانع Laravel. يقبل التابع `has` نسخة من مصنع:

```php
use App\Models\Post;
use App\Models\User;

$user = User::factory()
    ->has(Post::factory()->count(3))
    ->create();
```

وفق الأعراف، عند تمرير نموذج `Post` إلى التابع `has`، سيفترض Laravel أن النموذج `User` لا بد أن يحتوي على تابع `posts` يعرّف العلاقة. وإذا لزم الأمر، يمكنك تحديد اسم العلاقة التي تريد التعامل معها صراحةً:

```php
$user = User::factory()
    ->has(Post::factory()->count(3), 'posts')
    ->create();
```

وبالطبع، يمكنك تطبيق تعديلات الحالة على النماذج المرتبطة. بالإضافة إلى ذلك، يمكنك تمرير تحويل حالة قائم على دالة مغلقة إذا كان تغيير الحالة يتطلب الوصول إلى النموذج الأب:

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
#### استخدام التوابع السحرية

للتسهيل، يمكنك استخدام توابع علاقات المصنع السحرية (magic methods) في Laravel لبناء العلاقات. فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن النماذج المرتبطة ينبغي إنشاؤها عبر تابع العلاقة `posts` في النموذج `User`:

```php
$user = User::factory()
    ->hasPosts(3)
    ->create();
```

عند استخدام التوابع السحرية لإنشاء علاقات المصنع، يمكنك تمرير مصفوفة سمات لتجاوزها في النماذج المرتبطة:

```php
$user = User::factory()
    ->hasPosts(3, [
        'published' => false,
    ])
    ->create();
```

ويمكنك أيضًا تمرير عدة مصفوفات سمات لإنشاء نماذج مرتبطة بحالة خاصة بكل نموذج. سيطبّق Laravel كل مصفوفة بالترتيب:

```php
$user = User::factory()
    ->hasPosts(
        ['title' => 'First Post'],
        ['title' => 'Second Post'],
        ['title' => 'Third Post'],
    )
    ->create();
```

ويمكنك تمرير تحويل حالة قائم على دالة مغلقة إذا كان تغيير الحالة يتطلب الوصول إلى النموذج الأب:

```php
$user = User::factory()
    ->hasPosts(3, function (array $attributes, User $user) {
        return ['user_type' => $user->type];
    })
    ->create();
```

<a name="belongs-to-relationships"></a>
### علاقات الانتماء (Belongs To)

بعد أن استعرضنا كيفية بناء علاقات «واحد إلى متعدد» (has many) باستخدام المصانع، لنستعرض العلاقة العكسية. يمكن استخدام التابع `for` لتحديد النموذج الأب الذي تنتمي إليه النماذج التي ينشئها المصنع. فمثلًا، يمكننا إنشاء ثلاث نسخ من النموذج `App\Models\Post` تنتمي إلى مستخدم واحد:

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

وإذا كانت لديك بالفعل نسخة من النموذج الأب ينبغي ربطها بالنماذج التي تنشئها، فيمكنك تمرير نسخة النموذج إلى التابع `for`:

```php
$user = User::factory()->create();

$posts = Post::factory()
    ->count(3)
    ->for($user)
    ->create();
```

<a name="belongs-to-relationships-using-magic-methods"></a>
#### استخدام التوابع السحرية

للتسهيل، يمكنك استخدام توابع علاقات المصنع السحرية في Laravel لتعريف علاقات «الانتماء» (belongs to). فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن المنشورات الثلاثة ينبغي أن تنتمي إلى علاقة `user` في النموذج `Post`:

```php
$posts = Post::factory()
    ->count(3)
    ->forUser([
        'name' => 'Jessica Archer',
    ])
    ->create();
```

<a name="many-to-many-relationships"></a>
### علاقات متعدد إلى متعدد

مثل [علاقات واحد إلى متعدد](#has-many-relationships)، يمكن إنشاء علاقات «متعدد إلى متعدد» باستخدام التابع `has`:

```php
use App\Models\Role;
use App\Models\User;

$user = User::factory()
    ->has(Role::factory()->count(3))
    ->create();
```

<a name="pivot-table-attributes"></a>
#### سمات الجدول الوسيط

إذا احتجت إلى تعريف سمات ينبغي تعيينها في الجدول الوسيط (pivot) الذي يربط بين النموذجين، فيمكنك استخدام التابع `hasAttached`. يقبل هذا التابع مصفوفة بأسماء سمات الجدول الوسيط وقيمها وسيطًا ثانيًا:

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

ويمكنك تمرير تحويل حالة قائم على دالة مغلقة إذا كان تغيير الحالة يتطلب الوصول إلى النموذج المرتبط:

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

ويمكنك أيضًا تمرير مصفوفة من مصفوفات الجدول الوسيط لتوفير بيانات فريدة في الجدول الوسيط لكل نموذج مرتبط:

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

وإذا كانت لديك بالفعل نسخ من النماذج ترغب في إرفاقها بالنماذج التي تنشئها، فيمكنك تمرير نسخ النماذج إلى التابع `hasAttached`. في هذا المثال، ستُرفق الأدوار الثلاثة نفسها بالمستخدمين الثلاثة جميعًا:

```php
$roles = Role::factory()->count(3)->create();

$users = User::factory()
    ->count(3)
    ->hasAttached($roles, ['active' => true])
    ->create();
```

<a name="many-to-many-relationships-using-magic-methods"></a>
#### استخدام التوابع السحرية

للتسهيل، يمكنك استخدام توابع علاقات المصنع السحرية في Laravel لتعريف علاقات متعدد إلى متعدد. فمثلًا، سيعتمد المثال التالي على الأعراف ليحدّد أن النماذج المرتبطة ينبغي إنشاؤها عبر تابع العلاقة `roles` في النموذج `User`:

```php
$user = User::factory()
    ->hasRoles(1, [
        'name' => 'Editor'
    ])
    ->create();
```

<a name="polymorphic-relationships"></a>
### العلاقات متعددة الأشكال

يمكن أيضًا إنشاء [العلاقات متعددة الأشكال](/docs/{{version}}/eloquent-relationships#polymorphic-relationships) (polymorphic) باستخدام المصانع. تُنشأ علاقات «morph many» متعددة الأشكال بالطريقة نفسها التي تُنشأ بها علاقات «واحد إلى متعدد» المعتادة. فمثلًا، إذا كان النموذج `App\Models\Post` يملك علاقة `morphMany` مع النموذج `App\Models\Comment`:

```php
use App\Models\Post;

$post = Post::factory()->hasComments(3)->create();
```

<a name="morph-to-relationships"></a>
#### علاقات Morph To

لا يمكن استخدام التوابع السحرية لإنشاء علاقات `morphTo`. وبدلًا من ذلك، يجب استخدام التابع `for` مباشرةً مع تحديد اسم العلاقة صراحةً. فمثلًا، تخيّل أن النموذج `Comment` يحتوي على تابع `commentable` يعرّف علاقة `morphTo`. في هذه الحالة، يمكننا إنشاء ثلاثة تعليقات تنتمي إلى منشور واحد باستخدام التابع `for` مباشرةً:

```php
$comments = Comment::factory()->count(3)->for(
    Post::factory(), 'commentable'
)->create();
```

<a name="polymorphic-many-to-many-relationships"></a>
#### علاقات متعدد إلى متعدد متعددة الأشكال

يمكن إنشاء علاقات «متعدد إلى متعدد» متعددة الأشكال (`morphToMany` / `morphedByMany`) تمامًا مثل علاقات «متعدد إلى متعدد» غير متعددة الأشكال:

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

وبالطبع، يمكن أيضًا استخدام التابع السحري `has` لإنشاء علاقات «متعدد إلى متعدد» متعددة الأشكال:

```php
$video = Video::factory()
    ->hasTags(3, ['public' => true])
    ->create();
```

<a name="defining-relationships-within-factories"></a>
### تعريف العلاقات داخل المصانع

لتعريف علاقة داخل مصنع النموذج، ستسند عادةً نسخة جديدة من مصنع إلى المفتاح الأجنبي للعلاقة. ويحدث هذا عادةً في العلاقات «العكسية» مثل `belongsTo` و`morphTo`. فمثلًا، إذا أردت إنشاء مستخدم جديد عند إنشاء منشور، فيمكنك فعل ما يلي:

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

وإذا كانت أعمدة العلاقة تعتمد على المصنع الذي يعرّفها، فيمكنك إسناد دالة مغلقة إلى سمة. ستستقبل الدالة المغلقة مصفوفة سمات المصنع بعد تقييمها:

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
### إعادة استخدام نموذج موجود في العلاقات

إذا كانت لديك نماذج تشترك في علاقة مع نموذج آخر، فيمكنك استخدام التابع `recycle` لضمان إعادة استخدام نسخة واحدة من النموذج المرتبط في جميع العلاقات التي ينشئها المصنع.

فمثلًا، تخيّل أن لديك النماذج `Airline` و`Flight` و`Ticket`، حيث تنتمي التذكرة إلى شركة طيران وإلى رحلة، وتنتمي الرحلة أيضًا إلى شركة طيران. عند إنشاء التذاكر، سترغب على الأرجح في أن تكون شركة الطيران نفسها للتذكرة وللرحلة، لذا يمكنك تمرير نسخة من شركة الطيران إلى التابع `recycle`:

```php
Ticket::factory()
    ->recycle(Airline::factory()->create())
    ->create();
```

قد تجد التابع `recycle` مفيدًا بصورة خاصة إذا كانت لديك نماذج تنتمي إلى مستخدم أو فريق مشترك.

ويقبل التابع `recycle` أيضًا مجموعة من النماذج الموجودة. وعندما تُمرَّر مجموعة إلى التابع `recycle`، سيُختار نموذج عشوائي من المجموعة كلما احتاج المصنع إلى نموذج من ذلك النوع:

```php
Ticket::factory()
    ->recycle($airlines)
    ->create();
```
