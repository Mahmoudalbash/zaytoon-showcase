"use client";
import { PLANS } from "../lib/plans";
import { longDate } from "../lib/dates";
import { placeName } from "./kit";

export function PlacesTable({ rows, data, tx, lang, short }) {
  let o = (l) => {
      let [i, ...c] = l.split(" · ");
      return [PLANS[i]?.name[lang] ?? i, ...c].join(" · ");
    },
    s = (l) => {
      let i = short
        ? tx("هالمطعم", "the restaurant")
        : placeName(data, l.slug);
      return (
        {
          signup: tx(`سجّل ${i}`, `signed up ${i}`),
          add: tx(`أضاف ${i}`, `added ${i}`),
          request: tx(`طلب الباقة ${o(l.detail)} لـ${i}`, `asked for ${o(l.detail)} for ${i}`),
          reject: tx(`شال طلب ترقية ${i}`, `dismissed ${i}'s request`),
          plan: tx(`فعّل ${o(l.detail)} لـ${i}`, `set ${i} to ${o(l.detail)}`),
          lapsed: tx(`خلص اشتراك ${i} (${o(l.detail)})`, `${i}'s ${o(l.detail)} plan ended`),
          suspend: tx(`وقّف ${i}`, `paused ${i}`),
          delete: tx(`حذف مطعم ${l.detail}`, `deleted the restaurant ${l.detail}`),
          restore: tx(`رجّع مطعم ${l.detail} بعد الحذف`, `brought back the deleted restaurant ${l.detail}`),
          erase: tx(`حذف مطعم ${l.detail} نهائياً`, `erased the restaurant ${l.detail} for good`),
          resume: tx(`رجّع ${i}`, `resumed ${i}`),
          payment: tx(`سجّل دفعة $${l.detail} من ${i}`, `recorded $${l.detail} from ${i}`),
          charge: tx(`أضاف مستحق $${l.detail} على ${i}`, `charged ${i} $${l.detail}`),
          paid: tx(`بلّغ عن دفعة $${l.detail} لـ${i}`, `reported a $${l.detail} payment for ${i}`),
          removePayment: tx(`حذف دفعة $${l.detail} لـ${i}`, `deleted a $${l.detail} payment for ${i}`),
          removeCharge: tx(`حذف مستحق $${l.detail} على ${i}`, `deleted a $${l.detail} charge for ${i}`),
          domain: l.detail
            ? tx(`حط الدومين ${l.detail} لـ${i}`, `set ${i}'s domain to ${l.detail}`)
            : tx(`شال دومين ${i}`, `removed ${i}'s domain`),
          owner: tx(`عدّل بيانات مالك ${i}`, `edited ${i}'s owner`),
          site: tx(`غيّر رابط الموقع لـ${l.detail || "–"}`, `set the site link to ${l.detail || "–"}`),
          branchRequest: tx(`طلب فرع «${l.detail}» لـ${i}`, `asked for the branch "${l.detail}" for ${i}`),
          branch: tx(`فعّل فرع «${l.detail}» لـ${i}`, `activated the branch "${l.detail}" for ${i}`),
          branchRenew: tx(`جدّد فرع «${l.detail}» لـ${i}`, `renewed the branch "${l.detail}" for ${i}`),
          photosAsk: tx(`طلب ${l.detail} صورة ذكاء لـ${i}`, `asked for ${l.detail} AI photos for ${i}`),
          photos: tx(`وافق على ${l.detail} صورة لـ${i}`, `approved ${l.detail} photos for ${i}`),
          photosReject: tx(`شال طلب ${l.detail} صورة لـ${i}`, `dismissed ${i}'s request for ${l.detail} photos`),
          photosGift: tx(`أهدى ${l.detail} صورة لـ${i}`, `gifted ${i} ${l.detail} photos`),
          aiKey:
            l.detail === "on"
              ? tx("ربط مفتاح الذكاء", "connected the AI key")
              : tx("فصل مفتاح الذكاء", "removed the AI key"),
          branchName: tx(`سمّى فروع ${i}: ${l.detail}`, `named the branches of ${i}: ${l.detail}`),
          branchOn: tx(`شغّل فرع «${l.detail}» لـ${i}`, `turned on the branch "${l.detail}" of ${i}`),
          branchOff: tx(`وقّف فرع «${l.detail}» لـ${i}`, `turned off the branch "${l.detail}" of ${i}`),
          branchKey: tx(`غيّر كلمة سر فرع ${i}`, `changed the branch password of ${i}`),
          branchLaunch: tx(`فتح فرع ${i} للزباين`, `opened ${i} to customers`),
          branchRenewAsk: tx(`طلب تجديد فرع «${l.detail}» لـ${i}`, `asked to renew the branch "${l.detail}" for ${i}`),
          branchReject: tx(`شال طلب فرع «${l.detail}» لـ${i}`, `dismissed the branch request "${l.detail}" for ${i}`),
          copyMenu: tx(`نسخ منيو «${l.detail}» لـ${i}`, `copied the menu of "${l.detail}" to ${i}`),
          expense: tx(`سجّل مصروف $${l.detail}`, `recorded a $${l.detail} expense`),
          income: tx(`سجّل دخل $${l.detail}`, `recorded $${l.detail} of other income`),
          removeExpense: tx(`حذف مصروف $${l.detail}`, `deleted an expense: $${l.detail}`),
          removeIncome: tx(`حذف دخل $${l.detail}`, `deleted other income: $${l.detail}`),
          editExpense: tx(`عدّل مصروف $${l.detail}`, `edited an expense: $${l.detail}`),
          editIncome: tx(`عدّل دخل $${l.detail}`, `edited other income: $${l.detail}`),
          editEntry: tx(`عدّل دفعة ${i}: $${l.detail}`, `edited an entry of ${i}: $${l.detail}`),
          ownerExpense: tx(`سجّل مصروف شركاء $${l.detail}`, `recorded a partners' expense: $${l.detail}`),
          editOwner: tx(`عدّل مصروف شركاء $${l.detail}`, `edited a partners' expense: $${l.detail}`),
          reserve: tx(`سجّل احتياط $${l.detail}`, `recorded a reserve of $${l.detail}`),
          invest: tx(`سجّل استثمار $${l.detail}`, `recorded an investment: $${l.detail}`),
          workAdd: tx(`أضاف عمل: ${l.detail}`, `added a project: ${l.detail}`),
          workEdit: tx(`عدّل عمل: ${l.detail}`, `edited a project: ${l.detail}`),
          workRemove: tx(`حذف عمل: ${l.detail}`, `deleted a project: ${l.detail}`),
          featureOn: tx(`حط ${i} على صفحة المنيو`, `put ${i} on the menu page`),
          featureOff: tx(`شال ${i} من صفحة المنيو`, `took ${i} off the menu page`),
          removeFund: tx(`حذف من دفاتر الشركة: $${l.detail}`, `deleted from the company's books: $${l.detail}`),
          gateway:
            l.detail === "on"
              ? tx(`ربط ميسر لـ${i}`, `connected Moyasar for ${i}`)
              : tx(`فصل ميسر عن ${i}`, `disconnected Moyasar from ${i}`),
          refund: tx(`رجّع مبلغ طلب بـ${i}`, `refunded an order at ${i}`),
          password: tx(`غيّر كلمة سر ${i}`, `reset ${i}'s password`),
          enter: tx(`دخل على لوحة ${i}`, `opened ${i}'s dashboard`),
          plans: tx("عدّل أسعار الباقات", "edited plan prices"),
          addAdmin: tx(`أضاف ${l.detail} للفريق`, `added ${l.detail} to the team`),
          removeAdmin: tx(`شال ${l.detail} من الفريق`, `removed ${l.detail} from the team`),
        }[l.action] ?? l.action
      );
    };
  return rows.length ? (
    <ul className="divide-y divide-line text-sm">
      {rows.map((l) => (
        <li key={l.id} className="py-2.5 leading-6">
          <p>
            <b>{l.by}</b> {s(l)}
          </p>
          <p className="num text-xs text-muted">{longDate(l.at, lang, true)}</p>
        </li>
      ))}
    </ul>
  ) : (
    <p className="py-4 text-sm text-muted">{tx("ما في حركات بعد", "Nothing yet")}</p>
  );
}
