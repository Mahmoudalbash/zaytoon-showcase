"use client";
import { Money } from "../ui/basics";
import { TYPE_NAMES } from "../lib/orderTexts";

export function dayTotals(e, a) {
  let t = e.filter((i) => i.status !== "cancelled"),
    r = t.filter((i) => i.currency === a),
    n = r.reduce((i, s) => i + s.totals.total, 0),
    o = e.flatMap((i) => {
      let s = i.log.find((f) => f.from && f.by.kind !== "auto");
      return s && !i.scheduledFor ? [(s.at - i.createdAt) / 6e4] : [];
    }),
    l = new Map();
  for (let i of t.flatMap((s) => s.lines))
    l.set(i.itemId, {
      name: i.name,
      qty: (l.get(i.itemId)?.qty ?? 0) + i.qty,
    });
  return {
    count: t.length,
    sales: n,
    otherCurrency: t.length - r.length,
    average: r.length ? Math.round(n / r.length) : 0,
    cancelled: e.length - t.length,
    reply: o.length ? o.reduce((i, s) => i + s, 0) / o.length : null,
    byType: ["dine_in", "delivery", "pickup"].map((i) => ({
      type: i,
      n: t.filter((s) => s.type === i).length,
    })),
    top: [...l.values()].sort((i, s) => s.qty - i.qty).slice(0, 5),
  };
}

export function DaySummary({ orders, currency, lang, tx }) {
  let n = dayTotals(orders, currency),
    o = Math.max(1, ...n.byType.map((i) => i.n)),
    l = (i, s) => (
      <div className="rounded-2xl bg-surface-2 p-4">
        <dt className="text-sm text-muted">{i}</dt>
        <dd className="num mt-1 text-2xl font-bold">{s}</dd>
      </div>
    );
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3">
        {l(tx("المبيعات", "Sales"), <Money v={n.sales} c={currency} lang={lang} />)}
        {l(tx("الطلبات", "Orders"), n.count)}
        {l(tx("متوسط الطلب", "Average order"), <Money v={n.average} c={currency} lang={lang} />)}
        {l(
          tx("متوسط الرد", "Average reply"),
          n.reply === null ? "–" : tx(`${n.reply.toFixed(1)} د`, `${n.reply.toFixed(1)}m`),
        )}
      </dl>
      {n.otherCurrency > 0 && (
        <p className="text-sm text-alert">
          {tx(
            `${n.otherCurrency} طلبات بعملة سابقة، غير محسوبة بالمبيعات`,
            `${n.otherCurrency} orders in a previous currency are not counted in sales`,
          )}
        </p>
      )}
      <section>
        <h3 className="mb-3 font-bold">{tx("حسب النوع", "By type")}</h3>
        {n.byType.map((i) => (
          <div key={i.type} className="mb-2 grid grid-cols-[4.5rem_1fr_2rem] items-center gap-3 text-sm">
            <span>{TYPE_NAMES[i.type][lang]}</span>
            <span className="h-3 rounded-full bg-surface-2">
              <span
                className="block h-full rounded-full bg-brand"
                style={{
                  width: `${(i.n / o) * 100}%`,
                }}
              />
            </span>
            <span className="num font-bold">{i.n}</span>
          </div>
        ))}
      </section>
      {n.top.length > 0 && (
        <section>
          <h3 className="mb-2 font-bold">{tx("الأكثر مبيعاً", "Top items")}</h3>
          <ol className="divide-y divide-line">
            {n.top.map((i) => (
              <li key={i.name.en} className="flex justify-between py-2.5 text-sm">
                <span>{i.name[lang]}</span>
                <span className="num font-bold">{i.qty}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {n.cancelled > 0 && (
        <p className="text-sm text-muted">{tx(`طلبات ملغية: ${n.cancelled}`, `Cancelled orders: ${n.cancelled}`)}</p>
      )}
    </div>
  );
}
