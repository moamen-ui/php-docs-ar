# قاعدة البيانات: الـ seeding

- [مقدمة](#introduction)
- [كتابة الـ seeders](#writing-seeders)
    - [استخدام الـ model factories](#using-model-factories)
    - [استدعاء الـ seeders الإضافية](#calling-additional-seeders)
    - [كتم أحداث الـ models](#muting-model-events)
- [تشغيل الـ seeders](#running-seeders)

<a name="introduction"></a>
## مقدمة

يتيح Laravel عمل seeding لقاعدة بياناتك ببيانات باستخدام أصناف (class) الـ seeders. تُخزَّن جميع أصناف الـ seeders في المجلد `database/seeders`. افتراضيًا يُعرَّف لك الصنف `DatabaseSeeder`. ومن هذا الصنف يمكنك استخدام الدالة `call` لتشغيل أصناف seeders أخرى، مما يتيح لك التحكم في ترتيب الـ seeding.

> [!NOTE]
> تُعطَّل [حماية الـ mass assignment](/docs/{{version}}/eloquent#mass-assignment) تلقائيًا أثناء seeding قاعدة البيانات.

<a name="writing-seeders"></a>
## كتابة الـ seeders

لإنشاء seeder، نفّذ [أمر Artisan](/docs/{{version}}/artisan) التالي: `make:seeder`. ستوضع جميع الـ seeders التي يولّدها إطار العمل (framework) في المجلد `database/seeders`:

```shell
php artisan make:seeder UserSeeder
```

يحتوي صنف (class) الـ seeder افتراضيًا على دالة واحدة فقط هي `run`. وتُستدعى هذه الدالة عند تنفيذ [أمر Artisan](/docs/{{version}}/artisan) المسمّى `db:seed`. وداخل الدالة `run` يمكنك إدراج البيانات في قاعدة بياناتك بالطريقة التي تريدها. يمكنك استخدام [الـ query builder](/docs/{{version}}/queries) لإدراج البيانات يدويًا، أو استخدام [الـ model factories في Eloquent](/docs/{{version}}/eloquent-factories).

وكمثال، لنعدّل الصنف `DatabaseSeeder` الافتراضي ونضف عبارة إدراج في قاعدة البيانات إلى الدالة `run`:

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
> يمكنك تحديد نوع (type-hint) أي dependencies تحتاجها في توقيع الدالة `run`. وسيستخرجها Laravel تلقائيًا من [الـ service container](/docs/{{version}}/container).

<a name="using-model-factories"></a>
### استخدام الـ model factories

تحديد سمات (attribute) كل model يدويًا أثناء الـ seeding أمر مرهق بالطبع. وبدلًا من ذلك يمكنك استخدام [الـ model factories](/docs/{{version}}/eloquent-factories) لتوليد كميات كبيرة من السجلات بسهولة. راجع أولًا [توثيق الـ model factories](/docs/{{version}}/eloquent-factories) لتتعلم كيفية تعريف الـ factories لديك.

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
### استدعاء الـ seeders الإضافية

داخل الصنف `DatabaseSeeder` يمكنك استخدام الدالة `call` لتنفيذ أصناف (class) إضافية من الـ seeders. يتيح لك استخدام `call` تقسيم عملية seeding قاعدة البيانات إلى عدة ملفات، فلا يصبح أي من أصناف الـ seeders كبيرًا أكثر من اللازم. تقبل الدالة `call` مصفوفة (array) من أصناف الـ seeders التي ينبغي تنفيذها:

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
### كتم أحداث الـ models

قد ترغب أثناء تشغيل الـ seeders في منع الـ models من عمل dispatch للأحداث (event). يمكنك تحقيق ذلك باستخدام الـ trait `WithoutModelEvents`. وعند استخدامه، يضمن الـ trait `WithoutModelEvents` عدم عمل dispatch لأي حدث من أحداث الـ models، حتى لو نُفّذت أصناف (class) إضافية من الـ seeders عبر الدالة `call`:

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
## تشغيل الـ seeders

يمكنك تنفيذ الأمر `db:seed` من Artisan لعمل seeding لقاعدة بياناتك. افتراضيًا يشغّل الأمر `db:seed` الصنف `Database\Seeders\DatabaseSeeder`، الذي قد يستدعي بدوره أصناف (class) seeders أخرى. ومع ذلك، يمكنك استخدام الخيار `--class` لتحديد صنف seeder معيّن لتشغيله بمفرده:

```shell
php artisan db:seed

php artisan db:seed --class=UserSeeder
```

يمكنك أيضًا عمل seeding لقاعدة بياناتك باستخدام الأمر `migrate:fresh` مع الخيار `--seed`، وسيحذف هذا الأمر جميع الجداول ويعيد تشغيل جميع الـ migrations لديك. وهو مفيد لإعادة بناء قاعدة بياناتك بالكامل. ويمكن استخدام الخيار `--seeder` لتحديد seeder معيّن لتشغيله:

```shell
php artisan migrate:fresh --seed

php artisan migrate:fresh --seed --seeder=UserSeeder
```

<a name="forcing-seeding-production"></a>
#### إجبار الـ seeders على العمل في بيئة الإنتاج

قد تتسبب بعض عمليات الـ seeding في تعديل البيانات أو فقدانها. ولحمايتك من تشغيل أوامر الـ seeding على قاعدة بيانات الإنتاج، سيُطلب منك التأكيد قبل تنفيذ الـ seeders في بيئة `production`. ولإجبار الـ seeders على العمل دون سؤال، استخدم خيار سطر الأوامر (flag) `--force`:

```shell
php artisan db:seed --force
```
