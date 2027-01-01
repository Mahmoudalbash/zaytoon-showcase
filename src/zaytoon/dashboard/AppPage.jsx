"use client";
import { Fragment, useState } from "react";
import { readable } from "../data/address";
import { textOn } from "../lib/theme";
import { businessDate } from "../lib/time";
import { APP_SOURCE } from "../lib/menuApp";
import { Card, PageHead, UpgradeBox, useDash, useEnterBranch } from "./kit";
import { planHas } from "../lib/plans";
import { BillingTab } from "./BillingTab";
import { branchName } from "../lib/branches";
import { Button } from "../ui/basics";
import { SmartphoneIcon } from "../ui/icons";

export async function drawAppIcon(e, t) {
  let n = document.createElement("canvas");
  n.width = n.height = 512;
  let r = n.getContext("2d");
  ((r.fillStyle = e.bg), r.fillRect(0, 0, 512, 512));
  let o = e.photo ?? t;
  if (o) {
    let i = new Image();
    ((i.crossOrigin = "anonymous"), (i.src = readable(o)), await i.decode());
    let l = (Math.min(512 / i.naturalWidth, 512 / i.naturalHeight) * e.zoom) / 100,
      u = i.naturalWidth * l,
      c = i.naturalHeight * l;
    ((r.imageSmoothingQuality = "high"), r.drawImage(i, (512 - u) / 2, (512 - c) / 2, u, c));
  } else {
    let i = [...e.name.trim()][0] ?? "",
      l = `700 270px ${getComputedStyle(document.body).fontFamily}`;
    (await document.fonts.load(l, i).catch(() => {}),
      (r.font = l),
      (r.fillStyle = textOn(e.bg)),
      (r.textAlign = "center"));
    let u = r.measureText(i);
    r.fillText(i, 512 / 2, 512 / 2 + (u.actualBoundingBoxAscent - u.actualBoundingBoxDescent) / 2);
  }
  return n.toDataURL("image/png");
}

export function appVisits(e, t) {
  let a = businessDate(e.restaurant, t).slice(0, 7),
    n = e.visits.filter((o) => o.source === APP_SOURCE && o.date.startsWith(a)),
    r = (o) => n.reduce((i, l) => i + (l[o] ?? 0), 0);
  return {
    phones: r("phones"),
    views: r("views"),
    orders: e.orders.filter(
      (o) => o.source === APP_SOURCE && !o.deleted && o.status !== "cancelled" && o.businessDate.startsWith(a),
    ).length,
  };
}

export function AppPage() {
  let { db, tx } = useDash(),
    a = db.billing?.main ?? db.restaurant.slug;
  return planHas(db.restaurant.plan, "menuApp") ? (
    a !== db.restaurant.slug ? (
      <BranchAppNote main={a} />
    ) : (
      <BillingTab />
    )
  ) : (
    <UpgradeBox
      feature="menuApp"
      title={tx("محلّك على شاشة جوال زبونك", "Your place on their home screen")}
      text={tx(
        "الزبون بيحط المنيو على شاشة جواله، بصورتك واسمك، وبيفتحه بضغطة. بدون متجر تطبيقات.",
        "Customers put your menu on their home screen with your picture and name, and open it in one tap. No app store needed.",
      )}
    />
  );
}

export function BranchAppNote({ main }) {
  let { db, tx } = useDash(),
    n = useEnterBranch(),
    [r, o] = useState(false),
    i = db.billing?.branches.find((u) => u.slug === main),
    l = i && tx(branchName(i, "ar"), branchName(i, "en"));
  return (
    <>
      <PageHead title={tx("تطبيق المنيو", "Menu app")} help="app" />
      <Card title={tx("أيقونة وحدة لكل فروعك", "One icon for all your branches")}>
        <p className="leading-7 text-muted">
          {tx(
            "الزبون بيحمّل المطعم كله، وبيختار فرعه جوّا.",
            "Customers get the whole restaurant and pick their branch inside.",
          )}{" "}
          {l
            ? tx(`التشغيل والصورة والاسم موجودين عند «${l}».`, `The switch, picture and name are under "${l}".`)
            : tx(
                "التشغيل والصورة والاسم عند صاحب المطعم.",
                "The switch, picture and name are managed by the restaurant's owner.",
              )}
        </p>
        {l && (
          <Button
            className="mt-4 min-h-12"
            busy={r}
            onClick={async () => {
              (o(true), await n(main, "/dashboard/app"), o(false));
            }}
          >
            <SmartphoneIcon size={18} /> {tx("افتح إعدادات التطبيق", "Open the app settings")}
          </Button>
        )}
      </Card>
    </>
  );
}
