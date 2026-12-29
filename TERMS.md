# Arabic Laravel docs: rules and terms
Clear, simple Modern Standard Arabic for developers; sentence by sentence, not word for word; nothing left out, added or shortened. The reader is addressed as «يمكنك / استخدم» (masculine singular). Laravel is masculine: يوفّر Laravel. Write Laravel, Blade, Eloquent, Artisan and all package names in English. Western digits, Arabic punctuation (، ؛ ؟), tanween ًا (دائمًا), no invisible direction marks.
**Keep exactly:** lines ⟦CODE n⟧ and ⟦TOC⟧ (each on its own line, same order and indentation), `<a name="…"></a>` lines, heading classes such as {.collection-method}, `> [!NOTE]` / `> [!WARNING]`, `{{version}}`, inline `code`, link targets, HTML tags and attributes (except visible text), class, method, file and command names, products and people. Same headings, lists, tables, blank lines. A heading that is only a method or class name (`after()`) stays as it is.
The table of contents (⟦TOC⟧) is built from the translated headings: write headings that read well alone.
A term's first use on a page has the English in parentheses where the table shows it; later Arabic only. `documentation.md` is the sidebar: its texts are the titles (# heading) of the pages; package names stay English.

| English | Arabic |
|---|---|
| framework, application, package | إطار العمل، تطبيق، حزمة |
| service container, container | حاوية الخدمات (service container)، الحاوية |
| service provider | مزوّد الخدمة (service provider)، مزوّدو الخدمات |
| facade | واجهة ساكنة (facade)، واجهات ساكنة (facades) |
| contract, interface | عقد (contract)، عقود؛ واجهة (interface) |
| binding, bind, singleton, resolve (container) | ربط، يربط، نسخة وحيدة (singleton)، يستخرج من الحاوية (resolve) |
| dependency injection, dependency, inject, type-hint | حقن التبعيات، تبعية، يحقن، يحدّد النوع (type-hint) |
| helper (function) | دالة مساعدة، دوال مساعدة |
| class, object, instance, method, property, trait, enum, closure | صنف، كائن، نسخة، تابع، خاصية، سمة (trait)، تعداد (enum)، دالة مغلقة (closure) |
| function, callback, argument, parameter, return, throw | دالة، دالة رد نداء (callback)، وسيط، معامل، يُرجع، يرمي |
| attribute (PHP / HTML / model) | سمة PHP (attribute) / سمة / سمة، سمات النموذج |
| array, string, boolean, integer, null | مصفوفة، سلسلة نصية، قيمة منطقية، عدد صحيح، `null` |
| exception, error | استثناء، خطأ |
| override, extend, implement, invoke, define, register | يتجاوز (override)، يوسّع، ينفّذ (implement)، يستدعي، يعرّف، يسجّل |
| fluent, method chaining | سلس (fluent)، تسلسل الاستدعاءات |
| macro | ماكرو (macro) |
| dot notation, wildcard, regular expression | صيغة النقاط (dot notation)، محرف بديل (wildcard)، تعبير نمطي |
| routing, route, route parameter, named route, route group, prefix | التوجيه، مسار (route)، معامل المسار، مسار مسمّى، مجموعة مسارات، بادئة |
| route model binding | ربط النماذج بالمسارات (route model binding) |
| middleware | البرمجية الوسيطة (middleware)، البرمجيات الوسيطة |
| controller, resource controller, action | متحكّم (controller)، متحكّم موارد، إجراء |
| request, response, header, cookie, payload, body | الطلب، الاستجابة، ترويسة، ملف تعريف الارتباط (cookie)، الحمولة (payload)، المتن |
| redirect, flash data, session, old input | إعادة التوجيه، بيانات الومضة (flash)، الجلسة، المدخلات السابقة |
| view, template, layout, component, slot, directive, partial | عرض (view)، عروض؛ قالب؛ تخطيط؛ مكوّن؛ فتحة (slot)؛ توجيه (directive)؛ عرض جزئي |
| render, compile, escape | يصيّر، يصرّف (compile)، يهرّب المحارف (escape) |
| validation, rule, validator, form request, error bag, error message | التحقق من الصحة، قاعدة، المدقّق (validator)، طلب النموذج (form request)، حقيبة الأخطاء (error bag)، رسالة الخطأ |
| form, field, input | نموذج HTML (form)، حقل، مدخلات |
| model (Eloquent, AI) | نموذج، نماذج |
| migration, schema, seeder, seeding, factory, factory state | تهجير (migration)، تهجيرات؛ مخطط؛ باذر (seeder)؛ بذر البيانات (seeding)؛ مصنع (factory)؛ حالة المصنع |
| query, query builder, raw expression, scope, eager loading, lazy loading, N+1 | استعلام، منشئ الاستعلامات (query builder)، تعبير خام، نطاق (scope)، التحميل المبكر (eager loading)، التحميل الكسول (lazy loading)، N+1 |
| relationship: one to one, one to many, many to many, has one through, has many through, polymorphic, pivot table | علاقة: واحد إلى واحد، واحد إلى متعدد، متعدد إلى متعدد، واحد عبر وسيط، متعدد عبر وسيط، متعددة الأشكال (polymorphic)، الجدول الوسيط (pivot) |
| table, column, row, record, primary key, foreign key, index, constraint | جدول، عمود، صف، سجل، مفتاح أساسي، مفتاح أجنبي، فهرس، قيد |
| database transaction, deadlock, lock, connection, read/write connection | معاملة (transaction)، الجمود (deadlock)، قفل، اتصال، اتصال القراءة/الكتابة |
| accessor, mutator, cast, casting, serialization | تابع الوصول (accessor)، تابع التعديل (mutator)، تحويل النوع (cast)، التسلسل (serialization) |
| mass assignment, soft delete, prune, touch, chunk, cursor | الإسناد الجماعي (mass assignment)، الحذف الناعم (soft delete)، التقليم (pruning)، تحديث الطابع الزمني (touch)، دفعة (chunk)، مؤشر (cursor) |
| collection, lazy collection, paginate, pagination | مجموعة (collection)، مجموعات؛ مجموعة كسولة؛ يقسّم إلى صفحات، التقسيم إلى صفحات |
| event, listener, subscriber, observer, dispatch, broadcast, channel | حدث، مستمع، مشترك (subscriber)، مراقب (observer)، يطلق (الحدث) / يرسل (المهمة)، بث (broadcasting)، قناة |
| queue, job, worker, batch, chain, retry, backoff, failed job, timeout | قائمة الانتظار (queue)، قوائم الانتظار؛ مهمة (job)، مهام؛ عامل (worker)، عمّال؛ دفعة مهام (batch)؛ سلسلة مهام (chain)؛ إعادة المحاولة؛ مهلة التراجع (backoff)؛ مهمة فاشلة؛ المهلة (timeout) |
| task scheduling, schedule, cron | جدولة المهام، جدول، cron |
| cache, cache store, cache tag, hit / miss, key, TTL, atomic lock | ذاكرة التخزين المؤقت، التخزين المؤقت؛ مخزن؛ وسم؛ عثور / عدم عثور؛ مفتاح؛ مدة البقاء (TTL)؛ قفل ذرّي (atomic lock) |
| driver, disk, filesystem, storage, upload, stream | مشغّل (driver)، قرص (disk)، نظام الملفات، التخزين، رفع، دفق (stream) |
| authentication, guard, user provider, authorization, gate, policy, permission, ability | المصادقة، حارس (guard)، مزوّد المستخدمين، التفويض، بوابة (gate)، سياسة (policy)، صلاحية، قدرة (ability) |
| encryption, hashing, token, API token, scope (OAuth), signed URL, rate limiting, throttle | التشفير، التجزئة (hashing)، رمز (token)، رمز API، نطاق (scope)، رابط موقّع (signed URL)، تحديد المعدل (rate limiting)، تقييد |
| notification, mail, mailable, markdown mail, attachment | إشعار، بريد، صنف البريد (mailable)، بريد Markdown، مرفق |
| localization, locale, translation string, pluralization | التعريب والترجمة (localization)، اللغة المحلية (locale)، نص الترجمة، صيغ الجمع |
| logging, log channel, stack, context | التسجيل (logging)، قناة السجل، مكدّس (stack)، السياق (context) |
| testing, unit / feature test, assertion, mock, fake, spy, test suite, browser test | الاختبار، اختبار وحدة / اختبار ميزة، تأكيد (assertion)، محاكاة (mock)، بديل وهمي (fake)، جاسوس (spy)، مجموعة الاختبارات، اختبار المتصفح |
| command, console, option, argument, flag, prompt (console), prompt (AI) | أمر، سطر الأوامر، خيار، وسيط، راية (flag)، سؤال تفاعلي (prompt)، موجّه نصي (prompt) |
| agent, tool, embedding, structured output, streaming | وكيل (agent)، أداة، تضمين (embedding)، مخرجات منظّمة، البثّ التدفّقي (streaming) |
| environment, environment variable, configuration, config file | البيئة، متغير البيئة، الإعدادات، ملف الإعدادات |
| production, local, deploy, server, serverless, maintenance mode, zero downtime | بيئة الإنتاج، محلي، النشر، خادم، بلا خادم (serverless)، وضع الصيانة، دون توقف |
| starter kit, scaffold, stub, install, publish (vendor:publish) | حزمة البداية (starter kit)، يهيّئ، ملف نموذجي (stub)، يثبّت، ينشر |
| subscription, trial, invoice, checkout, plan, price, webhook | اشتراك، فترة تجريبية، فاتورة، الدفع (checkout)، خطة، سعر، webhook |
| asset, bundling, build, hot reload | أصل، أصول؛ التحزيم؛ البناء؛ التحديث الفوري |
| by default, optional, required, deprecated, under the hood, out of the box | افتراضيًا، اختياري، مطلوب، مهمل، خلف الكواليس، دون إعداد مسبق |
| syntax, code, snippet, boilerplate, wrapper | الصياغة، الشيفرة، مقتطف، شيفرة متكررة، غلاف |
| timestamp, UUID, slug, URL, URI | الطابع الزمني، UUID، الاسم المختصر (slug)، رابط URL، URI |
| concurrency, process, race condition, long-running | التزامن، عملية، حالة تسابق (race condition)، طويل التشغيل |

Fixed headings: Introduction = مقدمة; Installation = التثبيت; Configuration = الإعدادات; Usage = الاستخدام; Basic Usage = الاستخدام الأساسي; Testing = الاختبار; Events = الأحداث; Available Methods = التوابع المتاحة; Method Listing = قائمة التوابع; Overview = نظرة عامة; Prerequisites = المتطلبات المسبقة; Upgrading = الترقية; Deployment = النشر; Customization = التخصيص; Quickstart = بداية سريعة. Labels in upgrade.md: Likelihood Of Impact = احتمال التأثير: High / Medium / Low / Very Low = مرتفع / متوسط / منخفض / منخفض جدًا; High Impact Changes = تغييرات عالية التأثير.

Settled after the review (these win over earlier choices; the last pass brings all pages to them):

| English | Arabic |
|---|---|
| quotation marks in prose | «…» (never "…" or “…” around Arabic prose; not inside code or attributes) |
| the documentation | التوثيق |
| namespace; alias; plural of property | مساحة الأسماء (namespace)؛ اسم مستعار؛ خصائص |
| constructor / builder | الدالة البانية (constructor) / منشئ (builder) |
| operator / worker | معامل المقارنة أو العملية (operator) / عامل (worker) |
| HTTP verb, HTTP method | فعل HTTP، أفعال HTTP |
| URL; URI; path | رابط URL؛ URI؛ المسار (path) مع الإنجليزية حيث يلتبس بـ route |
| commit / rollback (transaction) | اعتماد المعاملة (commit) / التراجع عن المعاملة (rollback) |
| concurrent / parallel / synchronous / asynchronous | متزامن مع غيره: «بالتزامن (concurrently)» / بالتوازي / متزامن (synchronous) / غير متزامن (asynchronous) |
| fake (verb), Faking … (heading) / mock / stub (testing) | استخدام بديل وهمي (fake)، «البدائل الوهمية لـ…» / محاكاة (mock) / بديل تجريبي (stub) |
| trait / attribute / theme / argument / media | سمة (trait) والإنجليزية معها دائمًا / سمة / مظهر (theme) / وسيط، وسائط / ملفات الوسائط (media) |
| assert that; assertion | التأكد من أن؛ تأكيد (assertion) |
| associative array; plural of singleton | مصفوفة ترابطية؛ نسخ وحيدة |
| localizing (notifications, mail) | ترجمة الإشعارات، ترجمة الرسائل |
| job chaining / serialization | سلاسل المهام / التسلسل (serialization) |
| billable model; refund; proration; metered; billing cycle anchor | النموذج القابل للفوترة؛ ردّ المبلغ؛ التوزيع النسبي (proration)؛ حسب الاستهلاك (metered)؛ بداية دورة الفوترة |
| turn, thread (AI conversation) | دور (turn)، محادثة (thread) |
| authenticated; grant type; authorization code | مصادَق عليه؛ نوع المنح (grant)؛ رمز التفويض |
| failover; polling; purge; bootstrap | التبديل عند الفشل (failover)؛ الاستطلاع (polling)؛ إزالة؛ تهيئة التطبيق (bootstrap) |
| as (its second argument) | «وسيطًا ثانيًا» rather than «كوسيط ثانٍ» |
| prefix + English word | attached without a space: «بـJavaScript»، «لـVue» |
| validation rule names in lists | English |
| page titles | the English in parentheses only where the first table lists the term with English; the same text in documentation.md |
