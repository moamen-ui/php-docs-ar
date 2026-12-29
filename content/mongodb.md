# MongoDB

- [مقدمة](#introduction)
- [التثبيت](#installation)
    - [مشغّل MongoDB](#mongodb-driver)
    - [تشغيل خادم MongoDB](#starting-a-mongodb-server)
    - [تثبيت حزمة Laravel MongoDB](#install-the-laravel-mongodb-package)
- [الإعدادات](#configuration)
- [الميزات](#features)

<a name="introduction"></a>
## مقدمة

تُعدّ [MongoDB](https://www.mongodb.com/resources/products/fundamentals/why-use-mongodb) من أشهر قواعد بيانات NoSQL الموجّهة إلى المستندات، وتُستخدم لقدرتها على تحمّل حمل كتابة عالٍ (مفيد في التحليلات أو إنترنت الأشياء IoT) ولتوافرها العالي (يسهل إعداد مجموعات النسخ المتماثلة replica sets مع التبديل التلقائي عند الفشل failover). ويمكنها أيضًا تجزئة قاعدة البيانات (sharding) بسهولة لتحقيق التوسع الأفقي، ولديها لغة استعلام قوية للتجميع والبحث النصي والاستعلامات الجغرافية المكانية.

بدلًا من تخزين البيانات في جداول من الصفوف والأعمدة كما في قواعد بيانات SQL، يكون كل سجل في قاعدة بيانات MongoDB مستندًا موصوفًا بصيغة BSON، وهي تمثيل ثنائي للبيانات. ويمكن للتطبيقات بعد ذلك استرجاع هذه المعلومات بصيغة JSON. وتدعم MongoDB مجموعة واسعة من أنواع البيانات، منها المستندات والمصفوفات والمستندات المضمّنة والبيانات الثنائية.

قبل استخدام MongoDB مع Laravel، نوصي بتثبيت الحزمة `mongodb/laravel-mongodb` عبر Composer واستخدامها. تتولّى MongoDB صيانة الحزمة `laravel-mongodb` رسميًا، ومع أن PHP تدعم MongoDB أصلًا عبر مشغّل MongoDB (driver)، فإن حزمة [Laravel MongoDB](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/) توفّر تكاملًا أغنى مع Eloquent وبقية ميزات Laravel:

```shell
composer require mongodb/laravel-mongodb
```

<a name="installation"></a>
## التثبيت

<a name="mongodb-driver"></a>
### مشغّل MongoDB

للاتصال بقاعدة بيانات MongoDB، يلزم وجود امتداد PHP باسم `mongodb`. إذا كنت تطوّر محليًا باستخدام [Laravel Herd](https://herd.laravel.com) أو ثبّتّ PHP عبر `php.new`، فالامتداد مثبّت لديك في نظامك أصلًا. أما إذا احتجت إلى تثبيت الامتداد يدويًا، فيمكنك ذلك عبر PECL:

```shell
pecl install mongodb
```

وبدلًا من ذلك، يمكنك تثبيت الامتداد باستخدام [PIE](https://github.com/php/pie)، وهو مثبّت امتدادات PHP الرسمي:

```shell
pie install mongodb/mongodb-extension
```

لمزيد من المعلومات حول تثبيت امتداد MongoDB لـPHP، راجع [تعليمات تثبيت امتداد MongoDB لـPHP](https://www.php.net/manual/en/mongodb.installation.php).

<a name="starting-a-mongodb-server"></a>
### تشغيل خادم MongoDB

يمكن استخدام MongoDB Community Server لتشغيل MongoDB محليًا، وهو متاح للتثبيت على Windows وmacOS وLinux، أو على شكل حاوية Docker. لمعرفة كيفية تثبيت MongoDB، راجع [دليل تثبيت MongoDB Community الرسمي](https://docs.mongodb.com/manual/administration/install-community/).

يمكنك ضبط سلسلة الاتصال بخادم MongoDB في ملف `.env`:

```ini
MONGODB_URI="mongodb://localhost:27017"
MONGODB_DATABASE="laravel_app"
```

لاستضافة MongoDB في السحابة، فكّر في استخدام [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
وللوصول إلى عنقود MongoDB Atlas محليًا من تطبيقك، ستحتاج إلى [إضافة عنوان IP الخاص بك في إعدادات الشبكة للعنقود](https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/) ضمن قائمة عناوين IP المسموح بها (IP Access List) للمشروع.

ويمكن أيضًا ضبط سلسلة الاتصال بـMongoDB Atlas في ملف `.env`:

```ini
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority"
MONGODB_DATABASE="laravel_app"
```

<a name="install-the-laravel-mongodb-package"></a>
### تثبيت حزمة Laravel MongoDB

أخيرًا، استخدم Composer لتثبيت حزمة Laravel MongoDB:

```shell
composer require mongodb/laravel-mongodb
```

> [!NOTE]
> سيفشل تثبيت الحزمة إذا لم يكن امتداد PHP `mongodb` مثبّتًا. وقد تختلف إعدادات PHP بين سطر الأوامر وخادم الويب، لذا تأكّد من تفعيل الامتداد في الإعدادين معًا.

<a name="configuration"></a>
## الإعدادات

يمكنك ضبط اتصال MongoDB عبر ملف الإعدادات `config/database.php` في تطبيقك. أضِف داخل هذا الملف اتصالًا باسم `mongodb` يستخدم المشغّل `mongodb`:

```php
'connections' => [
    'mongodb' => [
        'driver' => 'mongodb',
        'dsn' => env('MONGODB_URI', 'mongodb://localhost:27017'),
        'database' => env('MONGODB_DATABASE', 'laravel_app'),
    ],
],
```

<a name="features"></a>
## الميزات

بعد اكتمال الإعدادات، يمكنك استخدام حزمة `mongodb` واتصال قاعدة البيانات في تطبيقك للاستفادة من مجموعة من الميزات القوية:

- [باستخدام Eloquent](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/eloquent-models/)، يمكن تخزين النماذج في مجموعات MongoDB (collections). وإضافةً إلى ميزات Eloquent القياسية، توفّر حزمة Laravel MongoDB ميزات إضافية مثل العلاقات المضمّنة. كما توفّر الحزمة وصولًا مباشرًا إلى مشغّل MongoDB، يمكن استخدامه لتنفيذ عمليات مثل الاستعلامات الخام وخطوط التجميع (aggregation pipelines).
- [كتابة استعلامات معقّدة](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/query-builder/) باستخدام منشئ الاستعلامات.
- [البحث بالتشابه / البحث المتجهي](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/fundamentals/vector-search/) باستخدام متجهات التضمين (embeddings) والتابع `vectorSearch` في Eloquent.
- [مشغّل ذاكرة التخزين المؤقت](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/cache/) `mongodb` محسَّن للاستفادة من ميزات MongoDB مثل فهارس TTL لإزالة عناصر التخزين المؤقت المنتهية الصلاحية تلقائيًا.
- [إرسال المهام إلى قائمة الانتظار ومعالجتها](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/queues/) باستخدام مشغّل قائمة الانتظار `mongodb`.
- [تخزين الملفات في GridFS](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/filesystems/) عبر [محوّل GridFS لـFlysystem](https://flysystem.thephpleague.com/docs/adapter/gridfs/).
- [البحث النصي الكامل](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/scout/) باستخدام محرك Scout المسمى `mongodb`.
- يمكن استخدام معظم الحزم الخارجية التي تعتمد على اتصال قاعدة بيانات أو على Eloquent مع MongoDB.

لمواصلة تعلّم استخدام MongoDB وLaravel، راجع [دليل البدء السريع](https://www.mongodb.com/docs/drivers/php/laravel-mongodb/current/quick-start/) من MongoDB.
