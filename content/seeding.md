# قاعدة البيانات: بذر البيانات (Seeding)

- [مقدمة](#introduction)
- [كتابة الباذرات](#writing-seeders)
    - [استخدام مصانع النماذج](#using-model-factories)
    - [استدعاء باذرات إضافية](#calling-additional-seeders)
    - [كتم أحداث النماذج](#muting-model-events)
- [تشغيل الباذرات](#running-seeders)

<a name="introduction"></a>
## مقدمة

يوفّر Laravel إمكانية بذر قاعدة بياناتك ببيانات باستخدام أصناف البذر (seed classes). تُخزَّن جميع أصناف البذر في المجلد `database/seeders`. افتراضيًا يُعرَّف لك الصنف `DatabaseSeeder`. ومن هذا الصنف يمكنك استخدام التابع `call` لتشغيل أصناف بذر أخرى، مما يتيح لك التحكم في ترتيب بذر البيانات.

> [!NOTE]
> تُعطَّل [حماية الإسناد الجماعي (mass assignment)](/docs/{{version}}/eloquent#mass-assignment) تلقائيًا أثناء بذر قاعدة البيانات.

<a name="writing-seeders"></a>
## كتابة الباذرات

لإنشاء باذر (seeder)، نفّذ [أمر Artisan](/docs/{{version}}/artisan) التالي: `make:seeder`. ستوضع جميع الباذرات التي يولّدها إطار العمل في المجلد `database/seeders`:

```shell
php artisan make:seeder UserSeeder
```

يحتوي صنف الباذر افتراضيًا على تابع واحد فقط هو `run`. يُستدعى هذا التابع عند تنفيذ [أمر Artisan](/docs/{{version}}/artisan) المسمّى `db:seed`. وداخل التابع `run` يمكنك إدراج البيانات في قاعدة بياناتك بالطريقة التي تريدها. يمكنك استخدام [منشئ الاستعلامات (query builder)](/docs/{{version}}/queries) لإدراج البيانات يدويًا، أو استخدام [مصانع نماذج Eloquent](/docs/{{version}}/eloquent-factories).

وكمثال، لنعدّل الصنف `DatabaseSeeder` الافتراضي ونضف عبارة إدراج في قاعدة البيانات إلى التابع `run`:

```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Run the database seeders.
     */
    public function run(): void
    {
        DB::table('users')->insert([
            'name' => Str::random(10),
            'email' => Str::random(10).'@example.com',
            'password' => Hash::make('password'),
        ]);
    }
}
```

> [!NOTE]
> يمكنك تحديد نوع (type-hint) أي تبعيات تحتاجها في توقيع التابع `run`. وسيستخرجها Laravel تلقائيًا من [حاوية الخدمات (service container)](/docs/{{version}}/container).

<a name="using-model-factories"></a>
### استخدام مصانع النماذج

تحديد سمات كل نموذج يدويًا أثناء البذر أمر مرهق بالطبع. وبدلًا من ذلك يمكنك استخدام [مصانع النماذج](/docs/{{version}}/eloquent-factories) لتوليد كميات كبيرة من السجلات بسهولة. راجع أولًا [توثيق مصانع النماذج](/docs/{{version}}/eloquent-factories) لتتعلم كيفية تعريف مصانعك.

على سبيل المثال، لننشئ 50 مستخدمًا لكل منهم منشور واحد مرتبط به:

```php
use App\Models\User;

/**
 * Run the database seeders.
 */
public function run(): void
{
    User::factory()
        ->count(50)
        ->hasPosts(1)
        ->create();
}
```

<a name="calling-additional-seeders"></a>
### استدعاء باذرات إضافية

داخل الصنف `DatabaseSeeder` يمكنك استخدام التابع `call` لتنفيذ أصناف بذر إضافية. يتيح لك استخدام `call` تقسيم عملية بذر قاعدة البيانات إلى عدة ملفات، فلا يصبح أي صنف باذر كبيرًا أكثر من اللازم. يقبل التابع `call` مصفوفة من أصناف الباذرات التي ينبغي تنفيذها:

```php
/**
 * Run the database seeders.
 */
public function run(): void
{
    $this->call([
        UserSeeder::class,
        PostSeeder::class,
        CommentSeeder::class,
    ]);
}
```

<a name="muting-model-events"></a>
### كتم أحداث النماذج

قد ترغب أثناء تشغيل الباذرات في منع النماذج من إطلاق الأحداث. يمكنك تحقيق ذلك باستخدام السمة (trait) المسمّاة `WithoutModelEvents`. وعند استخدامها، تضمن السمة (trait) `WithoutModelEvents` ألا يُطلَق أي حدث من أحداث النماذج، حتى لو نُفّذت أصناف بذر إضافية عبر التابع `call`:

```php
<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeders.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
        ]);
    }
}
```

<a name="running-seeders"></a>
## تشغيل الباذرات

يمكنك تنفيذ الأمر `db:seed` من Artisan لبذر قاعدة بياناتك. افتراضيًا يشغّل الأمر `db:seed` الصنف `Database\Seeders\DatabaseSeeder`، الذي قد يستدعي بدوره أصناف بذر أخرى. ومع ذلك، يمكنك استخدام الخيار `--class` لتحديد صنف باذر معيّن لتشغيله بمفرده:

```shell
php artisan db:seed

php artisan db:seed --class=UserSeeder
```

يمكنك أيضًا بذر قاعدة بياناتك باستخدام الأمر `migrate:fresh` مع الخيار `--seed`، وسيحذف هذا الأمر جميع الجداول ويعيد تشغيل جميع التهجيرات (migrations). وهو مفيد لإعادة بناء قاعدة بياناتك بالكامل. ويمكن استخدام الخيار `--seeder` لتحديد باذر معيّن لتشغيله:

```shell
php artisan migrate:fresh --seed

php artisan migrate:fresh --seed --seeder=UserSeeder
```

<a name="forcing-seeding-production"></a>
#### إجبار الباذرات على العمل في بيئة الإنتاج

قد تتسبب بعض عمليات البذر في تعديل البيانات أو فقدانها. ولحمايتك من تشغيل أوامر البذر على قاعدة بيانات الإنتاج، سيُطلب منك التأكيد قبل تنفيذ الباذرات في بيئة `production`. ولإجبار الباذرات على العمل دون سؤال، استخدم الراية (flag) `--force`:

```shell
php artisan db:seed --force
```
