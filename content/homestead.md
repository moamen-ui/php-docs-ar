# Laravel Homestead

- [مقدمة](#introduction)
- [التثبيت والإعداد](#installation-and-setup)
    - [الخطوات الأولى](#first-steps)
    - [إعداد Homestead](#configuring-homestead)
    - [إعداد مواقع Nginx](#configuring-nginx-sites)
    - [إعداد الخدمات](#configuring-services)
    - [تشغيل صندوق Vagrant](#launching-the-vagrant-box)
    - [التثبيت لكل مشروع](#per-project-installation)
    - [تثبيت الميزات الاختيارية](#installing-optional-features)
    - [الأسماء المستعارة](#aliases)
- [تحديث Homestead](#updating-homestead)
- [الاستخدام اليومي](#daily-usage)
    - [الاتصال عبر SSH](#connecting-via-ssh)
    - [إضافة مواقع أخرى](#adding-additional-sites)
    - [متغيرات البيئة](#environment-variables)
    - [المنافذ](#ports)
    - [إصدارات PHP](#php-versions)
    - [الاتصال بقواعد البيانات](#connecting-to-databases)
    - [النسخ الاحتياطي لقواعد البيانات](#database-backups)
    - [إعداد جداول Cron](#configuring-cron-schedules)
    - [إعداد Mailpit](#configuring-mailpit)
    - [إعداد Minio](#configuring-minio)
    - [Laravel Dusk](#laravel-dusk)
    - [مشاركة بيئتك](#sharing-your-environment)
- [تصحيح الأخطاء وقياس الأداء](#debugging-and-profiling)
    - [تصحيح أخطاء طلبات الويب باستخدام Xdebug](#debugging-web-requests)
    - [تصحيح أخطاء تطبيقات CLI](#debugging-cli-applications)
    - [قياس أداء التطبيقات باستخدام Blackfire](#profiling-applications-with-blackfire)
- [واجهات الشبكة](#network-interfaces)
- [توسيع Homestead](#extending-homestead)
- [إعدادات خاصة بالـ provider](#provider-specific-settings)
    - [VirtualBox](#provider-specific-virtualbox)

<a name="introduction"></a>
## مقدمة

> [!WARNING]
> Laravel Homestead هو package قديم لم يعد يُصان بشكل نشط. يمكن استخدام [Laravel Sail](/docs/{{version}}/sail) بديلًا حديثًا.

يسعى Laravel إلى جعل تجربة التطوير بلغة PHP ممتعة بالكامل، بما في ذلك بيئة التطوير المحلية لديك. [Laravel Homestead](https://github.com/laravel/homestead) صندوق Vagrant رسمي مُعدّ مسبقًا يوفّر لك بيئة تطوير رائعة دون الحاجة إلى تثبيت PHP أو خادم (server) ويب أو أي برنامج خادم آخر على جهازك المحلي.

يوفّر [Vagrant](https://www.vagrantup.com) طريقة بسيطة وأنيقة لإدارة الأجهزة الافتراضية وتجهيزها (provisioning). وصناديق Vagrant قابلة للتخلص منها بالكامل. فإذا حدث خطأ ما، يمكنك تدمير الصندوق وإعادة إنشائه في دقائق!

يعمل Homestead على أي نظام Windows أو macOS أو Linux، ويتضمن Nginx وPHP وMySQL وPostgreSQL وRedis وMemcached وNode وكل البرامج الأخرى التي تحتاجها لتطوير تطبيقات Laravel رائعة.

> [!WARNING]
> إذا كنت تستخدم Windows، فقد تحتاج إلى تفعيل المحاكاة الافتراضية للعتاد (VT-x). ويمكن تفعيلها عادةً من خلال BIOS. وإذا كنت تستخدم Hyper-V على نظام UEFI، فقد تحتاج أيضًا إلى تعطيل Hyper-V للوصول إلى VT-x.

<a name="included-software"></a>
### البرامج المضمَّنة

<style>
    #software-list > ul {
        column-count: 2; -moz-column-count: 2; -webkit-column-count: 2;
        column-gap: 5em; -moz-column-gap: 5em; -webkit-column-gap: 5em;
        line-height: 1.9;
    }
</style>

<div id="software-list" markdown="1">

- Ubuntu 22.04
- Git
- PHP 8.3
- PHP 8.2
- PHP 8.1
- PHP 8.0
- PHP 7.4
- PHP 7.3
- PHP 7.2
- PHP 7.1
- PHP 7.0
- PHP 5.6
- Nginx
- MySQL 8.0
- lmm
- Sqlite3
- PostgreSQL 15
- Composer
- Docker
- Node (مع Yarn وBower وGrunt وGulp)
- Redis
- Memcached
- Beanstalkd
- Mailpit
- avahi
- ngrok
- Xdebug
- XHProf / Tideways / XHGui
- wp-cli

</div>

<a name="optional-software"></a>
### البرامج الاختيارية

<style>
    #software-list > ul {
        column-count: 2; -moz-column-count: 2; -webkit-column-count: 2;
        column-gap: 5em; -moz-column-gap: 5em; -webkit-column-gap: 5em;
        line-height: 1.9;
    }
</style>

<div id="software-list" markdown="1">

- Apache
- Blackfire
- Cassandra
- Chronograf
- CouchDB
- Crystal & Lucky Framework
- Elasticsearch
- EventStoreDB
- Flyway
- Gearman
- Go
- Grafana
- InfluxDB
- Logstash
- MariaDB
- Meilisearch
- MinIO
- MongoDB
- Neo4j
- Oh My Zsh
- Open Resty
- PM2
- Python
- R
- RabbitMQ
- Rust
- RVM (Ruby Version Manager)
- Solr
- TimescaleDB
- Trader <small>(امتداد PHP)</small>
- Webdriver & Laravel Dusk Utilities

</div>

<a name="installation-and-setup"></a>
## التثبيت والإعداد

<a name="first-steps"></a>
### الخطوات الأولى

قبل تشغيل بيئة Homestead، يجب أن تثبّت [Vagrant](https://developer.hashicorp.com/vagrant/downloads) بالإضافة إلى أحد الـ providers المدعومة التالية:

- [VirtualBox 6.1.x](https://www.virtualbox.org/wiki/Download_Old_Builds_6_1)
- [Parallels](https://www.parallels.com/products/desktop/)

توفّر جميع هذه البرامج مثبّتات رسومية سهلة الاستخدام لجميع أنظمة التشغيل الشائعة.

لاستخدام الـ provider Parallels، ستحتاج إلى تثبيت [الـ plugin الخاص بـ Parallels في Vagrant](https://github.com/Parallels/vagrant-parallels). وهي مجانية.

<a name="installing-homestead"></a>
#### تثبيت Homestead

يمكنك تثبيت Homestead باستنساخ مستودع Homestead على جهازك المضيف. يُفضَّل استنساخ المستودع داخل مجلد `Homestead` في مجلدك «الرئيسي» (home)، لأن الجهاز الافتراضي لـ Homestead سيعمل مضيفًا لجميع تطبيقات Laravel لديك. وسنشير إلى هذا المجلد في هذا التوثيق باسم «مجلد Homestead»:

```shell
git clone https://github.com/laravel/homestead.git ~/Homestead
```

بعد استنساخ مستودع Laravel Homestead، ينبغي أن تنتقل إلى الفرع `release`. يحتوي هذا الفرع دائمًا على أحدث إصدار مستقر من Homestead:

```shell
cd ~/Homestead

git checkout release
```

بعد ذلك، نفّذ الأمر `bash init.sh` من مجلد Homestead لإنشاء ملف الإعدادات `Homestead.yaml`. في ملف `Homestead.yaml` ستضبط جميع إعدادات تثبيت Homestead لديك. وسيوضع هذا الملف في مجلد Homestead:

```shell
# macOS / Linux...
bash init.sh

# Windows...
init.bat
```

<a name="configuring-homestead"></a>
### إعداد Homestead

<a name="setting-your-provider"></a>
#### تحديد الـ provider

يحدد المفتاح `provider` في ملف `Homestead.yaml` الـ Vagrant provider الذي ينبغي استخدامه: `virtualbox` أو `parallels`:

    provider: virtualbox

> [!WARNING]
> إذا كنت تستخدم Apple Silicon فإن الـ provider Parallels مطلوب.

<a name="configuring-shared-folders"></a>
#### إعداد المجلدات المشتركة

تسرد الخاصية `folders` في ملف `Homestead.yaml` جميع المجلدات التي تريد مشاركتها مع بيئة Homestead. وكلما تغيّرت الملفات داخل هذه المجلدات، ستبقى متزامنة بين جهازك المحلي وبيئة Homestead الافتراضية. ويمكنك إعداد ما تحتاجه من مجلدات مشتركة:

```yaml
folders:
    - map: ~/code/project1
      to: /home/vagrant/project1
```

> [!WARNING]
> ينبغي ألا يستخدم مستخدمو Windows صياغة (syntax) المسار `~/`، وعليهم بدلًا من ذلك استخدام المسار الكامل لمشروعهم، مثل `C:\Users\user\Code\project1`.

ينبغي دائمًا ربط كل تطبيق بمجلده الخاص بدلًا من ربط مجلد كبير واحد يحتوي على جميع تطبيقاتك. فعند ربط مجلد، يجب على الجهاز الافتراضي تتبّع جميع عمليات إدخال/إخراج القرص (disk IO) لـ*كل* ملف في المجلد. وقد يتراجع الأداء لديك إذا كان في المجلد عدد كبير من الملفات:

```yaml
folders:
    - map: ~/code/project1
      to: /home/vagrant/project1
    - map: ~/code/project2
      to: /home/vagrant/project2
```

> [!WARNING]
> يجب ألا تربط `.` (المجلد الحالي) أبدًا عند استخدام Homestead. فهذا يمنع Vagrant من ربط المجلد الحالي بالمسار `/vagrant`، ويُعطّل الميزات الاختيارية، ويسبب نتائج غير متوقعة أثناء التجهيز.

لتفعيل [NFS](https://developer.hashicorp.com/vagrant/docs/synced-folders/nfs)، يمكنك إضافة الخيار `type` إلى ربط المجلد:

```yaml
folders:
    - map: ~/code/project1
      to: /home/vagrant/project1
      type: "nfs"
```

> [!WARNING]
> عند استخدام NFS على Windows، يُفضَّل أن تثبّت الـ plugin [vagrant-winnfsd](https://github.com/winnfsd/vagrant-winnfsd). يحافظ هذا الـ plugin على صلاحيات (permission) المستخدم / المجموعة الصحيحة للملفات والمجلدات داخل الجهاز الافتراضي لـ Homestead.

ويمكنك أيضًا تمرير أي خيارات تدعمها [المجلدات المتزامنة (Synced Folders)](https://developer.hashicorp.com/vagrant/docs/synced-folders/basic_usage) في Vagrant بسردها تحت المفتاح `options`:

```yaml
folders:
    - map: ~/code/project1
      to: /home/vagrant/project1
      type: "rsync"
      options:
          rsync__args: ["--verbose", "--archive", "--delete", "-zz"]
          rsync__exclude: ["node_modules"]
```

<a name="configuring-nginx-sites"></a>
### إعداد مواقع Nginx

لست على دراية بـ Nginx؟ لا مشكلة. تتيح لك الخاصية `sites` في ملف `Homestead.yaml` ربط «نطاق» (domain) بمجلد في بيئة Homestead بسهولة. وقد أُدرج مثال لإعداد موقع في ملف `Homestead.yaml`. ومرة أخرى، يمكنك إضافة ما تحتاجه من المواقع إلى بيئة Homestead. ويمكن أن يكون Homestead بيئة افتراضية مريحة لكل تطبيق Laravel تعمل عليه:

```yaml
sites:
    - map: homestead.test
      to: /home/vagrant/project1/public
```

إذا غيّرت الخاصية `sites` بعد تجهيز الجهاز الافتراضي لـ Homestead، فعليك تنفيذ الأمر `vagrant reload --provision` في الطرفية (terminal) لتحديث إعدادات Nginx على الجهاز الافتراضي.

> [!WARNING]
> سكربتات Homestead مبنية لتكون متماثلة التنفيذ (idempotent) قدر الإمكان. ومع ذلك، إذا واجهت مشكلات أثناء التجهيز فعليك تدمير الجهاز وإعادة بنائه بتنفيذ الأمر `vagrant destroy && vagrant up`.

<a name="hostname-resolution"></a>
#### حل أسماء المضيفين

ينشر Homestead أسماء المضيفين باستخدام `mDNS` لحلّها تلقائيًا. فإذا ضبطت `hostname: homestead` في ملف `Homestead.yaml`، فسيكون المضيف متاحًا على `homestead.local`. تتضمن أنظمة macOS وiOS وتوزيعات Linux المكتبية دعم `mDNS` افتراضيًا. وإذا كنت تستخدم Windows، فيجب أن تثبّت [Bonjour Print Services for Windows](https://support.apple.com/kb/DL999?viewlocale=en_US&locale=en_US).

يكون استخدام أسماء المضيفين التلقائية أنسب مع [التثبيت لكل مشروع](#per-project-installation) لـ Homestead. وإذا كنت تستضيف عدة مواقع على نسخة (instance) Homestead واحدة، فيمكنك إضافة «نطاقات» مواقعك إلى ملف `hosts` على جهازك. سيعيد ملف `hosts` توجيه الطلبات (request) الموجَّهة إلى مواقع Homestead إلى الجهاز الافتراضي لـ Homestead. وفي macOS وLinux يوجد هذا الملف في `/etc/hosts`. وفي Windows يوجد في `C:\Windows\System32\drivers\etc\hosts`. وستبدو الأسطر التي تضيفها إلى هذا الملف كما يلي:

```text
192.168.56.56  homestead.test
```

تأكد من أن عنوان IP المذكور هو العنوان المضبوط في ملف `Homestead.yaml`. وبعد إضافة النطاق إلى ملف `hosts` وتشغيل صندوق Vagrant، ستتمكن من الوصول إلى الموقع عبر متصفحك:

```shell
http://homestead.test
```

<a name="configuring-services"></a>
### إعداد الخدمات

يشغّل Homestead عدة خدمات افتراضيًا؛ ومع ذلك يمكنك تخصيص الخدمات المفعّلة أو المعطّلة أثناء التجهيز. فعلى سبيل المثال، يمكنك تفعيل PostgreSQL وتعطيل MySQL بتعديل الخيار `services` في ملف `Homestead.yaml`:

```yaml
services:
    - enabled:
        - "postgresql"
    - disabled:
        - "mysql"
```

ستُشغَّل الخدمات المحددة أو تُوقَف بحسب ترتيبها في التوجيهين `enabled` و`disabled`.

<a name="launching-the-vagrant-box"></a>
### تشغيل صندوق Vagrant

بعد تعديل `Homestead.yaml` بما يناسبك، نفّذ الأمر `vagrant up` من مجلد Homestead. سيشغّل Vagrant الجهاز الافتراضي ويُعدّ المجلدات المشتركة ومواقع Nginx تلقائيًا.

ولتدمير الجهاز، يمكنك استخدام الأمر `vagrant destroy`.

<a name="per-project-installation"></a>
### التثبيت لكل مشروع

بدلًا من تثبيت Homestead على مستوى النظام ومشاركة الجهاز الافتراضي نفسه بين جميع مشاريعك، يمكنك إعداد نسخة (instance) Homestead لكل مشروع تديره. قد يكون تثبيت Homestead لكل مشروع مفيدًا إذا أردت إرفاق ملف `Vagrantfile` بمشروعك، مما يتيح للآخرين العاملين على المشروع تنفيذ `vagrant up` فور استنساخ مستودعه.

يمكنك تثبيت Homestead في مشروعك باستخدام مدير الـ packages Composer:

```shell
composer require laravel/homestead --dev
```

بعد تثبيت Homestead، استدعِ الأمر `make` في Homestead لتوليد ملفي `Vagrantfile` و`Homestead.yaml` لمشروعك. سيوضع هذان الملفان في جذر مشروعك. وسيُعدّ الأمر `make` التوجيهين `sites` و`folders` في ملف `Homestead.yaml` تلقائيًا:

```shell
# macOS / Linux...
php vendor/bin/homestead make

# Windows...
vendor\\bin\\homestead make
```

بعد ذلك، نفّذ الأمر `vagrant up` في الطرفية (terminal) وافتح مشروعك على `http://homestead.test` في متصفحك. تذكّر أنك ستظل بحاجة إلى إضافة مدخل في ملف `/etc/hosts` للنطاق `homestead.test` أو لأي نطاق تختاره إذا كنت لا تستخدم [حل أسماء المضيفين](#hostname-resolution) التلقائي.

<a name="installing-optional-features"></a>
### تثبيت الميزات الاختيارية

تُثبَّت البرامج الاختيارية باستخدام الخيار `features` في ملف `Homestead.yaml`. يمكن تفعيل معظم الميزات أو تعطيلها بقيمة منطقية (boolean)، بينما تتيح بعض الميزات عدة خيارات إعداد:

```yaml
features:
    - blackfire:
        server_id: "server_id"
        server_token: "server_value"
        client_id: "client_id"
        client_token: "client_value"
    - cassandra: true
    - chronograf: true
    - couchdb: true
    - crystal: true
    - dragonflydb: true
    - elasticsearch:
        version: 7.9.0
    - eventstore: true
        version: 21.2.0
    - flyway: true
    - gearman: true
    - golang: true
    - grafana: true
    - influxdb: true
    - logstash: true
    - mariadb: true
    - meilisearch: true
    - minio: true
    - mongodb: true
    - neo4j: true
    - ohmyzsh: true
    - openresty: true
    - pm2: true
    - python: true
    - r-base: true
    - rabbitmq: true
    - rustc: true
    - rvm: true
    - solr: true
    - timescaledb: true
    - trader: true
    - webdriver: true
```

<a name="elasticsearch"></a>
#### Elasticsearch

يمكنك تحديد إصدار مدعوم من Elasticsearch، ويجب أن يكون رقم إصدار دقيقًا (major.minor.patch). سيُنشئ التثبيت الافتراضي عنقودًا (cluster) باسم «homestead». ينبغي ألا تمنح Elasticsearch أكثر من نصف ذاكرة نظام التشغيل، لذا تأكد من أن الجهاز الافتراضي لـ Homestead لديك يملك ضعف ما خُصّص لـ Elasticsearch على الأقل.

> [!NOTE]
> اطّلع على [توثيق Elasticsearch](https://www.elastic.co/guide/en/elasticsearch/reference/current) لتتعلم كيفية تخصيص إعداداتك.

<a name="mariadb"></a>
#### MariaDB

يؤدي تفعيل MariaDB إلى إزالة MySQL وتثبيت MariaDB. ينبغي أن يستخدم تطبيقك الـ driver `mariadb` لقاعدة البيانات بدلًا من `mysql`: كلاهما سيتصل، لكن الـ driver `mariadb` وحده يولّد عبارات SQL الخاصة بـ MariaDB، مثل الـ queries الخاصة بالمسافة المتجهية (vector distance).

<a name="mongodb"></a>
#### MongoDB

سيضبط التثبيت الافتراضي لـ MongoDB اسم مستخدم قاعدة البيانات على `homestead` وكلمة المرور المقابلة على `secret`.

<a name="neo4j"></a>
#### Neo4j

سيضبط التثبيت الافتراضي لـ Neo4j اسم مستخدم قاعدة البيانات على `homestead` وكلمة المرور المقابلة على `secret`. للوصول إلى متصفح Neo4j، افتح `http://homestead.test:7474` في متصفحك. والمنافذ `7687` (Bolt) و`7474` (HTTP) و`7473` (HTTPS) جاهزة لخدمة الطلبات (request) من عميل (client) Neo4j.

<a name="aliases"></a>
### الأسماء المستعارة

يمكنك إضافة أسماء مستعارة (alias) لـ Bash إلى الجهاز الافتراضي لـ Homestead بتعديل ملف `aliases` في مجلد Homestead:

```shell
alias c='clear'
alias ..='cd ..'
```

بعد تحديث ملف `aliases`، ينبغي أن تعيد تجهيز الجهاز الافتراضي لـ Homestead بالأمر `vagrant reload --provision`. وهذا يضمن توفر أسمائك المستعارة الجديدة على الجهاز.

<a name="updating-homestead"></a>
## تحديث Homestead

قبل البدء بتحديث Homestead، تأكد من أنك أزلت جهازك الافتراضي الحالي بتنفيذ الأمر التالي في مجلد Homestead:

```shell
vagrant destroy
```

بعد ذلك، عليك تحديث شيفرة Homestead المصدرية. إذا كنت قد استنسخت المستودع، فيمكنك تنفيذ الأوامر التالية في المكان الذي استنسخت فيه المستودع أصلًا:

```shell
git fetch

git pull origin release
```

تسحب هذه الأوامر أحدث شيفرة Homestead من مستودع GitHub، وتجلب أحدث الوسوم (tag)، ثم تنتقل إلى أحدث إصدار موسوم. يمكنك العثور على رقم أحدث إصدار مستقر في [صفحة إصدارات Homestead على GitHub](https://github.com/laravel/homestead/releases).

وإذا ثبّت Homestead عبر ملف `composer.json` الخاص بمشروعك، فتأكد من أن ملف `composer.json` يحتوي على `"laravel/homestead": "^12"` ثم حدّث الـ dependencies:

```shell
composer update
```

بعد ذلك، ينبغي أن تحدّث صندوق Vagrant باستخدام الأمر `vagrant box update`:

```shell
vagrant box update
```

بعد تحديث صندوق Vagrant، ينبغي أن تنفّذ الأمر `bash init.sh` من مجلد Homestead لتحديث ملفات الإعدادات الإضافية في Homestead. وستُسأل عما إذا كنت تريد الكتابة فوق ملفات `Homestead.yaml` و`after.sh` و`aliases` الموجودة:

```shell
# macOS / Linux...
bash init.sh

# Windows...
init.bat
```

وأخيرًا، ستحتاج إلى إعادة توليد الجهاز الافتراضي لـ Homestead للاستفادة من أحدث تثبيت لـ Vagrant:

```shell
vagrant up
```

<a name="daily-usage"></a>
## الاستخدام اليومي

<a name="connecting-via-ssh"></a>
### الاتصال عبر SSH

يمكنك الاتصال بجهازك الافتراضي عبر SSH بتنفيذ أمر الطرفية `vagrant ssh` من مجلد Homestead.

<a name="adding-additional-sites"></a>
### إضافة مواقع أخرى

بعد تجهيز بيئة Homestead وتشغيلها، قد ترغب في إضافة مواقع Nginx أخرى لمشاريع Laravel الأخرى لديك. يمكنك تشغيل أي عدد تريده من مشاريع Laravel في بيئة Homestead واحدة. ولإضافة موقع آخر، أضفه إلى ملف `Homestead.yaml`.

```yaml
sites:
    - map: homestead.test
      to: /home/vagrant/project1/public
    - map: another.test
      to: /home/vagrant/project2/public
```

> [!WARNING]
> تأكد من أنك أعددت [ربط مجلد](#configuring-shared-folders) لمجلد المشروع قبل إضافة الموقع.

وإذا كان Vagrant لا يدير ملف «hosts» تلقائيًا، فقد تحتاج إلى إضافة الموقع الجديد إلى ذلك الملف أيضًا. في macOS وLinux يوجد هذا الملف في `/etc/hosts`. وفي Windows يوجد في `C:\Windows\System32\drivers\etc\hosts`:

```text
192.168.56.56  homestead.test
192.168.56.56  another.test
```

بعد إضافة الموقع، نفّذ أمر الطرفية `vagrant reload --provision` من مجلد Homestead.

<a name="site-types"></a>
#### أنواع المواقع

يدعم Homestead عدة «أنواع» (type) من المواقع تتيح لك تشغيل مشاريع غير مبنية على Laravel بسهولة. فعلى سبيل المثال، يمكننا إضافة تطبيق Statamic إلى Homestead بسهولة باستخدام نوع الموقع `statamic`:

```yaml
sites:
    - map: statamic.test
      to: /home/vagrant/my-symfony-project/web
      type: "statamic"
```

أنواع المواقع المتاحة هي: `apache` و`apache-proxy` و`apigility` و`expressive` و`laravel` (الافتراضي) و`proxy` (لـ nginx) و`silverstripe` و`statamic` و`symfony2` و`symfony4` و`zf`.

<a name="site-parameters"></a>
#### معاملات الموقع

يمكنك إضافة قيم `fastcgi_param` إضافية في Nginx إلى موقعك عبر التوجيه `params` الخاص بالموقع:

```yaml
sites:
    - map: homestead.test
      to: /home/vagrant/project1/public
      params:
          - key: FOO
            value: BAR
```

<a name="environment-variables"></a>
### متغيرات البيئة

يمكنك تعريف متغيرات بيئة (environment variable) عامة بإضافتها إلى ملف `Homestead.yaml`:

```yaml
variables:
    - key: APP_ENV
      value: local
    - key: FOO
      value: bar
```

بعد تحديث ملف `Homestead.yaml`، احرص على إعادة تجهيز الجهاز بتنفيذ الأمر `vagrant reload --provision`. سيحدّث ذلك إعدادات PHP-FPM لجميع إصدارات PHP المثبّتة، ويحدّث أيضًا البيئة للمستخدم `vagrant`.

<a name="ports"></a>
### المنافذ

افتراضيًا، يُعاد توجيه المنافذ التالية إلى بيئة Homestead:

<div class="content-list" markdown="1">

- **HTTP:** 8000 &rarr; يُعاد توجيهه إلى 80
- **HTTPS:** 44300 &rarr; يُعاد توجيهه إلى 443

</div>

<a name="forwarding-additional-ports"></a>
#### إعادة توجيه منافذ إضافية

إذا أردت، يمكنك إعادة توجيه منافذ إضافية إلى صندوق Vagrant بتعريف مدخل الإعداد `ports` في ملف `Homestead.yaml`. بعد تحديث ملف `Homestead.yaml`، احرص على إعادة تجهيز الجهاز بتنفيذ الأمر `vagrant reload --provision`:

```yaml
ports:
    - send: 50000
      to: 5000
    - send: 7777
      to: 777
      protocol: udp
```

فيما يلي قائمة بمنافذ خدمات Homestead الإضافية التي قد ترغب في ربطها من جهازك المضيف بصندوق Vagrant:

<div class="content-list" markdown="1">

- **SSH:** 2222 &rarr; إلى 22
- **ngrok UI:** 4040 &rarr; إلى 4040
- **MySQL:** 33060 &rarr; إلى 3306
- **PostgreSQL:** 54320 &rarr; إلى 5432
- **MongoDB:** 27017 &rarr; إلى 27017
- **Mailpit:** 8025 &rarr; إلى 8025
- **Minio:** 9600 &rarr; إلى 9600

</div>

<a name="php-versions"></a>
### إصدارات PHP

يدعم Homestead تشغيل عدة إصدارات من PHP على الجهاز الافتراضي نفسه. ويمكنك تحديد إصدار PHP المستخدم لموقع معيّن في ملف `Homestead.yaml`. إصدارات PHP المتاحة هي: «5.6» و«7.0» و«7.1» و«7.2» و«7.3» و«7.4» و«8.0» و«8.1» و«8.2» و«8.3» (الافتراضي):

```yaml
sites:
    - map: homestead.test
      to: /home/vagrant/project1/public
      php: "7.1"
```

[داخل الجهاز الافتراضي لـ Homestead](#connecting-via-ssh)، يمكنك استخدام أي من إصدارات PHP المدعومة عبر الـ CLI:

```shell
php5.6 artisan list
php7.0 artisan list
php7.1 artisan list
php7.2 artisan list
php7.3 artisan list
php7.4 artisan list
php8.0 artisan list
php8.1 artisan list
php8.2 artisan list
php8.3 artisan list
```

ويمكنك تغيير إصدار PHP الافتراضي الذي يستخدمه الـ CLI بتنفيذ الأوامر التالية من داخل الجهاز الافتراضي لـ Homestead:

```shell
php56
php70
php71
php72
php73
php74
php80
php81
php82
php83
```

<a name="connecting-to-databases"></a>
### الاتصال بقواعد البيانات

تُعدّ قاعدة بيانات `homestead` جاهزة لكل من MySQL وPostgreSQL دون إعداد مسبق. وللاتصال بقاعدة بيانات MySQL أو PostgreSQL من عميل (client) قواعد البيانات على جهازك المضيف، اتصل بالعنوان `127.0.0.1` على المنفذ `33060` (MySQL) أو `54320` (PostgreSQL). واسم المستخدم وكلمة المرور لكلتا القاعدتين هما `homestead` / `secret`.

> [!WARNING]
> ينبغي ألا تستخدم هذه المنافذ غير القياسية إلا عند الاتصال بقواعد البيانات من جهازك المضيف. أما في ملف إعدادات `database` في تطبيق Laravel فستستخدم المنفذين الافتراضيين 3306 و5432 لأن Laravel يعمل _داخل_ الجهاز الافتراضي.

<a name="database-backups"></a>
### النسخ الاحتياطي لقواعد البيانات

يمكن لـ Homestead نسخ قواعد بياناتك احتياطيًا تلقائيًا عند تدمير الجهاز الافتراضي لـ Homestead. ولاستخدام هذه الميزة، يجب أن تستخدم Vagrant بالإصدار 2.1.0 أو أحدث. أما إذا كنت تستخدم إصدارًا أقدم من Vagrant، فيجب أن تثبّت الـ plugin `vagrant-triggers`. ولتفعيل النسخ الاحتياطي التلقائي لقواعد البيانات، أضف السطر التالي إلى ملف `Homestead.yaml`:

```yaml
backup: true
```

بعد الإعداد، سيصدّر Homestead قواعد بياناتك إلى المجلدين `.backup/mysql_backup` و`.backup/postgres_backup` عند تنفيذ الأمر `vagrant destroy`. ويمكنك العثور على هذين المجلدين في المجلد الذي ثبّتّ فيه Homestead، أو في جذر مشروعك إذا كنت تستخدم طريقة [التثبيت لكل مشروع](#per-project-installation).

<a name="configuring-cron-schedules"></a>
### إعداد جداول Cron

يوفّر Laravel طريقة مريحة [لجدولة الـ cron jobs](/docs/{{version}}/scheduling) بجدولة أمر Artisan واحد هو `schedule:run` يعمل كل دقيقة. سيفحص الأمر `schedule:run` جدول الـ jobs المعرَّف في ملف `routes/console.php` ليحدد المهام المجدولة التي ينبغي تشغيلها.

وإذا أردت تشغيل الأمر `schedule:run` لموقع في Homestead، فيمكنك ضبط الخيار `schedule` على `true` عند تعريف الموقع:

```yaml
sites:
    - map: homestead.test
      to: /home/vagrant/project1/public
      schedule: true
```

سيُعرَّف الـ cron job الخاص بالموقع في المجلد `/etc/cron.d` داخل الجهاز الافتراضي لـ Homestead.

<a name="configuring-mailpit"></a>
### إعداد Mailpit

يتيح لك [Mailpit](https://github.com/axllent/mailpit) اعتراض بريدك الصادر وفحصه دون إرساله فعليًا إلى مستلميه. للبدء، حدّث ملف `.env` في تطبيقك لاستخدام إعدادات البريد التالية:

```ini
MAIL_MAILER=smtp
MAIL_HOST=localhost
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
```

بعد إعداد Mailpit، يمكنك الوصول إلى لوحة تحكم Mailpit على `http://localhost:8025`.

<a name="configuring-minio"></a>
### إعداد Minio

[Minio](https://github.com/minio/minio) خادم (server) تخزين كائنات (object) مفتوح المصدر يوفّر API متوافقًا مع Amazon S3. لتثبيت Minio، حدّث ملف `Homestead.yaml` بخيار الإعداد التالي في قسم [features](#installing-optional-features):

    minio: true

افتراضيًا، يتوفر Minio على المنفذ 9600. ويمكنك الوصول إلى لوحة تحكم Minio بزيارة `http://localhost:9600`. مفتاح الوصول الافتراضي هو `homestead`، بينما المفتاح السري الافتراضي هو `secretkey`. وعند الوصول إلى Minio، ينبغي دائمًا استخدام المنطقة `us-east-1`.

ولاستخدام Minio، تأكد من أن ملف `.env` يحتوي على الخيارات التالية:

```ini
AWS_USE_PATH_STYLE_ENDPOINT=true
AWS_ENDPOINT=http://localhost:9600
AWS_ACCESS_KEY_ID=homestead
AWS_SECRET_ACCESS_KEY=secretkey
AWS_DEFAULT_REGION=us-east-1
```

ولتجهيز دلاء (bucket) «S3» تعمل بواسطة Minio، أضف التوجيه `buckets` إلى ملف `Homestead.yaml`. وبعد تعريف الدلاء، ينبغي أن تنفّذ الأمر `vagrant reload --provision` في الطرفية (terminal):

```yaml
buckets:
    - name: your-bucket
      policy: public
    - name: your-private-bucket
      policy: none
```

تشمل قيم `policy` المدعومة: `none` و`download` و`upload` و`public`.

<a name="laravel-dusk"></a>
### Laravel Dusk

لتشغيل اختبارات [Laravel Dusk](/docs/{{version}}/dusk) داخل Homestead، ينبغي أن تفعّل [ميزة webdriver](#installing-optional-features) في إعدادات Homestead:

```yaml
features:
    - webdriver: true
```

بعد تفعيل الميزة `webdriver`، ينبغي أن تنفّذ الأمر `vagrant reload --provision` في الطرفية (terminal).

<a name="sharing-your-environment"></a>
### مشاركة بيئتك

قد ترغب أحيانًا في مشاركة ما تعمل عليه حاليًا مع زملائك أو مع عميل. يدعم Vagrant ذلك بشكل مدمج عبر الأمر `vagrant share`؛ لكنه لن يعمل إذا كانت لديك عدة مواقع مُعدّة في ملف `Homestead.yaml`.

ولحل هذه المشكلة، يتضمن Homestead أمر `share` خاصًا به. للبدء، [اتصل بالجهاز الافتراضي لـ Homestead عبر SSH](#connecting-via-ssh) بتنفيذ `vagrant ssh` ثم نفّذ الأمر `share homestead.test`. سيشارك هذا الأمر الموقع `homestead.test` من ملف إعدادات `Homestead.yaml`. ويمكنك استبدال `homestead.test` بأي من مواقعك الأخرى المُعدّة:

```shell
share homestead.test
```

بعد تشغيل الأمر، ستظهر لك شاشة Ngrok تحتوي على سجل النشاط وروابط URL المتاحة للعموم للموقع المشارَك. وإذا أردت تحديد منطقة (region) مخصصة أو نطاق فرعي (subdomain) أو أي خيار تشغيل آخر في Ngrok، فيمكنك إضافتها إلى أمر `share`:

```shell
share homestead.test -region=eu -subdomain=laravel
```

وإذا احتجت إلى مشاركة المحتوى عبر HTTPS بدلًا من HTTP، فإن استخدام الأمر `sshare` بدلًا من `share` يتيح لك ذلك.

> [!WARNING]
> تذكّر أن Vagrant غير آمن بطبيعته، وأنك تعرّض جهازك الافتراضي للإنترنت عند تشغيل الأمر `share`.

<a name="debugging-and-profiling"></a>
## تصحيح الأخطاء وقياس الأداء

<a name="debugging-web-requests"></a>
### تصحيح أخطاء طلبات الويب باستخدام Xdebug

يتضمن Homestead دعمًا للتصحيح خطوة بخطوة باستخدام [Xdebug](https://xdebug.org). فعلى سبيل المثال، يمكنك فتح صفحة في متصفحك فتتصل PHP بالـ IDE لديك لتتيح لك فحص الشيفرة قيد التشغيل وتعديلها.

افتراضيًا، يكون Xdebug قيد التشغيل وجاهزًا لقبول الاتصالات. وإذا احتجت إلى تفعيل Xdebug على الـ CLI، فنفّذ الأمر `sudo phpenmod xdebug` داخل الجهاز الافتراضي لـ Homestead. بعد ذلك، اتبع تعليمات الـ IDE لديك لتفعيل التصحيح. وأخيرًا، اضبط متصفحك لتشغيل Xdebug باستخدام إضافة للمتصفح أو [إشارة مرجعية برمجية (bookmarklet)](https://www.jetbrains.com/phpstorm/marklets/).

> [!WARNING]
> يتسبب Xdebug في بطء تشغيل PHP بشكل ملحوظ. ولتعطيل Xdebug، نفّذ `sudo phpdismod xdebug` داخل الجهاز الافتراضي لـ Homestead ثم أعد تشغيل خدمة FPM.

<a name="autostarting-xdebug"></a>
#### تشغيل Xdebug تلقائيًا

عند تصحيح أخطاء اختبارات وظيفية ترسل طلبات (request) إلى خادم (server) الويب، يكون من الأسهل تشغيل التصحيح تلقائيًا بدلًا من تعديل الاختبارات لتمرير header أو cookie مخصص يُشغّل التصحيح. ولإجبار Xdebug على البدء تلقائيًا، عدّل الملف `/etc/php/7.x/fpm/conf.d/20-xdebug.ini` داخل الجهاز الافتراضي لـ Homestead وأضف الإعدادات التالية:

```ini
; If Homestead.yaml contains a different subnet for the IP address, this address may be different...
xdebug.client_host = 192.168.10.1
xdebug.mode = debug
xdebug.start_with_request = yes
```

<a name="debugging-cli-applications"></a>
### تصحيح أخطاء تطبيقات CLI

لتصحيح أخطاء تطبيق CLI بلغة PHP، استخدم الاسم المستعار `xphp` في shell داخل الجهاز الافتراضي لـ Homestead:

```shell
xphp /path/to/script
```

<a name="profiling-applications-with-blackfire"></a>
### قياس أداء التطبيقات باستخدام Blackfire

[Blackfire](https://blackfire.io/docs/introduction) خدمة لقياس أداء (profiling) طلبات (request) الويب وتطبيقات CLI. وتوفّر واجهة مستخدم تفاعلية تعرض بيانات القياس في مخططات استدعاءات (call-graphs) وخطوط زمنية. وهي مبنية للاستخدام في بيئات التطوير والتجهيز (staging) والإنتاج، دون أي عبء على المستخدمين النهائيين. بالإضافة إلى ذلك، يوفّر Blackfire فحوصات للأداء والجودة والأمان على الشيفرة وإعدادات `php.ini`.

[Blackfire Player](https://blackfire.io/docs/player/index) تطبيق مفتوح المصدر للزحف على الويب واختباره واستخلاص البيانات منه، ويمكنه العمل مع Blackfire لكتابة سيناريوهات قياس الأداء برمجيًا.

لتفعيل Blackfire، استخدم الإعداد «features» في ملف إعدادات Homestead:

```yaml
features:
    - blackfire:
        server_id: "server_id"
        server_token: "server_value"
        client_id: "client_id"
        client_token: "client_value"
```

تتطلب بيانات اعتماد خادم (server) Blackfire وبيانات اعتماد العميل (client) [حساب Blackfire](https://blackfire.io/signup). ويوفّر Blackfire خيارات متعددة لقياس أداء تطبيق، منها أداة CLI وإضافة للمتصفح. يُرجى [مراجعة توثيق Blackfire لمزيد من التفاصيل](https://blackfire.io/docs/php/integrations/laravel/index).

<a name="network-interfaces"></a>
## واجهات الشبكة

تُعدّ الخاصية `networks` في ملف `Homestead.yaml` واجهات الشبكة للجهاز الافتراضي لـ Homestead. ويمكنك إعداد ما تحتاجه من الواجهات:

```yaml
networks:
    - type: "private_network"
      ip: "192.168.10.20"
```

ولتفعيل واجهة [جسرية (bridged)](https://developer.hashicorp.com/vagrant/docs/networking/public_network)، اضبط الإعداد `bridge` للشبكة وغيّر نوع (type) الشبكة إلى `public_network`:

```yaml
networks:
    - type: "public_network"
      ip: "192.168.10.20"
      bridge: "en1: Wi-Fi (AirPort)"
```

ولتفعيل [DHCP](https://developer.hashicorp.com/vagrant/docs/networking/public_network#dhcp)، ما عليك سوى حذف الخيار `ip` من إعداداتك:

```yaml
networks:
    - type: "public_network"
      bridge: "en1: Wi-Fi (AirPort)"
```

ولتحديث الجهاز الذي تستخدمه الشبكة، يمكنك إضافة الخيار `dev` إلى إعدادات الشبكة. والقيمة الافتراضية لـ`dev` هي `eth0`:

```yaml
networks:
    - type: "public_network"
      ip: "192.168.10.20"
      bridge: "en1: Wi-Fi (AirPort)"
      dev: "enp2s0"
```

<a name="extending-homestead"></a>
## توسيع Homestead

يمكنك توسيع Homestead باستخدام السكربت `after.sh` في جذر مجلد Homestead. ويمكنك أن تضيف داخل هذا الملف أي أوامر shell لازمة لإعداد جهازك الافتراضي وتخصيصه بالشكل الصحيح.

عند تخصيص Homestead، قد يسألك Ubuntu عما إذا كنت تريد الإبقاء على الإعدادات الأصلية لـ package ما أو استبدالها بملف إعدادات جديد. ولتجنب ذلك، ينبغي أن تستخدم الأمر التالي عند تثبيت الـ packages لتفادي الكتابة فوق أي إعدادات كتبها Homestead سابقًا:

```shell
sudo apt-get -y \
    -o Dpkg::Options::="--force-confdef" \
    -o Dpkg::Options::="--force-confold" \
    install package-name
```

<a name="user-customizations"></a>
### التخصيصات الشخصية

عند استخدام Homestead مع فريقك، قد ترغب في تعديله ليناسب أسلوبك الشخصي في التطوير. ولتحقيق ذلك، يمكنك إنشاء ملف `user-customizations.sh` في جذر مجلد Homestead (المجلد نفسه الذي يحتوي على ملف `Homestead.yaml`). ويمكنك داخل هذا الملف إجراء أي تخصيصات تريدها؛ لكن ينبغي ألا يخضع الملف `user-customizations.sh` لإدارة الإصدارات.

<a name="provider-specific-settings"></a>
## إعدادات خاصة بالـ provider

<a name="provider-specific-virtualbox"></a>
### VirtualBox

<a name="natdnshostresolver"></a>
#### `natdnshostresolver`

افتراضيًا، يضبط Homestead الإعداد `natdnshostresolver` على `on`. يتيح ذلك لـ Homestead استخدام إعدادات DNS في نظام التشغيل المضيف. وإذا أردت تجاوز هذا السلوك، فأضف خيارات الإعداد التالية إلى ملف `Homestead.yaml`:

```yaml
provider: virtualbox
natdnshostresolver: 'off'
```
