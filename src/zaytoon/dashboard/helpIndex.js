"use client";
import { latinDigits } from "../lib/phone";

export const words = (e, t) => ({
  ar: e,
  en: t,
});

export const SEARCH_INDEX = [
  {
    name: words("أضف صنف جديد", "Add an item"),
    where: words("الأصناف", "Items"),
    href: "/dashboard/items?new=1",
    words: "اكلة طبق سعر new item dish",
    top: true,
  },
  {
    name: words("انسخ رابط المنيو للسوشيال ميديا", "Copy the menu link for social media"),
    where: words("الرابط ورمز QR", "Link & QR"),
    href: "/dashboard/qr",
    words: "انستغرام تيك توك واتساب فيسبوك مشاركة share instagram tiktok",
    top: true,
  },
  {
    name: words("عدّل أسعار كذا صنف سوا", "Change many prices at once"),
    where: words("الأصناف", "Items"),
    href: "/dashboard/items?prices=1",
    words: "رفع تخفيض نسبة بالمية غلاء bulk percent raise",
    top: true,
  },
  {
    name: words("حساباتي على السوشيال", "My social accounts"),
    where: words("الإعدادات", "Settings"),
    href: "/dashboard/settings?tab=general&open=social",
    words: "انستغرام تيك توك سناب فيسبوك ايقونات social icons",
  },
  {
    name: words("خلّي الزباين يحمّلوا المنيو", "Let customers get your menu as an app"),
    where: words("تطبيق المنيو", "Menu app"),
    href: "/dashboard/app",
    words: "تطبيق ايقونة تحميل جوال ايفون اندرويد شاشة app icon install home screen pwa",
    top: true,
  },
  {
    name: words("نزّل رمز QR", "Download the QR code"),
    where: words("الرابط ورمز QR", "Link & QR"),
    href: "/dashboard/qr",
    words: "باركود طباعة print barcode",
    top: true,
  },
  {
    name: words("ساعات العمل", "Opening hours"),
    where: words("الإعدادات", "Settings"),
    href: "/dashboard/settings?tab=hours",
    words: "دوام شفت فتح اغلاق عطلة hours shift",
    top: true,
  },
  {
    name: words("التوصيل ورسوم الكيلومتر", "Delivery and price per km"),
    where: words("الإعدادات، الطلبات والتوصيل", "Settings, Orders & delivery"),
    href: "/dashboard/settings?tab=orders",
    words: "توصيل مسافة رسوم كيلو distance fee",
    top: true,
  },
  {
    name: words("أضف كاشير", "Add a cashier"),
    where: words("حسابات الكاشير", "Cashiers"),
    href: "/dashboard/cashiers",
    words: "موظف حساب كلمة سر ايميل staff account",
    top: true,
  },
  {
    name: words("شغّل أو ألغي محلي وتوصيل واستلام", "Turn dine-in, delivery or pickup on or off"),
    where: words("الرئيسية", "Home"),
    href: "/dashboard",
    words: "نوع الطلب ايقاف types",
  },
  {
    name: words("أضف كومبو", "Add a combo"),
    where: words("الأصناف", "Items"),
    href: "/dashboard/items?new=combo",
    words: "وجبة meal",
  },
  {
    name: words("الأصناف النافدة", "Sold-out items"),
    where: words("الأصناف", "Items"),
    href: "/dashboard/items?filter=soldout",
    words: "نفد خلص sold out",
  },
  {
    name: words("ترتيب الأقسام", "Arrange categories"),
    where: words("الأقسام", "Categories"),
    href: "/dashboard/categories",
    words: "قسم تصنيف category",
  },
  {
    name: words("ألوان المنيو والخط", "Menu colours and font"),
    where: words("شكل المنيو", "Menu look"),
    href: "/dashboard/menu?tab=look",
    words: "لون ثيم theme colour font",
  },
  {
    name: words("الشعار وصورة الغلاف", "Logo and cover photo"),
    where: words("شكل المنيو", "Menu look"),
    href: "/dashboard/menu?tab=brand",
    words: "لوغو صورة شارات logo cover badges",
  },
  {
    name: words("شكل عرض الأصناف", "Item layout"),
    where: words("شكل المنيو", "Menu look"),
    href: "/dashboard/menu?tab=layout",
    words: "مربعات قائمة grid list",
  },
  {
    name: words("استوديو الصور بالذكاء", "AI photo studio"),
    where: words("المنيو", "Menu"),
    href: "/dashboard/photos",
    words: "صورة تصوير تعديل خلفية ذكاء اصطناعي ai photo edit background",
    top: true,
  },
  {
    name: words("ترجمة المنيو", "Translate the menu"),
    where: words("شكل المنيو", "Menu look"),
    href: "/dashboard/menu?tab=translation",
    words: "لغة انجليزي translation language",
  },
  {
    name: words("رموز الطاولات", "Table codes"),
    where: words("الرابط ورمز QR", "Link & QR"),
    href: "/dashboard/qr",
    words: "طاولة table",
  },
  {
    name: words("كوبون خصم جديد", "New discount coupon"),
    where: words("العروض", "Offers"),
    href: "/dashboard/offers?new=1",
    words: "خصم عرض مشهور discount promo",
  },
  {
    name: words("روابط الإعلانات", "Ad links"),
    where: words("العروض", "Offers"),
    href: "/dashboard/offers?tab=ads",
    words: "اعلان حملة ad campaign",
  },
  {
    name: words("برنامج الولاء والنقاط", "Loyalty and points"),
    where: words("الولاء", "Loyalty"),
    href: "/dashboard/loyalty",
    words: "ختم مكافأة stamps reward",
  },
  {
    name: words("المبيعات والتقارير", "Sales and reports"),
    where: words("الإحصائيات", "Statistics"),
    href: "/dashboard/stats",
    words: "تقرير ارباح excel report",
  },
  {
    name: words("أداء الكاشير", "Cashier performance"),
    where: words("الإحصائيات", "Statistics"),
    href: "/dashboard/stats?tab=cashiers",
    words: "موظف سرعة speed",
  },
  {
    name: words("كل الطلبات", "All orders"),
    where: words("الطلبات", "Orders"),
    href: "/dashboard/orders",
    words: "طلب سجل محذوف history",
  },
  {
    name: words("اسم المطعم وعنوانه وأرقامه", "Restaurant name, address and phones"),
    where: words("الإعدادات، معلومات المطعم", "Settings, Restaurant"),
    href: "/dashboard/settings?tab=general",
    words: "هاتف واتساب phone address",
  },
  {
    name: words("تقييم جوجل", "Google reviews"),
    where: words("الإعدادات، معلومات المطعم", "Settings, Restaurant"),
    href: "/dashboard/settings?tab=general",
    words: "خرائط نجوم review maps",
  },
  {
    name: words("العملة ولغات المنيو", "Currency and menu languages"),
    where: words("الإعدادات، العملة واللغات", "Settings, Currency & languages"),
    href: "/dashboard/settings?tab=menu",
    words: "فلوس سعر عملات currency language",
  },
  {
    name: words("الضريبة", "Tax"),
    where: words("الإعدادات، الطلبات والتوصيل", "Settings, Orders & delivery"),
    href: "/dashboard/settings?tab=orders",
    words: "vat قيمة مضافة",
  },
  {
    name: words("عدد الطاولات", "Number of tables"),
    where: words("الإعدادات، الطلبات والتوصيل", "Settings, Orders & delivery"),
    href: "/dashboard/settings?tab=orders",
    words: "طاولة table",
  },
  {
    name: words("الطلب لوقت لاحق", "Order for later"),
    where: words("الإعدادات، الطلبات والتوصيل", "Settings, Orders & delivery"),
    href: "/dashboard/settings?tab=orders",
    words: "موعد جدولة schedule",
  },
  {
    name: words("الدفع الإلكتروني", "Online payment"),
    where: words("الإعدادات، الدفع", "Settings, Payment"),
    href: "/dashboard/settings?tab=payment",
    words: "بطاقة مدى card apple pay",
  },
  {
    name: words("صوت الطلب الجديد", "New-order sound"),
    where: words("الإعدادات، التنبيهات", "Settings, Alerts"),
    href: "/dashboard/settings?tab=alerts",
    words: "نغمة رنة جرس sound tone",
  },
  {
    name: words("بكسل الإعلانات و API", "Ad pixels and API"),
    where: words("الإعدادات، الربط", "Settings, Integrations"),
    href: "/dashboard/settings?tab=tracking",
    words: "ميتا سناب pixel webhook pos",
  },
  {
    name: words("الفروع، وإضافة فرع جديد", "Branches, and adding a new one"),
    where: words("الفروع", "Branches"),
    href: "/dashboard/branches",
    words: "فرع تاني موقع branch location",
  },
  {
    name: words("اشتراكي والدفعات", "My plan and payments"),
    where: words("الإعدادات", "Settings"),
    href: "/dashboard/settings?tab=billing",
    words: "باقة فاتورة تجديد دفعة billing plan invoice",
  },
  {
    name: words("حسابي وكلمة السر", "My account and password"),
    where: words("الإعدادات", "Settings"),
    href: "/dashboard/settings?tab=account",
    words: "ايميل باسورد email password",
  },
  {
    name: words("المساعدة والدعم", "Help and support"),
    where: words("المساعدة", "Help"),
    href: "/dashboard/help",
    words: "شرح سؤال مشكلة support",
  },
];

export const searchText = (e) =>
  latinDigits(e)
    .toLowerCase()
    .replace(/[\u064b-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
