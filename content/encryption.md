# التشفير

- [مقدمة](#introduction)
- [الإعدادات](#configuration)
    - [تدوير مفاتيح التشفير بسلاسة](#gracefully-rotating-encryption-keys)
- [استخدام المشفّر](#using-the-encrypter)

<a name="introduction"></a>
## مقدمة

توفّر خدمات التشفير (encryption) في Laravel واجهة (interface) بسيطة ومريحة لتشفير النصوص وفك تشفيرها عبر OpenSSL باستخدام التشفير AES-256 وAES-128. وجميع القيم المشفّرة في Laravel موقّعة برمز مصادقة الرسالة (MAC)، بحيث لا يمكن تعديل القيمة الأصلية أو العبث بها بعد تشفيرها.

<a name="configuration"></a>
## الإعدادات

قبل استخدام المشفّر في Laravel، يجب أن تضبط خيار الإعدادات `key` في ملف الإعدادات `config/app.php`. وتُستمد قيمة هذا الخيار من متغير البيئة `APP_KEY`. ينبغي أن تستخدم الأمر `php artisan key:generate` لتوليد قيمة هذا المتغير (variable)، لأن الأمر `key:generate` يستخدم مولّد البايتات العشوائية الآمن في PHP لبناء مفتاح آمن تشفيريًا لتطبيقك. وعادةً ما تُولَّد قيمة متغير البيئة `APP_KEY` لك أثناء [تثبيت Laravel](/docs/{{version}}/installation).

<a name="gracefully-rotating-encryption-keys"></a>
### تدوير مفاتيح التشفير بسلاسة

إذا غيّرت مفتاح التشفير (encryption key) في تطبيقك، فسيُسجَّل خروج جميع المستخدمين المصادَق عليهم من تطبيقك. ويحدث ذلك لأن Laravel يشفّر كل الـ cookies، بما فيها الـ session cookies. وإضافةً إلى ذلك، لن يكون ممكنًا فك تشفير أي بيانات شُفّرت بمفتاح التشفير السابق.

وللتخفيف من هذه المشكلة، يتيح لك Laravel إدراج مفاتيح التشفير السابقة في متغير البيئة `APP_PREVIOUS_KEYS` الخاص بتطبيقك. ويمكن أن يحتوي هذا المتغير (variable) على قائمة بجميع مفاتيح التشفير السابقة تفصل بينها فواصل:

```ini
APP_KEY="base64:J63qRTDLub5NuZvP+kb8YIorGS6qFYHKVo6u7179stY="
APP_PREVIOUS_KEYS="base64:2nLsGFGzyoae2ax3EF2Lyq/hH6QghBGLIq5uL+Gp8/w="
```

عندما تضبط متغير البيئة هذا، سيستخدم Laravel دائمًا مفتاح التشفير «الحالي» عند تشفير القيم. أما عند فك التشفير، فسيجرّب Laravel المفتاح الحالي أولًا، وإذا فشل فك التشفير به، فسيجرّب جميع المفاتيح السابقة إلى أن ينجح أحدها في فك تشفير القيمة.

بفضل هذا الأسلوب السلس في فك التشفير، يمكن للمستخدمين مواصلة استخدام تطبيقك دون انقطاع حتى لو جرى تدوير مفتاح التشفير.

<a name="using-the-encrypter"></a>
## استخدام المشفّر

<a name="encrypting-a-value"></a>
#### تشفير قيمة

يمكنك تشفير قيمة باستخدام الدالة `encryptString` التي يوفرها الـ facade `Crypt`. وتُشفَّر جميع القيم باستخدام OpenSSL والخوارزمية AES-256-CBC. كما أن جميع القيم المشفّرة موقّعة برمز مصادقة الرسالة (MAC). ويمنع رمز مصادقة الرسالة المدمج فك تشفير أي قيم عبث بها مستخدمون خبيثون:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;

class DigitalOceanTokenController extends Controller
{
    /**
     * Store a DigitalOcean API token for the user.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->user()->fill([
            'token' => Crypt::encryptString($request->token),
        ])->save();

        return redirect('/secrets');
    }
}
```

<a name="decrypting-a-value"></a>
#### فك تشفير قيمة

يمكنك فك تشفير القيم باستخدام الدالة `decryptString` التي يوفرها الـ facade `Crypt`. وإذا تعذّر فك تشفير القيمة بشكل صحيح، كأن يكون رمز مصادقة الرسالة غير صالح، فسيُرمى الاستثناء `Illuminate\Contracts\Encryption\DecryptException`:

```php
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;

try {
    $decrypted = Crypt::decryptString($encryptedValue);
} catch (DecryptException $e) {
    // ...
}
```
