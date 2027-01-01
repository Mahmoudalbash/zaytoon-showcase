"use client";
import { businessDate, dayWindow } from "../lib/time";
import { Button, Sheet, cx } from "../ui/basics";
import { activeTypes, typePausedUntil } from "../lib/payment";
import { TYPE_ICONS } from "../ui/orderParts";
import { TYPE_NAMES, clockTime } from "../lib/orderTexts";
import { staffActions } from "../data/hooks";

export function PauseSheet({ db, now, lang, tx, by, disabled, onClose }) {
  let i = db.restaurant,
    s = dayWindow(i, businessDate(i, now))?.end ?? 0,
    f = s > now ? s : now + 8 * 36e5,
    m = [
      [tx("نص ساعة", "30 min"), () => Date.now() + 18e5],
      [tx("ساعة", "1 hour"), () => Date.now() + 36e5],
      [tx("لآخر اليوم", "Rest of the day"), () => f],
    ];
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("إيقاف مؤقت", "Pause for now")}
      closeLabel={tx("إغلاق", "Close")}
      variant="side"
    >
      <div className="space-y-4 p-5">
        <p className="text-sm leading-6 text-muted">
          {tx(
            "الزبون ما بيقدر يطلب النوع الموقوف، وبيرجع لحاله لما يخلص الوقت. الطلبات الموجودة ما بتتأثر.",
            "Customers can't order a paused type, and it comes back on its own. Existing orders aren't affected.",
          )}
        </p>
        {activeTypes(i).map((h) => {
          let Icon = TYPE_ICONS[h],
            x = typePausedUntil(i, h, now);
          return (
            <section
              key={h}
              className={cx("rounded-2xl border p-4", x ? "border-alert-solid bg-alert-soft" : "border-line")}
            >
              <h3 className="flex items-center gap-2 font-bold">
                <Icon size={19} /> {TYPE_NAMES[h][lang]}{" "}
                <span className={cx("ms-auto text-sm font-semibold", x ? "text-alert" : "text-brand-ink")}>
                  {x
                    ? tx(
                        `موقوف لحد ${clockTime(x, i.timezone, lang)}`,
                        `Paused until ${clockTime(x, i.timezone, lang)}`,
                      )
                    : tx("شغّال", "On")}
                </span>
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {x ? (
                  <Button disabled={disabled} onClick={() => staffActions.pauseType(h, null)}>
                    {tx("رجّعه هلق", "Turn back on")}
                  </Button>
                ) : (
                  m.map(([C, I]) => (
                    <Button
                      key={C}
                      variant="outline"
                      disabled={disabled}
                      onClick={() => staffActions.pauseType(h, I())}
                    >
                      {C}
                    </Button>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </Sheet>
  );
}
