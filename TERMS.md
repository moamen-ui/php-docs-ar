# Arabic Laravel docs: rules and terms

Simple, clear Modern Standard Arabic for developers: sentence by sentence, but not word for word. Nothing left out, nothing added. Speak to the reader as «استخدم»، «أنشئ»، «يمكنك». The rule for terms is the same on all our Arabic docs sites (first [ngrx-ar](https://github.com/moamen-ui/ngrx-ar/blob/main/TERMS.md)); the lists below are those of Laravel.

## The three kinds of words

**1. Technical terms stay in English**, with the Arabic article and no Arabic translation or brackets: «الـ middleware»، «كل controller»، «من الـ routes»، «للـ model».

- Framework: service container, container, service provider, provider, facade, contract, binding, singleton, dependency injection, dependency, helper, macro, trait, enum, closure, callback, hook, driver, stub, starter kit, package, plugin, constructor, middleware group, SDK
- HTTP: route, routing, router, route parameter, named route, route group, route model binding, middleware, controller, resource controller, action, redirect, session, flash data, cookie, header, payload, token, API token, signed URL, rate limiting, rate limiter, throttle, CSRF, endpoint, webhook, URL, URI, slug
- Views: view, template, layout, component, slot, directive, partial, props, render, Blade component
- Forms: validator, form request, error bag
- Eloquent and database: model, migration, schema, seeder, seeding, factory, query, query builder, scope, eager loading, lazy loading, relationship names (one to one, one to many, many to many, has one through, has many through, polymorphic), pivot, transaction, deadlock, accessor, mutator, cast, casting, mass assignment, soft delete, pruning, chunk, cursor, collection, lazy collection, pagination, paginator, serialization, serializable, cache, cache store, cache tag, atomic lock, TTL
- Events and queues: listener, subscriber, observer, dispatch, broadcast, broadcasting, channel, queue, job, worker, batch, chain, backoff, timeout, failed job, scheduler, cron
- Security: guard, user provider, gate, policy, ability, scope (OAuth), hash, hashing
- Mail, files, logs: mailable, notification channel, disk, stream, streaming, log channel, stack
- Tests and tools: mock, fake, spy, stub, assertion, test suite, console, prompt, agent, embedding, bundle, bundler, bundling, hot reload, serverless, bootstrap, wrapper, boilerplate, metadata, module, promise, side effect, immutable, immutability, migration, subscribe, subscription (to a channel or stream), API, backend, frontend, IDE, CLI, DOM

Plurals stay in English too: «الـ routes»، «الـ models»، «عدة jobs». Verbs around them are Arabic: «يسجّل» (register)، «يعرّف» (define)، «يحقن» (inject)، «يستخرج من الـ container» (resolve)، «يربط» (bind)، «يحوّل» (cast)، «يعيد المحاولة» (retry).

`dispatch`: «يعمل dispatch للـ job»، «عند عمل dispatch لحدث (event)»، «بعد الـ dispatch»; never «يرسل»، «يطلق» for it. «يرسل» is right for mail, notifications, a request, a response. `broadcast`: «يعمل broadcast للحدث (event)». `render`: «يعمل render للـ view»; when it only says what appears, «يعرض». `subscribe`: «يعمل subscribe في الـ channel»; the subscription a customer pays for (Cashier, Paddle) is an ordinary word: «اشتراك». `immutable`: «كائن immutable»; `migration`: «الـ migration»، «شغّل الـ migrations» (the verb "migrate" to another version is «ينتقل إلى»); `dependency`: «الـ dependency»، «الـ dependencies».

`model`: Eloquent and AI; a price or business model is «نموذج». `view`: the Blade file; "view an example" is «اطّلع على». `action`: a method of a controller; an ordinary action of a user is «إجراء». `scope`: of a query, a package or a token; "scope" of a variable is «نطاق (scope)». `collection`: the class of Laravel; an ordinary group is «مجموعة». `query`: «الـ query»; `table`, `column`, `row` and the like are Arabic (list 2). `notification`, `mail`: ordinary words «إشعار»، «بريد».

The Arabic equivalents of these words stand only on the page «المصطلحات» (`glossary`).

**2. General programming words are Arabic, with the English in brackets at the first use in each section** (a section is the text under one heading); after that Arabic alone in the same section. Every heading starts a new section, also `###` and `####`. Directly before a name in code («الدالة `route`»، «الصنف `Request`») the brackets may be left out; they then go on the next use without a name. No brackets in headings, table cells that repeat a word, or a word the page explains in the same sentence.

| English | Arabic |
|---|---|
| state | الحالة (state) |
| function; helper function | دالة، دوال (function)؛ دالة مساعدة، دوال مساعدة |
| class; interface; type; namespace | صنف، أصناف (class)؛ واجهة، واجهات (interface)؛ نوع، أنواع (type)؛ مساحة الأسماء (namespace) |
| method | دالة الصنف، دوال الصنف (method): only where the sentence needs the word. It is heavy, and it comes in nearly every paragraph here, so name the method in code: «استدعِ `middleware`»، «يُرجع `get`…»، «الدالة `validate`» (allowed directly before a name in code), or rephrase. In headings: «الدوال المتاحة» (Available Methods)، «قائمة الدوال» (Method Listing). Never «تابع»، «توابع». "HTTP method / verb" is «طريقة HTTP (HTTP method)» |
| argument; parameter | وسيط، وسائط (argument)؛ معامل، معاملات (parameter) |
| object; instance; property; attribute; array | كائن (object)؛ نسخة (instance)؛ خاصية، خصائص (property)؛ سمة، سمات (attribute)؛ مصفوفة (array)، مصفوفة ترابطية (associative array) |
| variable; environment variable; constant; string; boolean; integer; value | متغير (variable)؛ متغير البيئة (environment variable)؛ ثابت (constant)؛ سلسلة نصية (string)؛ قيمة منطقية (boolean)؛ عدد صحيح (integer)؛ قيمة |
| event | حدث، أحداث (event) |
| exception | استثناء، استثناءات (exception) |
| request; response; server; client | طلب (request)؛ استجابة (response)؛ الخادم (server)؛ العميل (client) |
| table; column; row; record; primary key; foreign key; index; constraint | جدول؛ عمود؛ صف؛ سجل؛ مفتاح أساسي (primary key)؛ مفتاح أجنبي (foreign key)؛ فهرس (index)؛ قيد (constraint) |
| relationship | علاقة، علاقات (relationship) |
| validation; validation rule | التحقق (validation)؛ قاعدة تحقق (validation rule) |
| authentication; authorization; permission; encryption | المصادقة (authentication)؛ التفويض (authorization)؛ صلاحية (permission)؛ التشفير (encryption) |
| localization; locale | التوطين (localization)؛ اللغة المحلية (locale) |
| lifecycle; runtime; compile | دورة الحياة (lifecycle)؛ وقت التشغيل (runtime)؛ يصرّف (compile) |
| asynchronous; synchronous; concurrent; parallel | غير متزامن (asynchronous)؛ متزامن (synchronous)؛ في الوقت نفسه (concurrent)؛ بالتوازي (parallel) |
| breaking change; deprecated | تغيير كاسر (breaking change)؛ مهمل (deprecated) |
| framework; syntax; expression; regular expression; wildcard | إطار العمل (framework)؛ الصياغة (syntax)؛ تعبير (expression)؛ تعبير نمطي (regular expression)؛ محرف بديل (wildcard) |
| nested; fluent; race condition | متداخل (nested)؛ سلس (fluent)؛ حالة تسابق (race condition) |
| type-hint; override; implement; escape | يحدّد النوع (type-hint)؛ يتجاوز (override)؛ ينفّذ (implement)؛ يهرّب المحارف (escape) |
| commit, rollback (transaction) | اعتماد (commit)، تراجع (rollback) |
| unit test; feature test; browser test | اختبار الوحدة (unit test)؛ اختبار الميزة (feature test)؛ اختبار المتصفح (browser test) |
| command; option; flag | أمر؛ خيار؛ خيار سطر الأوامر (flag), or خيار for a flag that is not on the command line |

**3. Ordinary words are Arabic without brackets:** application تطبيق، user interface واجهة المستخدم، library مكتبة، example مثال، file ملف، folder, directory مجلد، code الشيفرة، page صفحة، link رابط، button زر، form نموذج، field حقل، input المدخلات، browser متصفح، database قاعدة بيانات، connection اتصال، error خطأ، error message رسالة الخطأ، log سجل، default الافتراضي، configuration الإعدادات، performance الأداء، feature ميزة، return يُرجع، throw يرمي، register يسجّل، define يعرّف، custom مخصص، production بيئة الإنتاج، local بيئة محلية، deployment النشر، environment البيئة، documentation التوثيق، maintenance mode وضع الصيانة، password كلمة المرور، user مستخدم، email بريد إلكتروني، attachment مرفق، invoice فاتورة، price سعر، plan خطة، trial فترة تجريبية. When the page has another right word for one of these, it stays.

A word in none of the lists: if developers normally say it in English, leave it in English; a rare word keeps the Arabic the page has, with its English in brackets at the first use in a section.

Package and product names stay English without «الـ»: Laravel, Blade, Eloquent, Artisan, Composer, PHP, Livewire, Inertia, Vite, Horizon, Sanctum, Passport and the rest. Laravel is masculine: «يوفّر Laravel…».

## Fixed texts

| English | Arabic |
|---|---|
| Introduction; Installation; Configuration; Usage; Basic Usage | مقدمة؛ التثبيت؛ الإعدادات؛ الاستخدام؛ الاستخدام الأساسي |
| Testing; Events; Overview; Prerequisites; Upgrading; Deployment; Customization; Quickstart | الاختبار؛ الأحداث؛ نظرة عامة؛ المتطلبات المسبقة؛ الترقية؛ النشر؛ التخصيص؛ بداية سريعة |
| Available Methods; Method Listing | الدوال المتاحة؛ قائمة الدوال |
| Likelihood Of Impact: High / Medium / Low / Very Low | احتمال التأثير: مرتفع / متوسط / منخفض / منخفض جدًا |
| High / Medium / Low Impact Changes | تغييرات عالية / متوسطة / منخفضة التأثير |

`documentation.md` is the menu: its texts are the titles (# heading) of the pages.

## One wording on all pages

| English | Always |
|---|---|
| the DOM | «الـ DOM»؛ after a noun without the article: «عقدة DOM»، «عنصر DOM» |
| two components, both components | «اثنان من الـ components»، «كلا الـ components» (no Arabic dual on an English word) |
| initial state; initial value | الحالة الابتدائية؛ القيمة الأولية |
| console; feature flag; waterfall; call stack; stack trace | «الـ console», always: of Artisan («أوامر الـ console»)، of the browser («الـ console في المتصفح»)، the console kernel («الـ console kernel»)؛ English؛ English؛ «الـ call stack»؛ «الـ stack trace» |
| terminal | الطرفية (terminal) |
| declare; define; trigger (verb); render (verb) | يصرّح عن؛ يعرّف؛ يُطلق; «يعمل render للـ view»; «يعرض» for what appears |
| option; command | خيار؛ أمر, without brackets |
| arrow function; click handler | دالة سهمية (arrow function)؛ معالج النقر (click handler) |
| resolve out of the container | «يستخرج … من الـ service container» |
| parent / child model, view | «الـ model الأب (parent)»، «الـ view الابن (child)» |
| helper `route`, `config` | «الـ helper `route`»; helper function «الدالة المساعدة `route`» |
| facade `Cache` | «الـ facade `Cache`» |
| lazy, eager | «بأسلوب lazy»: «يُحمَّل بأسلوب lazy» |
| syntax | الصياغة (syntax), not الصيغة |
| subscribe | «يعمل subscribe في …», not «لـ» |
| metadata; API; a term in the singular | masculine: «الـ metadata الذي»، «هذا الـ API» |
| CLI, API alone | with the article: «ينشئه الـ CLI»؛ «أمر CLI»، «Laravel CLI» without |
| middleware | one: masculine («هذا الـ middleware يفحص»)؛ several: feminine singular («تُنفَّذ الـ middleware») |
| middleware stack, call stack | «الـ stack» |
| alias; authenticated user | اسم مستعار (alias)؛ «مستخدم مصادَق عليه», without brackets; the noun has them: المصادقة (authentication) |
| redirect | «يعمل redirect للمستخدم إلى»؛ «الـ redirect» |
| static page, static method | ثابت (static) |
| queue a job, queue a mail | «يضع … في الـ queue» |
| cached data | «البيانات المحفوظة في الـ cache»؛ «يحفظ … في الـ cache» |
| hydrate, eager load | «يعمل hydrate للـ model»؛ «يحمّل العلاقات بأسلوب eager» |
| retrieve a model, save a model | «يجلب الـ model»، «يحفظ الـ model» |
| Blade template, Blade view, Blade directive | «الـ Blade templates»، «الـ Blade view»، «الـ Blade directives» |
| provider of AI, sign-in; coding agent, AI agent | «الـ provider»؛ «الـ coding agents»، «الـ AI agents» |
| anonymous component, scoped slot, dynamic component | «الـ component المجهول (anonymous)»، «الـ scoped slot»، «الـ component الديناميكي» |
| session of Stripe (Checkout, billing portal) | «الـ Checkout session»; «خارج الجلسة (off-session)» |
| lock; atomic lock; failover; memoized | قفل؛ «الـ atomic lock»؛ «الـ failover»؛ «الـ memoized cache» |
| hash a password; rehash | «يعمل hash لكلمة المرور»؛ «إعادة عمل hash» |
| concurrency | التزامن (concurrency) |
| Stripe, Paddle, AWS and other companies as a subject | feminine or masculine as the page has it |
| Artisan command | «أمر Artisan»؛ «أمر `make:model` في Artisan» |
| queued listener, queued job | «الـ listener الذي يعمل في الـ queue»؛ «الـ job في الـ queue» |
| implementation (noun); dot notation | تنفيذ (implementation)؛ «صيغة النقاط (dot notation)»: «باستخدام صيغة النقاط (dot notation)» |
| you may, you should | «يمكنك»، «ينبغي» |

## Writing

- Western digits. Arabic punctuation (، ؛ ؟). Prose quotes «…». Tanween before the alif: «تلقائيًا».
- «الـ» and the English word have a space between them: «الـ route»، «بالـ middleware»، «للـ model»، «والـ jobs». Without an article: «لـ Laravel»، «بـ Artisan».
- English terms are masculine (الـ route يستجيب، الـ job يعمل); their plurals take the feminine singular (الـ routes تستجيب، هذه الـ jobs). «دالة»، «علاقة» and other Arabic words keep their own gender.
- "your application's routes": «الـ routes في تطبيقك». No Arabic ending on an English word.
- The English in brackets is the plain singular word, also after an Arabic plural: «الأصناف (class)». It stands directly after its Arabic word, also inside a phrase: «دالة (function) الـ callback»، «صنف (class) الـ model»؛ after a pair only when the pair is one word of the table: «معالج الحدث (event handler)».
- `API`: «الـ API»، «الـ APIs», never واجهة. «واجهة المستخدم» is the user interface only.
- A sentence or heading should not begin with inline code or an English word when an Arabic word can come first: «يوفّر Laravel…»، «الدالة `route`…».
- No direction marks, no «تم + مصدر» chains (write the verb), no English comma after an Arabic word.

## Marks

- Exactly as in English: code blocks, `<a name="…"></a>` lines, heading classes such as `{.collection-method}`, `> [!NOTE]`, `{{version}}`, inline `code`, link targets, HTML tags and attributes, table shape, number of list items and paragraphs. A heading that is only a method or class name stays as it is.
- The table of contents of a page is built from its headings: write headings that read well alone.
- Translated: link texts, headings, table texts, `title` and `alt`.
