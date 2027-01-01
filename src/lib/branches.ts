export interface BranchOverrides {
  whatsapp_number: string | null;
  latitude: number | null;
  longitude: number | null;
  delivery_pricing_type: "fixed" | "distance" | null;
  delivery_fee: number | null;
  delivery_max_distance_km: number | null;
  delivery_base_fee: number | null;
  delivery_base_distance_km: number | null;
  delivery_step_fee: number | null;
}

/** A branch as the API returns it: effective values (already falling back to the restaurant's). */
export interface Branch {
  id: number;
  name: string;
  name_en: string | null;
  name_ur: string | null;
  area: string | null;
  area_en: string | null;
  area_ur: string | null;
  whatsapp_number: string | null;
  latitude: number | null;
  longitude: number | null;
  is_main: boolean;
  is_active: boolean;
  delivery_available: boolean;
  delivery_pricing_type: "fixed" | "distance";
  delivery_fee: number;
  delivery_max_distance_km: number | null;
  delivery_base_fee: number;
  delivery_base_distance_km: number;
  delivery_step_km: number;
  delivery_step_fee: number;
  /** Only on staff endpoints: the branch's own raw settings (null = inherited). */
  overrides?: BranchOverrides;
}

export type BranchLang = "ar" | "en" | "ur";

export const toBranchLang = (lang: string | null | undefined): BranchLang =>
  lang === "ar" ? "ar" : lang === "ur" ? "ur" : "en";

export const branchName = (b: Pick<Branch, "name" | "name_en" | "name_ur">, lang: string) => {
  const l = toBranchLang(lang);
  if (l === "en") return b.name_en || b.name;
  if (l === "ur") return b.name_ur || b.name_en || b.name;
  return b.name;
};

export const branchArea = (b: Pick<Branch, "area" | "area_en" | "area_ur">, lang: string) => {
  const l = toBranchLang(lang);
  if (l === "en") return b.area_en || b.area;
  if (l === "ur") return b.area_ur || b.area_en || b.area;
  return b.area;
};

/** Zaytoon admin's WhatsApp, for the "add a branch" upsell. */
export const ZAYTOON_SUPPORT_WHATSAPP = "963940829908";
export const NEW_BRANCH_PRICE = "$50";

const STRINGS = {
  ar: {
    branches: "الفروع",
    branchesCount: (n: number) => (n === 2 ? "فرعان" : `${n} فروع`),
    manageBranches: "إدارة الفروع",
    addBranch: "إضافة فرع جديد",
    editBranch: "تعديل الفرع",
    main: "رئيسي",
    active: "نشط",
    inactive: "متوقف",
    activate: "تفعيل",
    deactivate: "إيقاف",
    edit: "تعديل",
    delete: "حذف",
    deleteConfirm: "هل أنت متأكد من حذف هذا الفرع؟",
    nameAr: "اسم الفرع (عربي)",
    nameGeneric: "اسم الفرع",
    nameEn: "اسم الفرع (English)",
    nameUr: "اسم الفرع (Urdu)",
    area: "المنطقة / العنوان",
    areaEn: "المنطقة (English)",
    areaUr: "المنطقة (Urdu)",
    whatsapp: "رقم واتساب الفرع (اختياري)",
    whatsappHint: "اتركه فارغاً لاستخدام رقم المطعم الرئيسي. أرقام فقط مع رمز الدولة، مثال: 9665xxxxxxxx",
    save: "حفظ",
    saving: "جاري الحفظ...",
    cancel: "إلغاء",
    close: "إغلاق",
    loading: "جاري التحميل...",
    loadFailed: "تعذّر تحميل الفروع",
    saveFailed: "تعذّر حفظ الفرع",
    noBranches: "لا توجد فروع بعد",
    sharedMenuNote: "المنتجات مشتركة بين جميع الفروع، ويمكنك جعل السعر أو التوفر خاصاً بفرع معيّن عند الحفظ. لكل فرع طلباته وكاشيراته وإعدادات التوصيل الخاصة به.",
    // Owner portal
    selectBranchTitle: "اختر الفرع للإدارة",
    selectBranchSubtitle: "لديك أكثر من فرع. اختر الفرع الذي تريد إدارته الآن، ويمكنك التبديل في أي وقت من أعلى لوحة التحكم.",
    currentBranch: "الفرع الحالي",
    switchBranch: "تبديل الفرع",
    yourBranch: "فرعك",
    upsellTitle: "أضف فرعاً جديداً لمطعمك",
    upsellIntro: "وسّع مطعمك بفرع جديد بنفس الحساب ونفس رابط المنيو.",
    upsellPoints: [
      "نفس الحساب ونفس رابط المنيو — يختار الزبون الفرع عند الطلب",
      "مزامنة تلقائية للمنتجات والأقسام بين كل الفروع",
      "طلبات منفصلة لكل فرع",
      "كاشيرات خاصة بكل فرع",
      "موقع ورسوم توصيل ورقم واتساب خاص بكل فرع",
    ],
    upsellPriceLabel: "رسوم إضافة الفرع",
    upsellContact: "تواصل مع زيتون عبر واتساب",
    upsellMessage: (restaurant: string) => `السلام عليكم، أرغب بإضافة فرع جديد لمطعم ${restaurant} على منيو زيتون (${NEW_BRANCH_PRICE}).`,
    cashierBranchNote: (branch: string) => `سيتم ربط هذا الكاشير بـ: ${branch}`,
    branchSettingsTitle: (branch: string) => `إعدادات التوصيل والموقع — ${branch}`,
    branchSettingsNote: "هذه الإعدادات خاصة بهذا الفرع فقط.",
    // Public menu
    chooseBranch: "اختر الفرع",
    chooseBranchSubtitle: "اختر الفرع الأقرب إليك لمتابعة الطلب",
    changeBranchConfirm: "سيتم تغيير الفرع وإعادة حساب رسوم التوصيل. هل تريد المتابعة؟",
    branchLabel: "الفرع",
    applyScopeTitle: "أين تريد تطبيق هذا التغيير؟",
    applyScopeSubtitle: "السعر وحالة التوفر يمكن أن يختلفا بين الفروع. الاسم والصورة والوصف مشتركة دائماً.",
    thisBranchOnly: (b: string) => `هذا الفرع فقط (${b})`,
    thisBranchOnlyDesc: "يتغير السعر/التوفر في هذا الفرع فقط، وتبقى الفروع الأخرى كما هي.",
    newItemThisBranchDesc: "يظهر المنتج متوفراً في هذا الفرع فقط، وغير متوفر في باقي الفروع.",
    allBranches: "كل الفروع معاً",
    allBranchesDesc: "نفس السعر والتوفر في جميع الفروع.",
    branchPriceBadge: "سعر خاص بهذا الفرع",
    branchAvailabilityBadge: "توفر خاص بهذا الفرع",
  },
  en: {
    branches: "Branches",
    branchesCount: (n: number) => `${n} branches`,
    manageBranches: "Manage Branches",
    addBranch: "Add New Branch",
    editBranch: "Edit Branch",
    main: "Main",
    active: "Active",
    inactive: "Inactive",
    activate: "Activate",
    deactivate: "Deactivate",
    edit: "Edit",
    delete: "Delete",
    deleteConfirm: "Are you sure you want to delete this branch?",
    nameAr: "Branch name (Arabic)",
    nameGeneric: "Branch name",
    nameEn: "Branch name (English)",
    nameUr: "Branch name (Urdu)",
    area: "Area / Address",
    areaEn: "Area (English)",
    areaUr: "Area (Urdu)",
    whatsapp: "Branch WhatsApp number (optional)",
    whatsappHint: "Leave empty to use the restaurant's main number. Digits only with country code, e.g. 9665xxxxxxxx",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    close: "Close",
    loading: "Loading...",
    loadFailed: "Could not load branches",
    saveFailed: "Could not save the branch",
    noBranches: "No branches yet",
    sharedMenuNote: "Products are shared across all branches; when saving you can make a price or availability specific to one branch. Each branch has its own orders, cashiers and delivery settings.",
    selectBranchTitle: "Select Branch to Manage",
    selectBranchSubtitle: "You have more than one branch. Choose the branch you want to manage now — you can switch anytime from the top of the dashboard.",
    currentBranch: "Current branch",
    switchBranch: "Switch branch",
    yourBranch: "Your branch",
    upsellTitle: "Add a new branch to your restaurant",
    upsellIntro: "Grow your restaurant with a new branch on the same account and the same menu link.",
    upsellPoints: [
      "Same account and same menu URL — customers pick the branch when ordering",
      "Products and categories sync automatically across branches",
      "Separate orders for each branch",
      "Dedicated cashiers per branch",
      "Its own location, delivery fees and WhatsApp number",
    ],
    upsellPriceLabel: "New branch fee",
    upsellContact: "Contact Zaytoon on WhatsApp",
    upsellMessage: (restaurant: string) => `Hello, I would like to add a new branch for ${restaurant} on Zaytoon Menu (${NEW_BRANCH_PRICE}).`,
    cashierBranchNote: (branch: string) => `This cashier will be assigned to: ${branch}`,
    branchSettingsTitle: (branch: string) => `Delivery & location — ${branch}`,
    branchSettingsNote: "These settings apply to this branch only.",
    chooseBranch: "Choose Branch",
    chooseBranchSubtitle: "Pick the branch closest to you to continue",
    changeBranchConfirm: "Changing the branch will recalculate the delivery fee. Continue?",
    branchLabel: "Branch",
    applyScopeTitle: "Where should this change apply?",
    applyScopeSubtitle: "Price and availability can differ per branch. Name, photo and description are always shared.",
    thisBranchOnly: (b: string) => `This branch only (${b})`,
    thisBranchOnlyDesc: "Price/availability change at this branch only; other branches stay as they are.",
    newItemThisBranchDesc: "The product is available at this branch only, and unavailable at the others.",
    allBranches: "All branches together",
    allBranchesDesc: "Same price and availability at every branch.",
    branchPriceBadge: "Branch-specific price",
    branchAvailabilityBadge: "Branch-specific availability",
  },
  ur: {
    branches: "Branches",
    branchesCount: (n: number) => `${n} branches`,
    manageBranches: "Branches ka Intezam",
    addBranch: "Nayi Branch Shamil Karein",
    editBranch: "Branch mein Tarmeem",
    main: "Markazi",
    active: "Active",
    inactive: "Inactive",
    activate: "Active Karein",
    deactivate: "Inactive Karein",
    edit: "Tarmeem",
    delete: "Delete",
    deleteConfirm: "Kya aap waqai yeh branch delete karna chahte hain?",
    nameAr: "Branch ka naam (Arabi)",
    nameGeneric: "Branch ka naam",
    nameEn: "Branch ka naam (Angrezi)",
    nameUr: "Branch ka naam (Urdu)",
    area: "Ilaqa / Pata",
    areaEn: "Ilaqa (Angrezi)",
    areaUr: "Ilaqa (Urdu)",
    whatsapp: "Branch ka WhatsApp number (ikhtiyari)",
    whatsappHint: "Restaurant ka markazi number istemal karne ke liye khali chhor dein. Sirf hindse, country code ke saath.",
    save: "Save Karein",
    saving: "Save ho raha hai...",
    cancel: "Cancel",
    close: "Band Karein",
    loading: "Load ho raha hai...",
    loadFailed: "Branches load nahi ho sakin",
    saveFailed: "Branch save nahi ho saki",
    noBranches: "Abhi koi branch nahi",
    sharedMenuNote: "Products tamam branches mein mushtarak hain; save karte waqt aap qeemat ya dastiyabi ko kisi ek branch ke liye khaas bana sakte hain. Har branch ke apne orders, cashiers aur delivery settings hain.",
    selectBranchTitle: "Intezam ke liye branch muntakhib karein",
    selectBranchSubtitle: "Aapki ek se zyada branches hain. Jis branch ka intezam karna hai usay muntakhib karein — aap dashboard ke upar se kisi bhi waqt tabdeel kar sakte hain.",
    currentBranch: "Maujooda branch",
    switchBranch: "Branch tabdeel karein",
    yourBranch: "Aapki branch",
    upsellTitle: "Apne restaurant mein nayi branch shamil karein",
    upsellIntro: "Isi account aur isi menu link ke saath nayi branch kholein.",
    upsellPoints: [
      "Ek hi account aur menu link — customer order karte waqt branch muntakhib karta hai",
      "Products aur categories tamam branches mein automatic sync",
      "Har branch ke alag orders",
      "Har branch ke apne cashiers",
      "Apni jagah, delivery fee aur WhatsApp number",
    ],
    upsellPriceLabel: "Nayi branch ki fee",
    upsellContact: "WhatsApp par Zaytoon se rabta karein",
    upsellMessage: (restaurant: string) => `Assalam-o-Alaikum, main Zaytoon Menu par ${restaurant} ke liye nayi branch shamil karna chahta hoon (${NEW_BRANCH_PRICE}).`,
    cashierBranchNote: (branch: string) => `Yeh cashier is branch se munsalik hoga: ${branch}`,
    branchSettingsTitle: (branch: string) => `Delivery aur jagah — ${branch}`,
    branchSettingsNote: "Yeh settings sirf is branch par lagoo hoti hain.",
    chooseBranch: "Branch muntakhib karein",
    chooseBranchSubtitle: "Order jari rakhne ke liye apne qareeb tareen branch muntakhib karein",
    changeBranchConfirm: "Branch tabdeel karne se delivery fee dobara shumar hogi. Jari rakhein?",
    branchLabel: "Branch",
    applyScopeTitle: "Yeh tabdeeli kahan lagoo karein?",
    applyScopeSubtitle: "Qeemat aur dastiyabi har branch mein mukhtalif ho sakti hai. Naam, tasveer aur tafseel hamesha mushtarak hain.",
    thisBranchOnly: (b: string) => `Sirf yeh branch (${b})`,
    thisBranchOnlyDesc: "Qeemat/dastiyabi sirf is branch mein badlegi; baqi branches waisi hi rahengi.",
    newItemThisBranchDesc: "Product sirf is branch mein dastiyab hoga, baqi branches mein dastiyab nahi.",
    allBranches: "Tamam branches ek saath",
    allBranchesDesc: "Har branch mein ek jaisi qeemat aur dastiyabi.",
    branchPriceBadge: "Is branch ki khaas qeemat",
    branchAvailabilityBadge: "Is branch ki khaas dastiyabi",
  },
};

export type BranchStrings = (typeof STRINGS)["en"];

export const branchT = (lang: string | null | undefined): BranchStrings => STRINGS[toBranchLang(lang)];
