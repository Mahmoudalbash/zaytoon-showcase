"use client";

export const topic = (e, t) => ({
  ar: e,
  en: t,
});

export const HELP_TOPICS = [
  {
    id: "menu-order",
    group: "sell",
    words: "ترتيب منيو اقسام اول صنف مبيعات زيادة ربح order arrange sales profit",
    href: "/dashboard/items",
    title: topic("كيف أرتّب المنيو حتى أبيع أكتر؟", "How do I arrange my menu to sell more?"),
    intro: topic(
      "الزبون بيقرر بسرعة، وأول شي بيشوفه هو أكتر شي بينطلب. فخلّي أول الشاشة إلك.",
      "Customers decide fast, and what they see first gets ordered most. Make the top of the screen work for you.",
    ),
    steps: [
      topic(
        "ابدأ بقسم الأكل اللي مشهور فيه، مش بالمشروبات ولا المقبلات.",
        "Start with the category you're known for, not drinks or starters.",
      ),
      topic(
        "أول 3 أصناف بكل قسم: خلّيهم الأكتر ربح إلك، مش الأرخص.",
        "Make the first 3 items in each category your most profitable, not the cheapest.",
      ),
      topic(
        "7 لـ10 أصناف بالقسم بتكفي. إذا أكتر، قسّمه قسمين حتى ما يضيع الزبون.",
        "7 to 10 items per category is enough. Split bigger ones so customers don't get lost.",
      ),
      topic(
        "حط المشروبات والحلويات بالآخر، واقترحهم بالسلة بدل ما ينتظروا الزبون يوصلهم.",
        "Put drinks and desserts last, and suggest them in the cart instead.",
      ),
      topic(
        "كل شهر شوف الأقل مبيعاً بالإحصائيات: صوّره من جديد، أو غيّر مكانه، أو شيله.",
        "Each month check your slowest items in Statistics: new photo, new place, or remove.",
      ),
    ],
  },
  {
    id: "average",
    group: "sell",
    words: "متوسط الطلب قيمة سلة زيادة احجام اضافات upsell average size extras",
    href: "/dashboard/items",
    title: topic("كيف أخلّي كل زبون يطلب بمبلغ أكبر؟", "How do I raise the value of each order?"),
    intro: topic(
      "أسهل من إنك تجيب زبون جديد: إنك تبيع أكتر شوي للي وصل عندك.",
      "Selling a little more to someone already ordering is easier than finding a new customer.",
    ),
    steps: [
      topic(
        "أضف أحجام: صغير ووسط وكبير. كتار بيختاروا الوسط، فسعّره منيح.",
        "Offer small, medium and large. Many people pick the middle one, so price it well.",
      ),
      topic(
        "اكتب تحت كل حجم لكم شخص بيكفي، وحط صورته. الزبون بيكبّر الطلب لما يفهم الفرق.",
        "Write how many each size serves and add its photo. People size up when they see the difference.",
      ),
      topic("أضف إضافات بسعر صغير: جبنة، صوص، خبز زيادة.", "Add small paid extras: cheese, sauce, more bread."),
      topic(
        'بكل صنف رئيسي حط مشروب وجانبي بـ"أصناف مقترحة معه".',
        'On every main item set a drink and a side under "Suggested with it".',
      ),
      topic(
        "اعمل كومبو لأكتر صنف مبيعاً، والتوفير بين 10% و15%.",
        "Build a combo around your best seller, saving 10% to 15%.",
      ),
    ],
  },
  {
    id: "desc",
    group: "sell",
    words: "وصف كتابة صنف كلمات description write words",
    href: "/dashboard/items",
    title: topic("كيف أكتب وصف بيشهّي؟", "How do I write a description that sells?"),
    intro: topic(
      "سطر واحد بيكفي: شو فيه، وكيف معمول، وشو بيميّزه.",
      "One line is enough: what's in it, how it's made and what makes it special.",
    ),
    steps: [
      topic(
        'بدل "شاورما دجاج" اكتب: "دجاج متبّل على السيخ، توم ومخلل، بخبز صاج طازة".',
        'Instead of "Chicken shawarma" write "Marinated chicken off the spit, garlic and pickles in fresh saj bread".',
      ),
      topic(
        "اذكر الوزن أو لكم شخص. هاد أكتر سؤال بيوقّف الطلب.",
        "Mention the weight or how many it serves. That question stops many orders.",
      ),
      topic(
        "نبّه على الحار والمكسرات، بتخفف الإلغاء والشكاوي.",
        "Flag spicy items and nuts to avoid complaints and cancellations.",
      ),
      topic(
        'لا تكتب "الأطيب بالعالم". التفاصيل الحقيقية بتقنع أكتر.',
        'Skip "best in the world". Real details convince more.',
      ),
    ],
  },
  {
    id: "repeat",
    group: "sell",
    words: "رجوع زبون ولاء تكرار كوبون هادي repeat return quiet day",
    href: "/dashboard/stats",
    title: topic("كيف أخلّي الزبون يرجع يطلب؟", "How do I bring customers back?"),
    intro: topic("الزبون اللي بيرجع ما بيكلّفك إعلان.", "A returning customer costs you no advertising."),
    steps: [
      topic(
        "حط ورقة صغيرة بكل كيس فيها رمز المنيو وكوبون للطلب الجاي.",
        "Put a small card in every bag with your menu code and a coupon for next time.",
      ),
      topic(
        "من الإحصائيات اعرف أهدى يوم عندك، واعمل كوبون لهاليوم بس.",
        "Find your quietest day in Statistics and make a coupon just for it.",
      ),
      topic(
        "شغّل برنامج الولاء، وخلّي أول مكافأة قريبة حتى يحس فيها.",
        "Turn on loyalty and keep the first reward close, so it feels reachable.",
      ),
      topic(
        "حط رابط المنيو بالبايو بكل حساباتك، حتى يلاقيك بثواني.",
        "Put your menu link in the bio of every account so they find you in seconds.",
      ),
    ],
  },
  {
    id: "items",
    group: "use",
    words: "اضافة اكل سعر صورة قسم combo photo price category",
    href: "/dashboard/items",
    title: topic("كيف أضيف صنف وأرتّب المنيو؟", "How do I add an item and arrange the menu?"),
    intro: topic(
      "القسم متل «مشاوي»، والصنف متل «شيش طاووق» جواته. ضيف 5 أصناف على الأقل ليبيّن المنيو كامل.",
      'A category is like "Grills" and an item like "Shish tawook" goes inside it. Add at least 5 items so the menu looks complete.',
    ),
    steps: [
      topic(
        'من صفحة الأصناف اضغط "صنف جديد"، واكتب الاسم والسعر. هدول بس الإجباريين.',
        'On the Items page press "New item", then type a name and price. Those are the only required fields.',
      ),
      topic(
        'اختر قسمه. بدك قسم تاني متل مشروبات؟ من "الأقسام" اضغط "قسم جديد".',
        'Choose its category. Need another, like Drinks? In "Categories" press "New category".',
      ),
      topic(
        'عنده أحجام؟ من "أحجام وخيارات" اضغط "صغير، وسط، كبير". وفيك تحط لكل خيار صورة ووصف وسعرات.',
        'Has sizes? Under "Sizes and choices" press "Small, medium, large". Each choice can have a photo, a description and calories.',
      ),
      topic(
        'بدك الصنف يبيّن بـ"الأكثر طلباً" كمان؟ من "بيّنه بأقسام تانية كمان" اختر القسم. سعره بيضل واحد بكل مكان.',
        'Want it under "Popular" too? Use "Show it in other categories too". It keeps one price everywhere.',
      ),
      topic(
        "اسحب النقاط الست جنب الصنف حتى ترتّبه. الزبون بيشوف نفس الترتيب.",
        "Drag the six dots beside an item to move it. Customers see the same order.",
      ),
      topic("نفد صنف؟ طفّي الزر جنبه بدل ما تحذفه.", "Sold out? Use the switch beside it instead of deleting."),
    ],
  },
  {
    id: "prices",
    group: "use",
    words: "اسعار رفع تخفيض نسبة بالمية زيادة غلاء دولار جماعي bulk price percent raise lower",
    href: "/dashboard/items?prices=1",
    title: topic("كيف أغيّر أسعار كذا صنف سوا؟", "How do I change many prices at once?"),
    intro: topic(
      "بدل ما تفتح كل صنف لحاله، ارفعهم أو خفّضهم بضغطة وحدة.",
      "Raise or lower them in one go instead of opening each item.",
    ),
    steps: [
      topic(
        'من صفحة الأصناف اضغط "عدّل الأسعار"، واختر كل الأصناف أو قسم كامل أو أصناف محددة.',
        'On the Items page press "Change prices", then tick everything, a whole category or single items.',
      ),
      topic(
        "اختر رفع أو تخفيض، بنسبة أو بمبلغ. وفيك تقرّب السعر حتى يطلع رقم مرتب.",
        "Choose raise or lower, by percent or amount. You can round prices so they look tidy.",
      ),
      topic(
        "شوف السعر القديم والجديد جنب كل صنف قبل ما تحفظ.",
        "Check the old and new price beside each item before saving.",
      ),
      topic(
        'غلطت؟ اضغط "تراجع" بعد الحفظ فوراً. الطلبات القديمة ما بتتغيّر.',
        `Made a mistake? Press "Undo" right after saving. Past orders don't change.`,
      ),
    ],
  },
  {
    id: "social",
    group: "use",
    words: "سوشيال انستغرام تيك توك سناب فيسبوك حساب رابط ايقونة social instagram tiktok snapchat facebook links",
    href: "/dashboard/settings?tab=general&open=social",
    title: topic("كيف أحط حساباتي على المنيو؟", "How do I add my social accounts to the menu?"),
    intro: topic(
      "الزبون بيشوف أيقونات حساباتك تحت اسم محلّك وبآخر المنيو.",
      "Customers see your account icons under your name and at the end of the menu.",
    ),
    steps: [
      topic(
        'من الإعدادات، «معلومات المطعم»، افتح "حساباتك على السوشيال".',
        'In Settings, Restaurant, open "Your social accounts".',
      ),
      topic(
        "اكتب اسم الحساب بس، متل @yourplace، أو الصق رابطه.",
        "Type just the account name, like @yourplace, or paste its link.",
      ),
      topic(
        "احفظ، وجرّب كل أيقونة من المنيو. الخانة الفاضية ما بتبيّن.",
        "Save, then try each icon on the menu. Empty ones stay hidden.",
      ),
    ],
  },
  {
    id: "orders",
    group: "use",
    words: "متابعة حذف استرجاع كاشير الغاء status delete restore",
    href: "/dashboard/orders",
    feature: "ordersPage",
    title: topic("كيف أتابع الطلبات وألاقي طلب قديم؟", "How do I follow orders and find an old one?"),
    intro: topic("الصفحة بتفتح دايماً على يوم العمل الحالي.", "The page always opens on the current business day."),
    steps: [
      topic(
        "اضغط على أي طلب لتشوف أصنافه وعنوانه وسجل حالاته.",
        "Tap an order for its items, address and status history.",
      ),
      topic(
        "من زر «اليوم» فوق اختر أمس أو الشهر الماضي، لحد شهرين.",
        'Use the "Today" button to pick yesterday, last month and more, up to two months.',
      ),
      topic("ابحث بالرقم أو الاسم أو الجوال.", "Search by number, name or phone."),
      topic(
        'الحذف للمالك بس، وفيك ترجّع الطلب خلال 30 يوم من "المحذوفة".',
        'Only the owner can delete, and orders can be restored for 30 days from "Deleted".',
      ),
    ],
  },
  {
    id: "hours",
    group: "use",
    words: "شفت دوام رمضان عيد اغلاق وقت shift closed open time",
    href: "/dashboard/settings?tab=hours",
    title: topic("كيف أضبط ساعات العمل؟", "How do I set my opening hours?"),
    intro: topic(
      "كل شي مربوط بهالساعات: الطلب، يوم الكاشير، والإحصائيات.",
      "Ordering, the cashier's day and your statistics all depend on them.",
    ),
    steps: [
      topic(
        'من الإعدادات افتح "ساعات العمل"، واختر "نفس الدوام كل يوم" أو "كل يوم لحاله".',
        'Open "Opening hours" in Settings and choose "Same every day" or "Different days".',
      ),
      topic(
        'بتسكّر الظهر وبترجع العصر؟ اضغط "فترة تانية". مثلاً 5:30 الصبح لـ12:30 الظهر، و4:30 العصر لـ1:00 بالليل.',
        'Close at noon and reopen later? Press "Another shift". For example 5:30 AM to 12:30 PM, then 4:30 PM to 1:00 AM.',
      ),
      topic(
        "جنب كل وقت إغلاق مكتوبة مدة الدوام، فبتعرف فوراً إذا اخترت الليل بدل الظهر.",
        "Each closing time shows the length, so you notice at once if you picked midnight instead of noon.",
      ),
      topic(
        "انزحمت؟ أوقف الاستلام مؤقتاً من نفس الصفحة، وبيضل المنيو للتصفح.",
        "Too busy? Pause ordering from the same page. The menu stays browsable.",
      ),
    ],
  },
  {
    id: "design",
    group: "use",
    words: "لون ثيم شعار غلاف خط theme color logo translate ترجمة",
    href: "/dashboard/menu",
    title: topic("كيف أغيّر ألوان المنيو وأترجمه؟", "How do I change the colours and translate my menu?"),
    intro: topic("كل تعديل بيظهر بالمعاينة قبل ما تحفظ.", "Every change shows in the preview before you save."),
    steps: [
      topic(
        "اختر لوحة جاهزة تناسب نوع محلّك، أو حدّد ألوانك من الفضية وطالع.",
        "Pick a ready theme for your kind of place, or set your own colours from Silver up.",
      ),
      topic(
        'ارفع شعارك واضغط "استخرج الألوان من شعاري"، وبيطلعلك طقم كامل: خلفية ونص وأزرار.',
        'Upload your logo and press "Take colours from my logo" for a full set: background, text and buttons.',
      ),
      topic('إذا لونين ما ركبوا مع بعض، اضغط "عدّل الألوان".', 'If two colours clash, press "Fix colours".'),
      topic(
        'من "الترجمة" اختر اللغة وكمّل النصوص الناقصة وحدة وحدة.',
        'In "Translation", choose a language and fill in missing texts one by one.',
      ),
      topic('اضغط "حفظ ونشر" حتى يشوفها الزبون.', 'Press "Save & publish" to show it to customers.'),
    ],
  },
  {
    id: "qr",
    group: "use",
    words: "باركود طاولة طباعة pdf print table code",
    href: "/dashboard/qr",
    title: topic("كيف أطبع رمز QR للطاولات؟", "How do I print QR codes for tables?"),
    intro: topic(
      "رمز كل طاولة بيعرف رقمها، فالزبون ما بيكتبه.",
      "Each table's code knows its number, so customers don't type it.",
    ),
    steps: [
      topic(
        "تأكد من عدد الطاولات بالإعدادات، «الطلبات والتوصيل».",
        "Check the number of tables in Settings, Orders & delivery.",
      ),
      topic(
        'من صفحة «الرابط ورمز QR» اضغط "اطبع كل الطاولات" واختر الطابعة أو "حفظ PDF".',
        'On the QR page press "Print all tables" and choose a printer or "Save as PDF".',
      ),
      topic("جرّب مسح كل رمز بجوالك قبل ما تلزقه.", "Scan every code with your phone before sticking it down."),
    ],
  },
  {
    id: "app",
    group: "use",
    words: "تطبيق ايقونة تحميل تنزيل جوال ايفون اندرويد شاشة رئيسية app icon install home screen iphone android",
    href: "/dashboard/app",
    feature: "menuApp",
    title: topic("كيف الزبون بيحمّل المنيو على جواله؟", "How do customers get the menu on their phone?"),
    intro: topic(
      "أيقونة بصورتك واسمك بين تطبيقاته، وبتفتح المنيو بضغطة. بدون متجر آبل ولا جوجل.",
      "An icon with your picture and name sits among their apps and opens your menu in one tap. No app store involved.",
    ),
    steps: [
      topic(
        "من «تطبيق المنيو» ارفع صورة مربعة، أو خلّيها على شعارك، واكتب اسم قصير.",
        "In Menu app, upload a square picture or keep your logo, and type a short name.",
      ),
      topic(
        'اختر إيمتى بتطلع الرسالة، وشغّل الزر، واضغط "حفظ ونشر".',
        'Choose when the message shows, turn the switch on and press "Save & publish".',
      ),
      topic(
        'بالأندرويد الزبون بيضغط "حمّله" وبعدها "تثبيت". وبالآيفون بيطلعله شرح من 3 خطوات، لأن آبل ما بتسمح بزر مباشر.',
        `On Android they tap "Get it", then "Install". On iPhone they see 3 short steps, because Apple doesn't allow a direct button.`,
      ),
      topic(
        "الأيقونة ما بتعرف رقم الطاولة. الزبون اللي بالمحل بيمسح رمز طاولته متل العادة.",
        "The icon doesn't know a table number. Guests at the restaurant scan their table code as usual.",
      ),
      topic(
        "غيّرت الصورة؟ اللي حمّله على الآيفون لازم يمسح الأيقونة ويضيفها من جديد حتى يشوفها.",
        "Changed the picture? iPhone users need to remove the icon and add it again to see it.",
      ),
    ],
  },
  {
    id: "cashiers",
    group: "use",
    words: "موظف حساب صلاحيات صوت staff account sound",
    href: "/dashboard/cashiers",
    feature: "cashiers",
    title: topic("كيف أجهّز شاشة الكاشير؟", "How do I set up the cashier screen?"),
    intro: topic("تابلت أو جوال أو حاسوب، كله ماشي.", "Any tablet, phone or computer works."),
    steps: [
      topic("أضف حساب باسم كل كاشير.", "Add an account for each cashier."),
      topic(
        "افتح شاشة الكاشير واضغط أي مكان أول الشفت، حتى يسمح المتصفح بالصوت.",
        "Open the cashier screen and tap anywhere at the start of a shift so the browser allows sound.",
      ),
      topic(
        "الرنّة بتبلش ناعمة وبتعلى لحين ما ينفتح الطلب. النغمة ومستوى الصوت من الإعدادات، «التنبيهات والصوت».",
        "The ring starts soft and gets louder until the order is opened. Choose the tone and volume in Settings, Alerts & sound.",
      ),
      topic(
        "خلّي الجهاز على الشحن. الشاشة ما بتطفي طول ما الصوت شغّال.",
        "Keep the device charging. The screen stays awake while sound is on.",
      ),
      topic(
        "تابع سرعة كل واحد من الإحصائيات، تبويب أداء الكاشير.",
        "Follow each person's speed in Statistics, Cashiers.",
      ),
    ],
  },
  {
    id: "stats",
    group: "use",
    words: "تقرير مبيعات زيارات تصدير اكسل csv report export visits",
    href: "/dashboard/stats",
    title: topic("كيف أقرأ الإحصائيات؟", "How do I read my statistics?"),
    intro: topic(
      "كل طلب بينحسب مبيعة من لحظة وصوله، ما عدا الملغي والمحذوف.",
      "Every order counts as a sale when it arrives, except cancelled and deleted ones.",
    ),
    steps: [
      topic(
        '"اليوم" يعني يوم العمل: من أول شفت لآخر شفت، مش من نص الليل.',
        '"Today" is the business day, from first to last shift, not midnight.',
      ),
      topic(
        "بتبويب المصادر بتعرف كل منصة ومشهور كم جاب.",
        "The Sources tab shows what each platform and influencer brought.",
      ),
      topic(
        '"مُسلَّم تقديري" يعني طلب ما حدا سكّره، فانغلق لحاله بعد المهلة.',
        '"Estimated delivered" means nobody closed the order, so it closed itself.',
      ),
      topic("زر CSV بينزّل ملف بيفتح بإكسل بالعربي.", "The CSV button downloads a file that opens in Excel."),
    ],
  },
  {
    id: "settings",
    group: "use",
    words: "عملة ضريبة توصيل رسوم لغة currency tax delivery fee language",
    href: "/dashboard/settings",
    title: topic("كيف أغيّر العملة والضريبة والتوصيل؟", "How do I change currency, tax and delivery?"),
    intro: topic("كل إعداد بمكان واحد بس.", "Every setting lives in one place."),
    steps: [
      topic(
        "العملة من الإعدادات، «العملة واللغات». الأسعار ما بتتحول، بيتغير الرمز بس.",
        "Currency is in Settings, Currency & languages. Prices aren't converted, only the symbol changes.",
      ),
      topic("الطلبات القديمة بتضل بعملتها.", "Past orders keep their currency."),
      topic("رسوم التوصيل والضريبة من «الطلبات والتوصيل».", "Delivery fee and tax are in Orders & delivery."),
    ],
  },
  {
    id: "distance",
    group: "use",
    words: "مسافة منطقة خريطة موقع كيلو توصيل distance zone map km",
    href: "/dashboard/settings?tab=orders",
    feature: "distanceDelivery",
    title: topic("كيف أحسب التوصيل حسب المسافة؟", "How do I charge delivery by distance?"),
    intro: topic(
      "كل ما بعد الزبون، بتزيد الرسوم متل ما بتحدد إنت.",
      "The further the customer, the higher the fee, exactly as you set it.",
    ),
    steps: [
      topic(
        'من الإعدادات، «الطلبات والتوصيل»، اختر "حسب المسافة" وحدّد موقع مطعمك.',
        `In Settings, Orders & delivery, choose "By distance" and set your restaurant's location.`,
      ),
      topic(
        "حط السعر الأساسي ولحد كم كيلو بيغطي، مثلاً 5 لأول 5 كم.",
        "Set the base price and how many km it covers, for example 5 for the first 5 km.",
      ),
      topic(
        "حدّد زيادة كل كيلو بعدها. أي جزء من كيلو بينحسب كيلو كامل، وكل الأسعار أرقام صحيحة.",
        "Set the amount added per km after that. Part of a km counts as a full km, and all prices are whole numbers.",
      ),
      topic(
        "بالطلب الهاتفي، الكاشير بيكتب كم كيلو بيبعد الزبون.",
        "For phone orders the cashier types how many km away the customer is.",
      ),
    ],
  },
  {
    id: "types",
    group: "use",
    words: "محلي توصيل استلام ايقاف مؤقت الغاء dine-in delivery pickup pause off",
    href: "/dashboard",
    title: topic("كيف ألغي التوصيل أو المحلي؟", "How do I turn off delivery or dine-in?"),
    intro: topic(
      "الإلغاء النهائي للمالك، والإيقاف المؤقت للكاشير.",
      "Only the owner can turn a type off. Cashiers can pause it.",
    ),
    steps: [
      topic(
        "من الرئيسية، عند «شو بتستقبل هلق؟»، اضغط على النوع اللي ما بدك ياه. بيختفي اسمه من المنيو والكاشير فوراً.",
        "On Home, tap the type you don't offer. It disappears from the menu and cashier right away.",
      ),
      topic(
        'الكاشير بيقدر يوقف نوع نص ساعة أو ساعة أو لآخر اليوم من زر "إيقاف مؤقت".',
        'Cashiers can pause a type for 30 minutes, an hour or the rest of the day with "Pause".',
      ),
      topic(
        "الإيقاف المؤقت بيرجع لحاله، وإنت بتشوف مين وقّفه وبتقدر ترجّعه.",
        "A pause ends on its own. You can see who paused it and resume it yourself.",
      ),
    ],
  },
  {
    id: "payment",
    group: "sell",
    words: "دفع بطاقة مدى ابل باي استرداد pay card mada apple refund moyasar",
    href: "/dashboard/settings?tab=payment",
    feature: "onlinePayment",
    title: topic("كيف بيشتغل الدفع الإلكتروني؟", "How does online payment work?"),
    intro: topic("الطلب بيوصلك بعد ما ينجح الدفع بس.", "Orders reach you only after payment succeeds."),
    steps: [
      topic(
        "بالإعدادات، «الدفع الإلكتروني»، اختر شركة الدفع. الربط شغّال هلق مع ميسر، والباقي قريباً. اعمل حساب عندهم باسم مطعمك وانسخ المفتاح السري.",
        "In Settings, Online payment, choose a company. Moyasar can be connected now, the others soon. Open an account in your restaurant's name and copy the secret key.",
      ),
      topic(
        "الصقه بالإعدادات، «الدفع الإلكتروني». منفحصه عندهم قبل ما نحفظه.",
        "Paste it in Settings, Online payment. We check it with them before saving.",
      ),
      topic(
        "عند الزبون نص ساعة ليدفع بصفحة ميسر. إذا ما كمّل، ما بيوصلك شي وسلته بتضل عنده.",
        "Customers have 30 minutes to pay on Moyasar's page. If they don't, you get nothing and they keep their cart.",
      ),
      topic(
        'لغيت طلب مدفوع؟ افتحه من صفحة الطلبات واضغط "رجّع المبلغ". بيرجع لنفس بطاقة الزبون.',
        `Cancelled a paid order? Open it in Orders and press "Refund". It goes back to the customer's card.`,
      ),
    ],
  },
  {
    id: "loyalty",
    group: "sell",
    words: "ولاء نقاط اختام مكافأة رمز loyalty points stamps reward pin",
    href: "/dashboard/loyalty",
    feature: "loyalty",
    title: topic("كيف أعمل برنامج ولاء؟", "How do I run a loyalty program?"),
    intro: topic(
      "ختم أو نقاط مع كل طلب، ومكافأة بتحددها إنت.",
      "Stamps or points with every order, and a reward you choose.",
    ),
    steps: [
      topic(
        "اختر أختام أو نقاط، وحدّد المكافأة: خصم أو صنف مجاني.",
        "Choose stamps or points, and set the reward: money off or a free item.",
      ),
      topic(
        "الزبون بينضم من المنيو برقمه ورمز من 4 أرقام، أو بيسجّله الكاشير من تفاصيل الطلب.",
        "Customers join from the menu with their number and a 4-digit PIN, or the cashier adds them from the order.",
      ),
      topic(
        "اللي بيدفع إلكترونياً بيوصله الرصيد فوراً. اللي بيدفع عند الاستلام بيوصله لما تعلّم الطلب مكتمل.",
        "Customers who pay online get their balance right away. Those paying on receipt get it when you mark the order completed.",
      ),
      topic(
        "المكافأة بتنطبق من السلة. لو انلغى الطلب، الرصيد بيرجع متل ما كان.",
        "Rewards apply in the cart. If the order is cancelled, the balance goes back.",
      ),
      topic(
        'شغّل "عروض على الواتساب"، واللي بيوافق من زباينك بتبعتله عرضك بضغطة. وفيه يطفيها أي وقت.',
        'Turn on "WhatsApp offers" and send your deals in one tap to customers who agree. They can switch it off any time.',
      ),
      topic("نسي رمزه؟ غيّره من المفتاح جنب اسمه.", "Forgot the PIN? Change it with the key next to their name."),
    ],
  },
  {
    id: "ai",
    group: "sell",
    words: "ذكاء اصطناعي وصف صورة تصوير خلفية ترجمة تلقائية ai description photo translate",
    href: "/dashboard/photos",
    title: topic("كيف أخلّي الذكاء يعدّل صور أكلي؟", "How do I let AI edit my food photos?"),
    intro: topic(
      "صوّر بجوالك عادي، وهو بيظبط الإضاءة والخلفية. الأكل نفسه ما بيتغيّر، حتى يستلم الزبون اللي شافه.",
      "Take a normal phone photo and it fixes the light and background. The food itself doesn't change, so customers get what they saw.",
    ),
    steps: [
      topic(
        'من "استوديو الصور" اختر شكل واحد لكل منيو محلّك.',
        'In "Photo studio", pick one style for your whole menu.',
      ),
      topic(
        'اضغط "صوّره" على الصنف. صوّر من قريب، بضو منيح، وخلّي الصحن كله ظاهر.',
        'Press "Take photo" on an item. Shoot up close in good light, with the whole plate in view.',
      ),
      topic(
        'قارن قبل وبعد بتحريك الخط، واضغط "استعملها". وفيك ترجّع الأصلية بأي وقت.',
        'Drag the line to compare before and after, then press "Use it". You can restore the original any time.',
      ),
      topic(
        'عندك صور من قبل؟ اختر كذا صنف وعدّلهم سوا، أو جيب صور من جوالك من "صورة من برّا المنيو".',
        'Already have photos? Select several items and edit them together, or bring photos from your phone under "A photo from outside the menu".',
      ),
      topic(
        'كل نتيجة بتطلع بتنحسب من رصيدك، والفاشلة ما بتنحسب. خلص الرصيد؟ اضغط "اطلب صور زيادة".',
        `Each result counts against your credit, failures don't. Out of credit? Press "Request more photos".`,
      ),
    ],
  },
  {
    id: "translate",
    group: "use",
    words: "ترجمة لغات تلقائي انجليزي translate languages automatic",
    href: "/dashboard/menu?tab=translation",
    feature: "aiTools",
    title: topic("كيف أترجم كل المنيو بضغطة؟", "How do I translate the whole menu at once?"),
    intro: topic(
      "كل الأصناف والأوصاف والخيارات، بكل لغاتك سوا.",
      "Every item, description and choice, in all your languages.",
    ),
    steps: [
      topic(
        "من الإعدادات، «العملة واللغات»، اختر لغات محلّك.",
        "In Settings, Currency & languages, choose your menu languages.",
      ),
      topic(
        'من شكل المنيو، تبويب الترجمة، اضغط "ترجم كل المنيو".',
        'In Menu look, Translation, press "Translate the whole menu".',
      ),
      topic(
        "راجع كل لغة، وعدّل أو شيل اللي ما بيعجبك، واحفظ.",
        "Review each language, change or untick what you don't like, and save.",
      ),
      topic(
        'شغّل "ترجم أي صنف جديد لحاله" حتى ما تفكر فيها بعدين.',
        'Turn on "Translate new items automatically" so you never have to think about it again.',
      ),
    ],
  },
  {
    id: "scheduled",
    group: "use",
    words: "موعد مجدول لاحق بكرا وقت later schedule",
    href: "/dashboard/settings?tab=orders",
    feature: "scheduledOrders",
    title: topic("كيف بيشتغل الطلب المجدول؟", "How do scheduled orders work?"),
    intro: topic(
      "الزبون بيطلب هلق وبيختار إيمتى بدو ياه، للتوصيل أو الاستلام.",
      "Customers order now and pick when they want it, for delivery or pickup.",
    ),
    steps: [
      topic(
        'من الإعدادات، «الطلبات والتوصيل»، فعّل "الطلب لوقت لاحق" وحدّد أقل وقت تحضير.',
        'In Settings, Orders & delivery, turn on "Order for later" and set the minimum prep time.',
      ),
      topic("المواعيد بتطلع لحالها من ساعات عملك.", "Times come straight from your opening hours."),
      topic(
        'الكاشير بيشوف مواعيد اليوم من زر "مجدولة"، وبيرن الجرس قبل الموعد.',
        `Cashiers see today's under "Scheduled", and the bell rings before each one.`,
      ),
      topic(
        'وإنت بتشوف كل الجايين، حتى بكرا، من الطلبات ثم "مجدولة".',
        'You see everything coming, tomorrow included, in Orders under "Scheduled".',
      ),
    ],
  },
  {
    id: "reviews",
    group: "sell",
    words: "تقييم جوجل خرائط نجوم مراجعات google maps stars reviews",
    href: "/dashboard/settings?tab=general&open=reviews",
    feature: "googleReview",
    title: topic("كيف أربط تقييمات جوجل؟", "How do I connect Google reviews?"),
    intro: topic(
      "التقييمات بترفع ظهورك بالخرائط وبتجيب زباين جدد. بتاخد دقيقتين.",
      "Reviews lift you on the map and bring new customers. It takes two minutes.",
    ),
    steps: [
      topic(
        "افتح جوجل من حساب محلّك، وابحث عن اسم المحل. بيطلعلك ملفك التجاري.",
        "Open Google signed in to your business account and search for your place. Your Business Profile appears.",
      ),
      topic(
        'اضغط "طلب مراجعات" وانسخ الرابط. بيبلّش بـ g.page.',
        'Press "Ask for reviews" and copy the link. It starts with g.page.',
      ),
      topic(
        'الصقه بالإعدادات، «معلومات المطعم»، عند "تقييم جوجل"، واحفظ.',
        'Paste it in Settings, Restaurant, under "Google reviews", and save.',
      ),
      topic(
        "خلص! بعد ما يكتمل الطلب بيطلع زر التقييم بصفحة الزبون وبرسالة الشكر.",
        "Done! Once an order is completed the button shows on the customer's page and in the thank-you message.",
      ),
      topic(
        "لا تطلب تقييم إيجابي ولا تعطي مقابله شي. هاد مخالف لسياسة جوجل.",
        "Never ask for a positive review or offer something for it. That breaks Google's rules.",
      ),
    ],
  },
  {
    id: "place",
    group: "use",
    words: "موقع خريطة مكان عنوان map location address",
    href: "/dashboard/settings?tab=general",
    title: topic("كيف أحدّد موقع محلّي؟", "How do I set my place on the map?"),
    intro: topic(
      "منه بتنحسب مسافة التوصيل، وبيعرف الزبون أقرب فرع.",
      "Delivery distance is measured from it, and customers find their nearest branch.",
    ),
    steps: [
      topic(
        'إنت بالمحل هلق؟ من الإعدادات، «معلومات المطعم»، اضغط "أنا بالمحل، خود موقعي".',
        `At the restaurant now? In Settings, Restaurant, press "I'm here, use my location".`,
      ),
      topic(
        "مش بالمحل؟ كبّر الخريطة واضغط على مكانه، أو الصق رابطه من خرائط آيفون أو جوجل.",
        "Not there? Zoom in and tap its place, or paste a link from Apple or Google Maps.",
      ),
      topic('اضغط "حفظ ونشر".', 'Press "Save & publish".'),
    ],
  },
  {
    id: "domain",
    group: "use",
    words: "دومين نطاق رابط خاص اسم موقع domain dns cname custom",
    href: "/dashboard/qr#domain",
    feature: "customDomain",
    title: topic("كيف أربط دومين خاص بمحلّي؟", "How do I connect my own domain?"),
    intro: topic(
      "الزبون بيفتح المنيو من اسمك، متل menu.sham.com. رابط زيتون القديم ورموزك المطبوعة بيضلوا شغّالين.",
      "Customers open the menu on your own name, like menu.example.com. Your Zaytoon link and printed codes keep working.",
    ),
    steps: [
      topic(
        "اشتري دومين باسمك من شركة دومينات. عادةً بحدود 10 لـ15 دولار بالسنة.",
        "Buy a domain in your name from a registrar, usually around $10 to $15 a year.",
      ),
      topic(
        'من صفحة الرابط ورمز QR، عند "دومين خاص بمحلّك"، اكتبه واحفظ.',
        'On the Link & QR code page, under "Your own domain", type it and save.',
      ),
      topic(
        "بيطلعلك سجل من 3 خانات. انسخهم والصقهم بصفحة DNS عند الشركة، أو ابعتهم لدعمها.",
        "You'll see a record with 3 fields. Paste them on your registrar's DNS page, or send them to its support.",
      ),
      topic(
        'اضغط "افحص الربط". بياخد من دقايق لكذا ساعة.',
        'Press "Check connection". It takes minutes to a few hours.',
      ),
    ],
  },
  {
    id: "coupons",
    group: "sell",
    words: "كوبون خصم مشهور اعلان رابط discount influencer ad link",
    href: "/dashboard/offers",
    feature: "coupons",
    title: topic("كوبونات المشاهير وروابط الإعلانات", "Influencer coupons and ad links"),
    intro: topic(
      "بتعرف بالضبط كل إعلان كم طلب ومبيعات جاب.",
      "Know exactly how many orders and sales each ad brought.",
    ),
    steps: [
      topic("اعمل كوبون باسم المشهور، متل SALEM10.", "Create a coupon named after the influencer, like SALEM10."),
      topic(
        "ابعتله الرابط. الخصم بينطبق لحاله لما الزبون يفتحه.",
        "Send them the link. The discount applies when a customer opens it.",
      ),
      topic(
        'للإعلانات بدون خصم استعمل "روابط الإعلانات"، رابط لكل إعلان.',
        'For ads without a discount use "Ad links", one per ad.',
      ),
      topic(
        "بعد أسبوع قارنهم بتبويب المصادر، ووقّف اللي ما عم يجيب.",
        "After a week compare them under Sources and stop the weak ones.",
      ),
    ],
  },
  {
    id: "upsell",
    group: "sell",
    words: "اضف معها اقتراح سلة متوسط suggest cart average",
    href: "/dashboard/items",
    feature: "upsell",
    title: topic('ارفع قيمة كل طلب بـ"أضف معها؟"', 'Raise every order with "Add with it?"'),
    intro: topic(
      "اقتراح صغير بالسلة بيزيد مشروب أو جانبي على الطلب.",
      "A small cart suggestion adds a drink or side to the order.",
    ),
    steps: [
      topic("افتح أكثر 5 أصناف مبيعاً من الإحصائيات.", "Find your 5 best sellers in Statistics."),
      topic('بكل واحد أضف لحد 3 "أصناف مقترحة معه".', 'Add up to 3 "Suggested with it" items to each.'),
      topic("اختر أصناف سعرها أقل من ثلث الصنف الأساسي.", "Pick items that cost less than a third of the main one."),
      topic('راقب "متوسط الطلب" بعد أسبوعين.', 'Watch "Average order" after two weeks.'),
    ],
  },
  {
    id: "combo",
    group: "sell",
    words: "وجبة عرض توفير meal bundle save",
    href: "/dashboard/items?new=combo",
    feature: "combos",
    title: topic("كومبو بيبيع لحاله", "A combo that sells itself"),
    intro: topic(
      'الزبون بيحب يشوف "وفّر"، وإنت بتبيع 3 أصناف بضغطة.',
      'Customers love seeing "Save", and you sell three items in one tap.',
    ),
    steps: [
      topic(
        "ابدأ بأكثر ساندويتش مبيعاً، وحط معه جانبي ومشروب.",
        "Start with your best-selling sandwich plus a side and a drink.",
      ),
      topic("خلّي التوفير بين 10% و15%.", "Keep the saving between 10% and 15%."),
      topic(
        "حط الخيارات الأغلى بفرق سعر بدل ما تمنعها.",
        "Offer pricier choices for a small extra instead of leaving them out.",
      ),
    ],
  },
  {
    id: "photos",
    group: "sell",
    words: "تصوير صورة جوال photo camera",
    title: topic("صوّر أكلك بجوالك متل المحترفين", "Photograph your food like a pro with your phone"),
    intro: topic("الصورة الواضحة هي أول شي بيبيع الصنف.", "A clear photo is the first thing that sells a dish."),
    steps: [
      topic("صوّر جنب شباك بالنهار، وطفّي الفلاش.", "Shoot beside a window in daylight, flash off."),
      topic("نفس الخلفية ونفس الزاوية لكل الأصناف.", "Use the same background and angle for every item."),
      topic("خلّي الصحن يعبّي ثلاثة أرباع الصورة.", "Let the plate fill three quarters of the frame."),
      topic("صوّر الأكل طازة أول ما يطلع من المطبخ.", "Shoot it fresh out of the kitchen."),
    ],
  },
  {
    id: "pixel",
    group: "sell",
    words: "ميتا تيك توك سناب بكسل اعلان حملة meta tiktok snap ads",
    href: "/dashboard/settings?tab=tracking",
    feature: "sourceStats",
    title: topic("عندي حملة إعلانية، كيف أعرف شو جابت؟", "I'm running ads. How do I see what they brought?"),
    intro: topic(
      "رابط الإعلان بيخبّرك إنت شو جاب، والبكسل بيخبّر المنصة حتى تحسّن إعلانك. استعملهم سوا.",
      "The ad link tells you what the ad brought. The pixel tells the platform, so it can improve the ad. Use both.",
    ),
    steps: [
      topic(
        'من العروض افتح "روابط الإعلانات"، واعمل رابط لكل إعلان، واختر المنصة.',
        'In Offers open "Ad links", create one link per ad and choose the platform.',
      ),
      topic("حط هالرابط بالإعلان نفسه، بخانة رابط الموقع.", "Use that link in the ad itself, as the website link."),
      topic(
        "من الإحصائيات، تبويب المصادر، بتشوف كل إعلان كم زيارة وطلب ومبيعات جاب.",
        "In Statistics, Sources, see the visits, orders and sales from each ad.",
      ),
      topic(
        "قسّم كلفة الإعلان على عدد طلباته، وبتعرف كم كلّفك كل طلب.",
        "Divide the ad's cost by its orders to know what each order cost you.",
      ),
      topic(
        "الصق معرّف البكسل بالإعدادات، «الربط والتتبع»، وبالحملة اختر هدف «الشراء» (Purchase).",
        'Paste your pixel ID in Settings, and choose "Purchase" as the campaign goal.',
      ),
    ],
  },
  {
    id: "integrations",
    group: "use",
    words: "ويب هوك webhook api ربط كاشير نظام محاسبة pos integration",
    href: "/dashboard/settings?tab=tracking",
    feature: "posApi",
    title: topic("شو الفرق بين Webhook وAPI؟", "What's the difference between a webhook and an API?"),
    intro: topic(
      "التنين لربط زيتون بنظام كاشير خارجي. قريباً، ولسا مش شغّالين.",
      "Both connect Zaytoon to an external POS. They're coming soon and don't work yet.",
    ),
    steps: [
      topic(
        "Webhook: زيتون بيبعت الطلب لنظامك أول ما يوصل، متل جرس الباب.",
        "Webhook: Zaytoon sends the order to your system as it arrives, like a doorbell.",
      ),
      topic(
        "API: نظامك بيفوت على زيتون بمفتاح، بيقرا الطلبات أو بيغيّر حالتها.",
        "API: your system enters Zaytoon with a key to read orders or change their status.",
      ),
      topic(
        'قبل ما تطلب الربط، اسأل شركة الكاشير: "بتستقبلوا طلبات من Webhook؟"',
        'Before asking for an integration, ask your POS company: "Do you accept orders by webhook?"',
      ),
      topic(
        "لحد ما يجهزوا، شاشة كاشير زيتون بتكفي لحالها على أي تابلت.",
        "Until then, Zaytoon's own cashier screen works on any tablet.",
      ),
    ],
  },
  {
    id: "email",
    group: "email",
    words: "بريد ايميل نشرة newsletter",
    title: topic("كيف تستعمل البريد الإلكتروني مع زباينك؟", "How to use email with your customers"),
    intro: topic("دليل تعليمي. زيتون ما بيبعت إيميلات عنك.", "A how-to guide. Zaytoon doesn't send emails for you."),
    steps: [
      topic(
        "اجمع العناوين بموافقة واضحة، متل بطاقة على الطاولة أو نموذج بالمحل.",
        "Collect addresses with clear consent, like a table card or an in-store form.",
      ),
      topic("ابعت مرة أو مرتين بالشهر، مش أكثر.", "Send once or twice a month, no more."),
      topic("رسالة وحدة = فكرة وحدة: صنف جديد أو كوبون.", "One email, one idea: a new dish or a coupon."),
      topic(
        "حط بكل رسالة رابط منيو محلّك مع كوبون خاص، حتى تعرف كم طلب جابت.",
        "Put a menu link with its own coupon in every email to see how many orders it brings.",
      ),
      topic("خلّي إلغاء الاشتراك سهل وواضح.", "Make unsubscribing easy and obvious."),
    ],
  },
  {
    id: "branches",
    group: "use",
    words: "فرع فروع جديد اضافة موقع تاني كلمة سر مدير branch location second manager password",
    href: "/dashboard/branches",
    title: topic("كيف بتشتغل الفروع؟", "How do branches work?"),
    intro: topic(
      "رابط ورمز QR واحد لكل الفروع. الزبون بيختار فرعه أو أقرب واحد لموقعه، وبعدها بيفتحله منيو هالفرع.",
      "One link and QR code for every branch. Customers pick a branch, or the nearest one, and then see its menu.",
    ),
    steps: [
      topic(
        "من صفحة الفروع اكتب اسم الشارع أو الحي (اسم المطعم بينكتب لحاله) والعنوان ورقمه، وحدّد مكانه بالخريطة، وابعت الطلب.",
        "On the Branches page enter the name, address and phone, set its place on the map, and send the request.",
      ),
      topic(
        'كل فرع إله اسم. اضغط "غيّر الأسماء" واكتب شارع أو حي كل واحد، والاسم الكامل بيبيّن قدامك.',
        `Every branch has a name. Press "Edit names" and type each one's street or area; the full name shows as you type.`,
      ),
      topic(
        "بعد الدفع منفعّله، وبيبلّش بنسخة كاملة من منيو محلّك. بعدها أي تعديل على فرع ما بيغيّر التاني.",
        "We activate it after payment and it starts with a full copy of your menu. After that, editing one never changes the other.",
      ),
      topic(
        'راجعه، أضف كاشيره، واضغط "افتحه للزباين".',
        'Check it, add its cashier, then press "Open it to customers".',
      ),
      topic(
        "للفرع مدير لحاله؟ حطله كلمة سر. بيدخل بنفس إيميلك وكلمة سر الفرع، وبيشوف فرعه بس.",
        "Does it have its own manager? Set a branch password. They sign in with your email and that password, and see only their branch.",
      ),
      topic(
        "اشتراك الفرع سنوي فوق سعر باقتك. إذا ما تجدد بيوقف لحين ما تجدده.",
        "A branch is a yearly subscription on top of your plan. If it isn't renewed it stops until you renew it.",
      ),
    ],
  },
  {
    id: "faq-whatsapp",
    group: "faq",
    words: "واتساب وسيط رقم رسالة whatsapp",
    title: topic("مين بيبعت رسالة الواتساب؟", "Who sends the WhatsApp message?"),
    intro: topic(
      "الزبون نفسه من رقمه لرقم مطعمك. زيتون مش وسيط، وما بيقرا محادثاتك.",
      "The customer, from their number to yours. Zaytoon isn't in the middle and never reads your chats.",
    ),
    steps: [],
  },
  {
    id: "faq-day",
    group: "faq",
    words: "رقم الطلب يبدأ منتصف الليل number reset midnight",
    title: topic("ليش رقم الطلب بيرجع #001؟", "Why does the order number restart at #001?"),
    intro: topic(
      "مع كل يوم عمل جديد، حتى يسهل على الكاشير يناديه. وطلب الساعة 1 بالليل بيكمّل ترقيم نفس اليوم.",
      "It restarts each business day so it's easy to call out. A 1 AM order continues the same day's numbers.",
    ),
    steps: [],
  },
  {
    id: "faq-downgrade",
    group: "faq",
    words: "باقة ترقية تخفيض plan upgrade downgrade",
    title: topic("إذا نزّلت الباقة، بيروحوا بياناتي؟", "If I downgrade, do I lose my data?"),
    intro: topic(
      "لأ. الميزات بتنقفل وبيضل كل شي محفوظ، وبيرجع متل ما كان لما ترقّي.",
      "No. Features lock but everything is kept, and it all comes back when you upgrade.",
    ),
    steps: [],
  },
];
