"use client";
import { FeaturedCard } from "./FeaturedCard";
import { Fragment, useState } from "react";
import { siteState } from "../data/setup";
import { AdminCard, AdminHead, Tag, adminErrors } from "./kit";
import { Button, Field, inputClass } from "../ui/basics";
import { longDate } from "../lib/dates";

export function RequestsPage({ data, act, tx, lang, say }) {
  let [o, s] = useState(data.site),
    [l, i] = useState(false),
    c = async () => {
      i(true);
      let m = await act("site", {
        url: o,
      });
      (i(false),
        m.ok && (siteState.url = o.trim().replace(/\/+$/, "").toLowerCase()),
        say(m.ok ? tx("انحفظ رابط الموقع", "Site link saved") : adminErrors(tx, m.error), !m.ok));
    },
    f = data.restaurants.filter((m) => m.domain);
  return (
    <>
      <AdminHead title={tx("إعدادات الموقع", "Site settings")} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <AdminCard
          title={tx("رابط الموقع", "Site link")}
          text={tx("كل روابط المنيو ورموز QR عند المطاعم بتنبني عليه.", "Every menu link and QR code is built on it.")}
        >
          <form
            className="space-y-3"
            onSubmit={(m) => {
              (m.preventDefault(), c());
            }}
          >
            <Field
              label={tx("الرابط", "Link")}
              hint={tx(
                "مثلاً https://menu.zaytoon.site. اتركه فاضي لحد ما تنشر الموقع",
                "For example https://menu.zaytoon.site. Leave empty until the site is live",
              )}
            >
              <input
                dir="ltr"
                value={o}
                placeholder="https://"
                onChange={(m) => s(m.target.value)}
                className={inputClass}
              />
            </Field>
            <Button type="submit" busy={l} disabled={o.trim() === data.site}>
              {tx("احفظ", "Save")}
            </Button>
          </form>
          <p className="mt-4 rounded-xl bg-alert-soft p-4 text-sm leading-6 text-alert">
            {tx(
              "لا تحطه قبل ما يشتغل الموقع عليه، ولا تغيّره بعد ما المطاعم تطبع رموزها: الرموز المطبوعة ما بتتغيّر.",
              "Don't set it before the site runs there, and don't change it after restaurants print codes: printed codes can't change.",
            )}
          </p>
        </AdminCard>
        <AdminCard title={tx("النسخ الاحتياطي", "Backups")}>
          <p className="leading-7">
            {data.backup.at ? (
              <>
                {tx("آخر نسخة", "Last backup")}
                {": "}
                <b className="num">{longDate(data.backup.at, lang, true)}</b>
                {" · "}
                <span className="num">{tx(`${data.backup.count} نسخة محفوظة`, `${data.backup.count} kept`)}</span>
              </>
            ) : (
              tx("أول نسخة بتنعمل بعد دقيقة من تشغيل السيرفر", "The first backup runs a minute after the server starts")
            )}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">
            {tx(
              "نسخة كل يوم لحالها، وبيضل آخر 14 يوم بمجلد backups على نفس الجهاز. بعد النشر لازم تنتسخ لمكان تاني كمان.",
              "One every day, keeping 14 days in the backups folder on this machine. Once live, copy them somewhere else too.",
            )}
          </p>
        </AdminCard>
        <FeaturedCard data={data} act={act} tx={tx} say={say} />
        <AdminCard title={tx("صفحات الشركة", "Company pages")}>
          <ul className="grid grid-cols-2 gap-2">
            {[
              ["/admin/clients", "الزباين", "Clients"],
              ["/admin/agents", "الوكلاء", "Agents"],
            ].map(([to, ar, en]) => (
              <li key={to}>
                <a
                  href={to}
                  className="flex min-h-11 items-center rounded-xl border border-line px-3.5 text-sm font-semibold hover:bg-surface-2"
                >
                  {tx(ar, en)}
                </a>
              </li>
            ))}
          </ul>
        </AdminCard>
        <AdminCard title={tx("دومينات المطاعم", "Restaurant domains")}>
          {f.length ? (
            <ul className="divide-y divide-line">
              {f.map((m) => (
                <li key={m.slug} className="flex items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <b className="block truncate">{m.name}</b>
                    <span dir="ltr" className="block truncate text-sm text-muted rtl:text-right">
                      {m.domain}
                    </span>
                  </span>
                  <Tag tone={m.domainState === "live" ? "good" : "warn"}>
                    {m.domainState === "live" ? tx("شغّال", "Live") : tx("مش شغّال", "Not live")}
                  </Tag>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-6 text-muted">
              {tx(
                "ما في دومينات خاصة. بتضيفها من صفحة المطعم، قسم «الرابط والدومين».",
                "No custom domains. Add them on a restaurant's page, under Link & domain.",
              )}
            </p>
          )}
        </AdminCard>
      </div>
    </>
  );
}
