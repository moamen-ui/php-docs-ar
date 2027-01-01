# الـ hashing

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
- [الاستخدام الأساسي](#basic-usage)
    - [عمل hash لكلمات المرور](#hashing-passwords)
    - [التحقق من تطابق كلمة المرور مع الـ hash](#verifying-that-a-password-matches-a-hash)
    - [معرفة ما إذا كانت كلمة المرور تحتاج إلى إعادة عمل hash](#determining-if-a-password-needs-to-be-rehashed)
- [التحقق من خوارزمية الـ hash](#hash-algorithm-verification)

<a name="introduction"></a>
## مقدمة

يوفّر [الـ facade](/docs/{{version}}/facades) `Hash` في Laravel عمل hash آمنًا بخوارزميتي Bcrypt وArgon2 لتخزين كلمات مرور المستخدمين. إذا كنت تستخدم إحدى [الـ starter kits الخاصة بتطبيقات Laravel](/docs/{{version}}/starter-kits)، فسيُستخدم Bcrypt افتراضيًا في التسجيل والمصادقة (authentication).

يُعدّ Bcrypt خيارًا ممتازًا لعمل hash لكلمات المرور لأن الـ work factor فيه قابل للضبط، أي يمكن زيادة الوقت اللازم لتوليد الـ hash كلما ازدادت قوة العتاد. وعند عمل hash لكلمات المرور، يكون البطء أمرًا جيدًا؛ فكلما استغرقت الخوارزمية وقتًا أطول في عمل hash لكلمة المرور، استغرق المستخدمون ذوو النوايا الخبيثة وقتًا أطول في توليد «جداول قوس قزح» (rainbow tables) تضم قيم الـ hash لجميع السلاسل النصية (string) الممكنة، وهي جداول قد تُستخدم في هجمات القوة الغاشمة ضد التطبيقات.

<a name="configuration"></a>
## الإعدادات

يستخدم Laravel افتراضيًا الـ hashing driver `bcrypt` عند عمل hash للبيانات. ومع ذلك، تُدعم عدة hashing drivers أخرى، منها [argon](https://en.wikipedia.org/wiki/Argon2) و[argon2id](https://en.wikipedia.org/wiki/Argon2).

يمكنك تحديد الـ hashing driver لتطبيقك باستخدام متغير البيئة `HASH_DRIVER`. أما إذا أردت تخصيص جميع خيارات الـ hashing drivers في Laravel، فعليك نشر ملف الإعدادات `hashing` الكامل باستخدام أمر Artisan `config:publish`:

```shell
php artisan config:publish hashing
```

<a name="basic-usage"></a>
## الاستخدام الأساسي

<a name="hashing-passwords"></a>
### عمل hash لكلمات المرور

يمكنك عمل hash لكلمة المرور باستدعاء الدالة `make` على الـ facade `Hash`:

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
#### ضبط الـ work factor في Bcrypt

إذا كنت تستخدم خوارزمية Bcrypt، فإن الدالة `make` تتيح لك التحكم في الـ work factor للخوارزمية عبر الخيار `rounds`؛ غير أن الـ work factor الافتراضي الذي يديره Laravel مقبول لمعظم التطبيقات:

```php
$hashed = Hash::make('password', [
    'rounds' => 12,
]);
```

<a name="adjusting-the-argon2-work-factor"></a>
#### ضبط الـ work factor في Argon2

إذا كنت تستخدم خوارزمية Argon2، فإن الدالة `make` تتيح لك التحكم في الـ work factor للخوارزمية عبر الخيارات `memory` و`time` و`threads`؛ غير أن القيم الافتراضية التي يديرها Laravel مقبولة لمعظم التطبيقات:

```php
$hashed = Hash::make('password', [
    'memory' => 1024,
    'time' => 2,
    'threads' => 2,
]);
```

> [!NOTE]
> لمزيد من المعلومات حول هذه الخيارات، راجع [توثيق PHP الرسمي المتعلق بالـ hashing في Argon](https://secure.php.net/manual/en/function.password-hash.php).

<a name="verifying-that-a-password-matches-a-hash"></a>
### التحقق من تطابق كلمة المرور مع الـ hash

تتيح لك الدالة `check` التي يوفّرها الـ facade `Hash` التحقق من أن نصًا صريحًا (plain-text) معيّنًا يطابق hash معيّنًا:

```php
if (Hash::check('plain-text', $hashedPassword)) {
    // The passwords match...
}
```

<a name="determining-if-a-password-needs-to-be-rehashed"></a>
### معرفة ما إذا كانت كلمة المرور تحتاج إلى إعادة عمل hash

تتيح لك الدالة `needsRehash` التي يوفّرها الـ facade `Hash` معرفة ما إذا كان الـ work factor الذي يستخدمه المجزِّئ (hasher) قد تغيّر منذ عمل hash لكلمة المرور. وتختار بعض التطبيقات إجراء هذا الفحص أثناء عملية المصادقة (authentication) في التطبيق:

```php
if (Hash::needsRehash($hashed)) {
    $hashed = Hash::make('plain-text');
}
```

<a name="hash-algorithm-verification"></a>
## التحقق من خوارزمية الـ hash

لمنع التلاعب بخوارزمية الـ hash، تتحقق الدالة `Hash::check` في Laravel أولًا من أن الـ hash المعطى قد وُلّد باستخدام خوارزمية الـ hash التي اختارها التطبيق. وإذا اختلفت الخوارزميتان، فسيُرمى استثناء `RuntimeException`.

هذا هو السلوك المتوقع في معظم التطبيقات، إذ لا يُنتظر أن تتغير خوارزمية الـ hash، وقد يكون اختلاف الخوارزميات علامة على هجوم خبيث. ومع ذلك، إذا احتجت إلى دعم عدة خوارزميات للـ hash داخل تطبيقك، كما في حالة الانتقال من خوارزمية إلى أخرى، فيمكنك تعطيل التحقق من خوارزمية الـ hash بضبط متغير البيئة `HASH_VERIFY` على `false`:

```ini
HASH_VERIFY=false
```
