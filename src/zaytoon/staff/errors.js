"use client";

export const staffError = (e, t) =>
  ({
    network: e("ما في اتصال، جرّب من جديد", "No connection, try again"),
    plan: e("برنامج الولاء مطفي أو مش ضمن باقتك", "Loyalty is off or not in your plan"),
    phone: e("رقم الجوال غير صحيح", "Check the phone number"),
    pin: e("الرمز لازم يكون 4 أرقام", "The PIN must be 4 digits"),
    member: e("ما في بطاقة بهالرقم", "No card for this number"),
    exists: e("هالرقم عنده بطاقة من قبل", "This number already has a card"),
    locked: e("مقفول 15 دقيقة بعد محاولات غلط", "Locked for 15 minutes after wrong attempts"),
    consent: e("لازم الزبون يوافق أول", "The customer has to agree first"),
    wrongpin: e("الرمز غلط", "Wrong PIN"),
  })[t] ?? e("ما قدرنا نحفظ، جرّب من جديد", "We couldn't save, try again");
