import type { Language } from "@/lib/translations";

type Feature = { title: string; text: string };

export type SiteCopy = {
  hero: { title: string; lead: string; platform: string; contact: string };
  demo: { label: string; restaurant: string; note: string; dishes: [string, string, string]; order: string };
  platform: { title: string; lead: string; features: [Feature, Feature, Feature]; link: string };
  services: { title: string; all: string };
  work: { title: string; lead: string; all: string; empty: string; back: string };
  about: { title: string; text: string; link: string; philosophy: string };
  contact: { title: string; lead: string; error: string; menu: string };
  ads: { title: string; lead: string; points: [Feature, Feature, Feature]; cta: string; contact: string };
  menuPrices: string;
  footer: { about: string; follow: string };
  menu: { open: string; close: string; language: string };
};

export const siteCopy: Record<Language, SiteCopy> = {
  en: {
    hero: {
      title: "Digital menus and websites that do their job",
      lead: "Zaytoon runs an ordering platform for restaurants and builds websites for small businesses. In Arabic, English, Dutch and more.",
      platform: "See the menu platform",
      contact: "Tell us about your project",
    },
    demo: {
      label: "Example of a digital menu on a phone",
      restaurant: "Al Sidra Grill",
      note: "Table 4",
      dishes: ["Chicken shawarma", "Hummus", "Fattoush"],
      order: "View order",
    },
    platform: {
      title: "One platform for the whole restaurant",
      lead: "We built it ourselves and keep improving it with the restaurants that use it.",
      features: [
        { title: "Guests order on their phone", text: "They scan the QR code, read the menu in their own language and send the order from the table." },
        { title: "The cashier sees it right away", text: "New orders come in with a sound. Accept, prepare and complete them on one screen." },
        { title: "The owner stays in control", text: "Change prices, photos, opening hours and branches yourself. No printing, no waiting for us." },
      ],
      link: "Packages and prices",
    },
    services: { title: "What else we do", all: "All services" },
    work: {
      title: "Recent websites",
      lead: "Sites for local businesses in the Netherlands.",
      all: "All work",
      empty: "No projects in this category yet.",
      back: "Back to our work",
    },
    about: {
      title: "Why the name Zaytoon?",
      text: "Zaytoon is Arabic for olive. An olive tree grows slowly, needs little and bears fruit for generations. That is how we like to build.",
      link: "More about us",
      philosophy: "Built to last, like the olive tree",
    },
    contact: {
      title: "Tell us what you need",
      lead: "A short message is enough. We reply within 24 hours.",
      error: "Your message was not sent. Try again, or email info@zaytoon.site.",
      menu: "Contact",
    },
    ads: {
      title: "Online advertising",
      lead: "We set up and manage your campaigns on Google, Facebook and Instagram, and show you what they bring in.",
      points: [
        { title: "The right audience", text: "Ads only for people in your area who are looking for what you sell." },
        { title: "Clear numbers", text: "You see what you spent and what it brought in, without jargon." },
        { title: "Adjusted every week", text: "What works gets more budget. What does not work stops." },
      ],
      cta: "Want to start a campaign?",
      contact: "Get in touch",
    },
    menuPrices: "Packages and prices",
    footer: {
      about: "Ordering platform for restaurants and websites for small businesses.",
      follow: "Follow us",
    },
    menu: { open: "Open menu", close: "Close menu", language: "Language" },
  },
  nl: {
    hero: {
      title: "Digitale menukaarten en websites die gewoon werken",
      lead: "Zaytoon heeft een bestelplatform voor restaurants en bouwt websites voor kleine bedrijven. In het Arabisch, Engels, Nederlands en meer.",
      platform: "Bekijk het menuplatform",
      contact: "Vertel over uw project",
    },
    demo: {
      label: "Voorbeeld van een digitale menukaart op een telefoon",
      restaurant: "Al Sidra Grill",
      note: "Tafel 4",
      dishes: ["Shoarma met kip", "Hummus", "Fattoush"],
      order: "Bekijk bestelling",
    },
    platform: {
      title: "Eén platform voor het hele restaurant",
      lead: "Zelf gebouwd, en steeds beter gemaakt met de restaurants die het gebruiken.",
      features: [
        { title: "Gasten bestellen op hun telefoon", text: "Ze scannen de QR-code, lezen de kaart in hun eigen taal en bestellen vanaf hun tafel." },
        { title: "De kassa ziet het meteen", text: "Nieuwe bestellingen komen binnen met een geluid. Aannemen, bereiden en afronden op één scherm." },
        { title: "De eigenaar houdt de regie", text: "Pas zelf prijzen, foto's, openingstijden en vestigingen aan. Zonder drukwerk en zonder op ons te wachten." },
      ],
      link: "Pakketten en prijzen",
    },
    services: { title: "Wat we nog meer doen", all: "Alle diensten" },
    work: {
      title: "Recente websites",
      lead: "Sites voor lokale bedrijven in Nederland.",
      all: "Al ons werk",
      empty: "Nog geen projecten in deze categorie.",
      back: "Terug naar ons werk",
    },
    about: {
      title: "Waarom de naam Zaytoon?",
      text: "Zaytoon is Arabisch voor olijf. Een olijfboom groeit langzaam, heeft weinig nodig en draagt generaties lang vrucht. Zo bouwen wij ook graag.",
      link: "Meer over ons",
      philosophy: "Gebouwd om te blijven, net als de olijfboom",
    },
    contact: {
      title: "Vertel ons wat u nodig heeft",
      lead: "Een kort bericht is genoeg. We antwoorden binnen 24 uur.",
      error: "Uw bericht is niet verstuurd. Probeer het opnieuw of mail naar info@zaytoon.site.",
      menu: "Contact",
    },
    ads: {
      title: "Online adverteren",
      lead: "Wij zetten uw campagnes op Google, Facebook en Instagram op, beheren ze en laten zien wat ze opleveren.",
      points: [
        { title: "Het juiste publiek", text: "Alleen advertenties voor mensen in uw omgeving die zoeken wat u verkoopt." },
        { title: "Duidelijke cijfers", text: "U ziet wat u heeft uitgegeven en wat het opleverde, zonder vakjargon." },
        { title: "Elke week bijgesteld", text: "Wat werkt krijgt meer budget. Wat niet werkt, stopt." },
      ],
      cta: "Een campagne starten?",
      contact: "Neem contact op",
    },
    menuPrices: "Pakketten en prijzen",
    footer: {
      about: "Bestelplatform voor restaurants en websites voor kleine bedrijven.",
      follow: "Volg ons",
    },
    menu: { open: "Menu openen", close: "Menu sluiten", language: "Taal" },
  },
  ar: {
    hero: {
      title: "قوائم طعام رقمية ومواقع تؤدي عملها",
      lead: "زيتون منصة طلبات للمطاعم، ونصمّم أيضاً مواقع للأعمال الصغيرة. بالعربية والإنجليزية والهولندية ولغات أخرى.",
      platform: "تعرّف على منصة المنيو",
      contact: "حدّثنا عن مشروعك",
    },
    demo: {
      label: "مثال على قائمة طعام رقمية على الهاتف",
      restaurant: "مشاوي السدرة",
      note: "طاولة 4",
      dishes: ["شاورما دجاج", "حمّص", "فتّوش"],
      order: "عرض الطلب",
    },
    platform: {
      title: "منصة واحدة للمطعم كله",
      lead: "بنيناها بأنفسنا، ونطوّرها باستمرار مع المطاعم التي تستخدمها.",
      features: [
        { title: "الزبون يطلب من هاتفه", text: "يمسح رمز QR ويقرأ القائمة بلغته ويرسل طلبه من الطاولة." },
        { title: "الكاشير يراه فوراً", text: "تصل الطلبات الجديدة مع تنبيه صوتي. القبول والتحضير والإنهاء من شاشة واحدة." },
        { title: "صاحب المطعم يتحكم بكل شيء", text: "غيّر الأسعار والصور وأوقات الدوام والفروع بنفسك، دون طباعة ودون انتظارنا." },
      ],
      link: "الباقات والأسعار",
    },
    services: { title: "خدماتنا الأخرى", all: "كل الخدمات" },
    work: {
      title: "مواقع أنجزناها مؤخراً",
      lead: "مواقع لأعمال محلية في هولندا.",
      all: "كل الأعمال",
      empty: "لا توجد مشاريع في هذه الفئة بعد.",
      back: "العودة إلى أعمالنا",
    },
    about: {
      title: "لماذا اسم زيتون؟",
      text: "شجرة الزيتون تنمو ببطء وتحتاج القليل وتثمر لأجيال. هكذا نحب أن نبني.",
      link: "المزيد عنّا",
      philosophy: "نبني ليدوم، مثل شجرة الزيتون",
    },
    contact: {
      title: "أخبرنا بما تحتاجه",
      lead: "تكفي رسالة قصيرة. نرد خلال 24 ساعة.",
      error: "لم تُرسل رسالتك. حاول مرة أخرى أو راسلنا على info@zaytoon.site.",
      menu: "تواصل معنا",
    },
    ads: {
      title: "الإعلانات الإلكترونية",
      lead: "نجهّز حملاتك على جوجل وفيسبوك وإنستغرام ونديرها، ونوضّح لك ما تحققه.",
      points: [
        { title: "الجمهور المناسب", text: "إعلانات تصل فقط لمن هم في منطقتك ويبحثون عمّا تقدّمه." },
        { title: "أرقام واضحة", text: "تعرف كم أنفقت وماذا حققت، دون مصطلحات معقدة." },
        { title: "تعديل كل أسبوع", text: "ما ينجح نزيد ميزانيته، وما لا ينجح نوقفه." },
      ],
      cta: "هل تريد بدء حملة؟",
      contact: "تواصل معنا",
    },
    menuPrices: "الباقات والأسعار",
    footer: {
      about: "منصة طلبات للمطاعم ومواقع للأعمال الصغيرة.",
      follow: "تابعنا",
    },
    menu: { open: "فتح القائمة", close: "إغلاق القائمة", language: "اللغة" },
  },
  ur: {
    hero: {
      title: "Digital menu aur websites jo apna kaam karti hain",
      lead: "Zaytoon restaurants ke liye ordering platform chalata hai aur chhote karobaron ke liye websites banata hai. Arabic, English, Dutch aur mazeed zabanon mein.",
      platform: "Menu platform dekhein",
      contact: "Apne project ke baare mein batayein",
    },
    demo: {
      label: "Phone par digital menu ki misaal",
      restaurant: "Al Sidra Grill",
      note: "Table 4",
      dishes: ["Chicken shawarma", "Hummus", "Fattoush"],
      order: "Order dekhein",
    },
    platform: {
      title: "Poore restaurant ke liye ek platform",
      lead: "Hum ne khud banaya hai aur isay istemal karne wale restaurants ke saath behtar karte rehte hain.",
      features: [
        { title: "Mehman apne phone se order karte hain", text: "QR code scan karein, apni zaban mein menu parhein aur table se order bhejein." },
        { title: "Cashier ko foran nazar aata hai", text: "Naye orders awaaz ke saath aate hain. Sab kuch ek hi screen par." },
        { title: "Malik ka mukammal control", text: "Qeematein, tasveerein, auqaat aur branches khud badlein. Na printing, na intezar." },
      ],
      link: "Packages aur qeematein",
    },
    services: { title: "Hamari doosri services", all: "Tamam services" },
    work: {
      title: "Haal hi ki websites",
      lead: "Netherlands ke maqami karobaron ke liye websites.",
      all: "Hamara tamam kaam",
      empty: "Is category mein abhi koi project nahin.",
      back: "Hamare kaam par wapas",
    },
    about: {
      title: "Zaytoon naam kyun?",
      text: "Zaytoon Arabic mein olive ko kehte hain. Zaytoon ka darakht aahista barhta hai aur naslon tak phal deta hai. Hum bhi aise hi banana pasand karte hain.",
      link: "Hamare baare mein",
      philosophy: "Zaytoon ke darakht ki tarah, der tak qaim rehne ke liye",
    },
    contact: {
      title: "Batayein aap ko kya chahiye",
      lead: "Mukhtasar paigham kaafi hai. Hum 24 ghante mein jawab dete hain.",
      error: "Aap ka paigham nahin gaya. Dobara koshish karein ya info@zaytoon.site par email karein.",
      menu: "Rabta",
    },
    ads: {
      title: "Online advertising",
      lead: "Hum Google, Facebook aur Instagram par aap ki campaigns banate aur chalate hain, aur nataij dikhate hain.",
      points: [
        { title: "Sahi log", text: "Ads sirf aap ke ilaqe ke un logon ke liye jo aap ki cheez dhoond rahe hain." },
        { title: "Saaf numbers", text: "Kitna kharch hua aur kya mila, asaan alfaaz mein." },
        { title: "Har hafte behtari", text: "Jo kaam kare us ka budget barhta hai, jo na kare wo band." },
      ],
      cta: "Campaign shuru karni hai?",
      contact: "Rabta karein",
    },
    menuPrices: "Packages aur qeematein",
    footer: {
      about: "Restaurants ke liye ordering platform aur chhote karobaron ke liye websites.",
      follow: "Follow karein",
    },
    menu: { open: "Menu kholein", close: "Menu band karein", language: "Zaban" },
  },
};
