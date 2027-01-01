<!-- Written by `pnpm build:pages` from site/README.template.md: change it there. -->
<div dir="rtl">

# توثيق Laravel بالعربية

ترجمة عربية **غير رسمية** لتوثيق Laravel 13.x المنشور على [laravel.com/docs](https://laravel.com/docs/13.x).

**الموقع:** https://moamen-ui.github.io/php-docs-ar/

هذا المشروع مستقل، ولا يتبع Laravel ولا فريقه، ولم يعتمده أي منهما.

## عن الترجمة

- تُرجم المحتوى إلى العربية ورُوجع **بأدوات الذكاء الاصطناعي**، فقد تجد فيه أخطاء. عند الشك، ارجع إلى الأصل الإنجليزي؛ رابطه في أعلى كل صفحة.
- النص الأصلي من إعداد Taylor Otwell والمساهمين في Laravel، والترجمة مبنية على الإصدار [`e53aa7b7`](https://github.com/laravel/docs/tree/e53aa7b71f4c66be6412ee2f7c64c09819a607b6) من مستودع التوثيق.
- بُني هذا الموقع من الصفر، ولا يستخدم تصميم laravel.com ولا شعاراته.
- معظم لقطات الشاشة لا تُنسخ هنا، بل تُعرض من عناوينها الأصلية.
- المصطلحات التقنية مكتوبة بالإنجليزية داخل النص، وكلمات البرمجة العامة بالعربية ومعها الأصل الإنجليزي بين قوسين عند أول ورود في كل قسم. القاعدة كاملة في [TERMS.md](TERMS.md)، ومقابل كل مصطلح ومعناه في صفحة [المصطلحات](https://moamen-ui.github.io/php-docs-ar/docs/glossary/)، وهي من إضافتنا وليست في الأصل.
- طُبّقت هذه القاعدة على كل الصفحات في 2 يناير 2027 بأدوات الذكاء الاصطناعي. فُحصت كل الصفحات آليًا (الشيفرة والروابط والمصطلحات)، وأُعيدت قراءة 13 صفحة كاملةً من أصل 106 في جولة منفصلة بالأدوات نفسها.

## وجدت خطأ؟

افتح [بلاغًا في هذا المستودع](https://github.com/moamen-ui/php-docs-ar/issues)، واذكر رابط الصفحة والجملة، والصياغة التي تقترحها إن وُجدت.

أما أخطاء النص الإنجليزي الأصلي فمكانها [مستودع توثيق Laravel](https://github.com/laravel/docs).

وتصلنا ملاحظات القرّاء عبر [PinSay](https://pinsay.dev)، ويُرسَل مع الملاحظة نصها وعنوان الصفحة والعنصر المختار ومقاس نافذة الصفحة والمتصفح والمنطقة الزمنية وصورة للصفحة، ولا يُرسَل الاسم ولا البريد الإلكتروني إلا إذا كتبهما القارئ. وإذا اختار القارئ «إبلاغ عن مشكلة» يصل أيضًا ما ظهر في الصفحة من أخطاء وعناوين طلباتها الأخيرة. ويُحمَّل زر PinSay نفسه من خادمها عند كل زيارة، فيصل إليها عنوان جهاز القارئ ونوع المتصفح كما يحدث مع أي سكربت خارجي.

## بناء الموقع

تحتاج إلى Node.js 24.2 أو أحدث وpnpm.

</div>

```bash
git clone https://github.com/moamen-ui/php-docs-ar.git
cd php-docs-ar/site
pnpm install --ignore-scripts
pnpm build:pages   # writes site/out and checks every link
pnpm preview       # http://127.0.0.1:4173/php-docs-ar/
```

<div dir="rtl">

- الناتج في المجلد `site/out`، وهو مبني ليعمل من المسار `/php-docs-ar/`، ومعه فهرس البحث الذي تنشئه أداة [Pagefind](https://pagefind.app/).
- عنوان الموقع والمستودع في ملف واحد هو `site/config.mjs`. غيّره ثم أعد البناء، فيتغيّر معه كل شيء، ومنه هذا الملف.
- الصفحات المترجمة في المجلد `content`، بأسماء الملفات نفسها في مستودع التوثيق، والملف `content/documentation.md` هو القائمة الجانبية.
- لا تحتاج إلى نسخ مستودع التوثيق الأصلي إلا لتحديث الترجمة. إذا وُجد في المجلد `upstream`، تظهر الصفحة التي لم تُترجم بعد بالإنجليزية. ويجعل الأمر `pnpm build:pages --strict` البناء يفشل عند وجود أي صفحة منها.

## الترخيص

- **التوثيق وترجمته وشيفرة الموقع:** [رخصة MIT](LICENSE). النص الأصلي من Taylor Otwell والمساهمين، والتغيير هو ترجمته إلى العربية.
- **خط ثمانية (Thmanyah Sans):** ملك لـ[ثمانية](https://font.thmanyah.com/) وله ترخيصه الخاص، ونستخدمه هنا بإذن. **لا يشمله ترخيص هذا المستودع**، فلا تأخذ ملفاته من هنا، بل من موقعه الرسمي.
- Laravel علامة تجارية لمالكها، ويُستخدم الاسم هنا للدلالة على موضوع التوثيق فقط.

من إعداد مشروع [تعريب](https://github.com/moamen-ui/taareeb).

</div>

---

## In English

An **unofficial** Arabic translation of the Laravel 13.x documentation ([laravel.com/docs](https://laravel.com/docs/13.x)), published at https://moamen-ui.github.io/php-docs-ar/. It is not affiliated with or endorsed by Laravel. Laravel is a trademark of its owner; the name is used here only to say what the documentation is about.

- **Translation:** made and checked with AI tools, from commit [`e53aa7b7`](https://github.com/laravel/docs/tree/e53aa7b71f4c66be6412ee2f7c64c09819a607b6) of the documentation.
- **Terms:** technical terms stay in English in the text; general programming words are Arabic with the English in brackets at the first use in each section ([TERMS.md](TERMS.md)). The [glossary page](https://moamen-ui.github.io/php-docs-ar/docs/glossary/) gives the Arabic equivalent of each; it is our addition. The rule was applied to all pages with AI tools on 2 January 2027: every page was checked by script (code, links, terms), and 13 of the 106 changed pages were read again in full by a separate AI run.
- **Site:** written for this project; it does not use the design or the logos of laravel.com. Most screenshots are loaded from their original addresses.
- **Licence:** the original documentation is by Taylor Otwell and contributors, under the MIT licence. The translation and the site code are under the [MIT licence](LICENSE) too.
- **Typeface:** Thmanyah Sans belongs to [Thmanyah](https://font.thmanyah.com/) and has its own licence. It is used here with permission and is **not** covered by this repository's licence. Do not take the font files from here.
- **Build:** `pnpm install --ignore-scripts` and `pnpm build:pages` in `site/` (commands above). The address of the site and the repository are set in `site/config.mjs` only. The original repository is needed (in `upstream/`) only to update the translation.
- **Mistakes:** please [open an issue](https://github.com/moamen-ui/php-docs-ar/issues).
- **Feedback:** remarks from readers are received through [PinSay](https://pinsay.dev). A remark comes with its text, the page address, the chosen element, the window size, the browser, the time zone and a picture of the page; the name and email only when the reader writes them. With a bug report, the page's errors and recent request addresses come too. The PinSay button itself is loaded from its server on every visit, so it receives the reader's device address and browser type then, as with any external script.

Made by [Taareeb](https://github.com/moamen-ui/taareeb).
