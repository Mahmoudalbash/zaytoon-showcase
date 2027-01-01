"use client";
import { Fragment, useState } from "react";
import { AdminCard, AdminHead, Tag, adminErrors } from "./kit";
import { account } from "../data/account";
import { Button, Field, IconButton, Sheet, cx, inputClass } from "../ui/basics";
import { TrashIcon, UserPlusIcon } from "../ui/icons";
import { PasswordField } from "../account/AuthLayout";
import { PlacesTable } from "./RestaurantTable";

export function TeamPage({ data, act, tx, lang, say }) {
  let [o, s] = useState(false),
    [l, i] = useState({
      name: "",
      email: "",
      password: "",
    }),
    [c, f] = useState({
      current: "",
      password: "",
    }),
    [m, p] = useState(null),
    [x, T] = useState(null),
    [E, v] = useState(false),
    g = async () => {
      v(true);
      let S = await act("addAdmin", l);
      if ((v(false), !S.ok)) return p(adminErrors(tx, S.error));
      (s(false),
        i({
          name: "",
          email: "",
          password: "",
        }),
        say(tx("انضاف للفريق", "Added to the team")));
    },
    y = async () => {
      let S = await account.saveOwn({
        name: data.me.name,
        email: data.me.email,
        ...c,
      });
      (say(S.ok ? tx("تغيّرت كلمة سرك", "Password changed") : adminErrors(tx, S.error), !S.ok),
        S.ok &&
          f({
            current: "",
            password: "",
          }));
    };
  return (
    <>
      <AdminHead
        title={tx("الفريق والسجل", "Team & log")}
        text={tx("مين بيدخل على هاللوحة، وشو صار فيها.", "Who can use this panel, and what happened in it.")}
      />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <AdminCard
            title={tx("فريق زيتون", "Zaytoon team")}
            action={
              <Button
                variant="soft"
                onClick={() => {
                  (s(true), p(null));
                }}
              >
                <UserPlusIcon size={18} /> {tx("أضف شخص", "Add person")}
              </Button>
            }
          >
            <p className="mb-2 text-sm leading-6 text-muted">
              {tx(
                "كل واحد هون بيقدر يشوف كل المطاعم ويعدّلها، فضيف بس اللي بتوثق فيه.",
                "Everyone here can see and change every restaurant, so only add people you trust.",
              )}
            </p>
            <ul className="divide-y divide-line">
              {data.team.map((S) => (
                <li key={S.id} className="flex items-center gap-2 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{S.name}</p>
                    <p dir="ltr" className="truncate text-sm text-muted rtl:text-right">
                      {S.email}
                    </p>
                  </div>
                  {S.id === data.me.id ? (
                    <Tag>{tx("إنت", "You")}</Tag>
                  ) : x === S.id ? (
                    <>
                      <Button
                        className="bg-danger text-surface"
                        onClick={async () => {
                          let w = await act("removeAdmin", {
                            id: S.id,
                          });
                          (T(null), say(w.ok ? tx("انشال من الفريق", "Removed") : adminErrors(tx, w.error), !w.ok));
                        }}
                      >
                        {tx("أكّد", "Confirm")}
                      </Button>
                      <Button variant="ghost" onClick={() => T(null)}>
                        {tx("لأ", "No")}
                      </Button>
                    </>
                  ) : (
                    <IconButton
                      label={`${tx("شيل", "Remove")} ${S.name}`}
                      onClick={() => T(S.id)}
                      className="text-muted hover:text-danger"
                    >
                      <TrashIcon size={18} />
                    </IconButton>
                  )}
                </li>
              ))}
            </ul>
          </AdminCard>
          <AdminCard title={tx("كلمة سرّي", "My password")}>
            <form
              className="space-y-3"
              onSubmit={(S) => {
                (S.preventDefault(), y());
              }}
            >
              <Field label={tx("الحالية", "Current")}>
                <PasswordField
                  tx={tx}
                  autoComplete="current-password"
                  value={c.current}
                  onChange={(S) =>
                    f({
                      ...c,
                      current: S,
                    })
                  }
                />
              </Field>
              <Field label={tx("الجديدة", "New")}>
                <PasswordField
                  tx={tx}
                  autoComplete="new-password"
                  value={c.password}
                  onChange={(S) =>
                    f({
                      ...c,
                      password: S,
                    })
                  }
                />
              </Field>
              <Button type="submit" disabled={!c.current || c.password.length < 8}>
                {tx("غيّرها", "Change it")}
              </Button>
            </form>
          </AdminCard>
        </div>
        <AdminCard title={tx("سجل العمليات", "Activity log")}>
          <PlacesTable rows={data.audit} data={data} tx={tx} lang={lang} />
        </AdminCard>
        <Sheet
          open={o}
          onClose={() => s(false)}
          title={tx("شخص جديد بالفريق", "New team member")}
          closeLabel={tx("إغلاق", "Close")}
          footer={
            <>
              {m && (
                <p role="alert" className="mb-3 text-sm font-semibold text-danger">
                  {m}
                </p>
              )}
              <Button className="w-full" busy={E} onClick={g}>
                {tx("أضف", "Add")}
              </Button>
            </>
          }
        >
          <div className="space-y-4 p-5">
            <Field label={tx("الاسم", "Name")}>
              <input
                value={l.name}
                onChange={(S) => {
                  (i({
                    ...l,
                    name: S.target.value,
                  }),
                    p(null));
                }}
                className={inputClass}
              />
            </Field>
            <Field label={tx("الإيميل", "Email")}>
              <input
                type="email"
                dir="ltr"
                autoComplete="off"
                value={l.email}
                onChange={(S) => {
                  (i({
                    ...l,
                    email: S.target.value,
                  }),
                    p(null));
                }}
                className={cx(inputClass, "rtl:text-right")}
              />
            </Field>
            <Field label={tx("كلمة السر", "Password")} hint={tx(`${8} أحرف على الأقل`, `At least ${8} characters`)}>
              <PasswordField
                tx={tx}
                autoComplete="new-password"
                value={l.password}
                onChange={(S) => {
                  (i({
                    ...l,
                    password: S,
                  }),
                    p(null));
                }}
              />
            </Field>
          </div>
        </Sheet>
      </div>
    </>
  );
}
