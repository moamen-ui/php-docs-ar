# التجزئة (Hashing)

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
- [الاستخدام الأساسي](#basic-usage)
    - [تجزئة كلمات المرور](#hashing-passwords)
    - [التحقق من تطابق كلمة المرور مع التجزئة](#verifying-that-a-password-matches-a-hash)
    - [معرفة ما إذا كانت كلمة المرور تحتاج إلى إعادة تجزئة](#determining-if-a-password-needs-to-be-rehashed)
- [التحقق من خوارزمية التجزئة](#hash-algorithm-verification)

<a name="introduction"></a>
## مقدمة

توفّر [الواجهة الساكنة (facade)](/docs/{{version}}/facades) `Hash` في Laravel تجزئة آمنة بخوارزميتي Bcrypt وArgon2 لتخزين كلمات مرور المستخدمين. إذا كنت تستخدم إحدى [حزم البداية (starter kits) الخاصة بتطبيقات Laravel](/docs/{{version}}/starter-kits)، فسيُستخدم Bcrypt افتراضيًا في التسجيل والمصادقة.

يُعدّ Bcrypt خيارًا ممتازًا لتجزئة كلمات المرور لأن «عامل العمل» (work factor) فيه قابل للضبط، أي يمكن زيادة الوقت اللازم لتوليد التجزئة كلما ازدادت قوة العتاد. وعند تجزئة كلمات المرور، يكون البطء أمرًا جيدًا؛ فكلما استغرقت الخوارزمية وقتًا أطول في تجزئة كلمة المرور، استغرق المستخدمون ذوو النوايا الخبيثة وقتًا أطول في توليد «جداول قوس قزح» (rainbow tables) تضم قيم التجزئة لجميع السلاسل النصية الممكنة، وهي جداول قد تُستخدم في هجمات القوة الغاشمة ضد التطبيقات.

<a name="configuration"></a>
## الإعدادات

يستخدم Laravel افتراضيًا مشغّل (driver) التجزئة `bcrypt` عند تجزئة البيانات. ومع ذلك، تُدعم عدة مشغّلات تجزئة أخرى، منها [argon](https://en.wikipedia.org/wiki/Argon2) و[argon2id](https://en.wikipedia.org/wiki/Argon2).

يمكنك تحديد مشغّل التجزئة لتطبيقك باستخدام متغير البيئة `HASH_DRIVER`. أما إذا أردت تخصيص جميع خيارات مشغّلات التجزئة في Laravel، فعليك نشر ملف الإعدادات `hashing` الكامل باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish hashing
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

<a name="hashing-passwords"></a>
### تجزئة كلمات المرور

يمكنك تجزئة كلمة المرور باستدعاء التابع `make` على الواجهة الساكنة `Hash`:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PasswordController extends Controller
{
    /**
     * Update the password for the user.
     */
    public function update(Request $request): RedirectResponse
    {
        // Validate the new password length...

        $request->user()->fill([
            'password' => Hash::make($request->newPassword)
        ])->save();

        return redirect('/profile');
    }
}
```

<a name="adjusting-the-bcrypt-work-factor"></a>
#### ضبط عامل العمل في Bcrypt

إذا كنت تستخدم خوارزمية Bcrypt، فإن التابع `make` يتيح لك التحكم في عامل العمل للخوارزمية عبر الخيار `rounds`؛ غير أن عامل العمل الافتراضي الذي يديره Laravel مقبول لمعظم التطبيقات:

```php
$hashed = Hash::make('password', [
    'rounds' => 12,
]);
```

<a name="adjusting-the-argon2-work-factor"></a>
#### ضبط عامل العمل في Argon2

إذا كنت تستخدم خوارزمية Argon2، فإن التابع `make` يتيح لك التحكم في عامل العمل للخوارزمية عبر الخيارات `memory` و`time` و`threads`؛ غير أن القيم الافتراضية التي يديرها Laravel مقبولة لمعظم التطبيقات:

```php
$hashed = Hash::make('password', [
    'memory' => 1024,
    'time' => 2,
    'threads' => 2,
]);
```

> [!NOTE]
> لمزيد من المعلومات حول هذه الخيارات، راجع [توثيق PHP الرسمي المتعلق بتجزئة Argon](https://secure.php.net/manual/en/function.password-hash.php).

<a name="verifying-that-a-password-matches-a-hash"></a>
### التحقق من تطابق كلمة المرور مع التجزئة

يتيح لك التابع `check` الذي توفّره الواجهة الساكنة `Hash` التحقق من أن نصًا صريحًا (plain-text) معيّنًا يطابق تجزئة معيّنة:

```php
if (Hash::check('plain-text', $hashedPassword)) {
    // The passwords match...
}
```

<a name="determining-if-a-password-needs-to-be-rehashed"></a>
### معرفة ما إذا كانت كلمة المرور تحتاج إلى إعادة تجزئة

يتيح لك التابع `needsRehash` الذي توفّره الواجهة الساكنة `Hash` معرفة ما إذا كان عامل العمل الذي يستخدمه المجزِّئ (hasher) قد تغيّر منذ تجزئة كلمة المرور. وتختار بعض التطبيقات إجراء هذا الفحص أثناء عملية المصادقة في التطبيق:

```php
if (Hash::needsRehash($hashed)) {
    $hashed = Hash::make('plain-text');
}
```

<a name="hash-algorithm-verification"></a>
## التحقق من خوارزمية التجزئة

لمنع التلاعب بخوارزمية التجزئة، يتحقق التابع `Hash::check` في Laravel أولًا من أن التجزئة المعطاة قد وُلّدت باستخدام خوارزمية التجزئة التي اختارها التطبيق. وإذا اختلفت الخوارزميتان، فسيُرمى استثناء `RuntimeException`.

هذا هو السلوك المتوقع في معظم التطبيقات، إذ لا يُنتظر أن تتغير خوارزمية التجزئة، وقد يكون اختلاف الخوارزميات علامة على هجوم خبيث. ومع ذلك، إذا احتجت إلى دعم عدة خوارزميات تجزئة داخل تطبيقك، كما في حالة الانتقال من خوارزمية إلى أخرى، فيمكنك تعطيل التحقق من خوارزمية التجزئة بضبط متغير البيئة `HASH_VERIFY` على `false`:

```ini
HASH_VERIFY=false
```
