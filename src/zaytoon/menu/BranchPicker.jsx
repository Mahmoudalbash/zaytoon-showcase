"use client";
import dynamic from "next/dynamic";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { replaceUrl } from "../lib/nav";
import { FirstState, useMenu, useNow } from "../data/hooks";
import { branchPlace } from "../lib/branches";
import { useMenuLanguage, usePref } from "../ui/preferences";
import { LanguagePicker, MenuClosed, MenuPage, MenuSkeleton } from "./MenuPage";
import { isRtl, pickText } from "../lib/languages";
import { Themed, themeOf } from "../ui/social";
import { customerText } from "../texts/customer";
import { distanceKm } from "../lib/distance";
import { ChevronLeftIcon, ChevronRightIcon, LocateFixedIcon, MapPinIcon } from "../ui/icons";
import { Avatar, PlaceLogo } from "../ui/Logo";
import { Button, ThemeToggle, cx } from "../ui/basics";
import { countryOf } from "../lib/countries";
import { clockTime, fill, timeWithDay } from "../lib/orderTexts";

export const LazyMapView = dynamic(() => import("../ui/MapView").then((e) => e.MapView), {
  ssr: false,
});

export const rememberBranch = (e) => {
  let t = new URL(window.location.href);
  (e ? t.searchParams.set("branch", e) : t.searchParams.delete("branch"), replaceUrl(t));
};

export function MenuEntry({ seed, ...t }) {
  return (
    <FirstState value={seed}>
      <MenuOrBranches {...t} />
    </FirstState>
  );
}

export function MenuOrBranches({ slug, branches, params }) {
  let n = useRouter(),
    r = branches.find((y) => y.main)?.slug ?? slug,
    o = (y) => (y && branches.some((S) => S.slug === y) ? y : null),
    i = `zaytoon-branch-${r}`,
    l = branchPlace(slug, branches, params),
    [u, c] = useState(l ?? undefined),
    [, f] = usePref(i, null);
  useEffect(() => {
    if (u !== undefined) return;
    let y = null;
    try {
      y = sessionStorage.getItem(i);
    } catch {}
    c(o(y));
  }, []);
  let m = (y) => {
      try {
        sessionStorage.setItem(i, y);
      } catch {}
      (f(y), rememberBranch(y), scrollTo(0, 0), c(y));
    },
    p = () => {
      try {
        sessionStorage.removeItem(i);
      } catch {}
      if (slug !== r) return n.push(`/menu/${r}/`);
      (rememberBranch(null), scrollTo(0, 0), c(null));
    };
  return u === undefined ? (
    <MenuSkeleton />
  ) : u === null ? (
    <BranchPickerPage slug={r} branches={branches} onPick={m} />
  ) : (
    <MenuPage
      key={u}
      slug={u}
      params={params}
      onChangeBranch={branches.length > 1 && !params.preview ? p : undefined}
    />
  );
}

export function differentText(e, t, a, n) {
  let r = pickText(e, a),
    o = pickText(t, a);
  return r === o ? n : r.startsWith(o) ? r.slice(o.length).replace(/^[\s\-–|،,:]+/, "") || n : r;
}

export function BranchPickerPage({ slug, branches, onPick }) {
  let { db, status } = useMenu(slug);
  return status === "missing" || status === "suspended" ? (
    <MenuClosed stopped={status === "suspended"} />
  ) : db ? (
    <Themed r={db.restaurant}>
      <BranchPicker db={db} branches={branches} onPick={onPick} />
    </Themed>
  ) : (
    <MenuSkeleton />
  );
}

export function BranchPicker({ db, branches, onPick }) {
  let n = db.restaurant,
    { lang, setLang, langs } = useMenuLanguage(db),
    l = customerText(lang),
    u = useNow(),
    [c] = usePref(`zaytoon-branch-${n.slug}`, null),
    [f, m] = useState(null),
    [p, y] = useState("idle"),
    S = branches.filter((I) => I.location),
    v = branches[0]?.brand ?? n.name,
    w = useMemo(() => {
      let I = branches.map((E) => ({
        ...E,
        km: f && E.location ? distanceKm(f, E.location) : null,
      }));
      return f ? I.sort((E, z) => (E.km ?? 1 / 0) - (z.km ?? 1 / 0)) : I;
    }, [branches, f]),
    b = f && w[0]?.km !== null ? w[0]?.slug : null,
    Icon = isRtl(lang) ? ChevronLeftIcon : ChevronRightIcon,
    k = () => {
      if (!navigator.geolocation) return y("denied");
      (y("busy"),
        navigator.geolocation.getCurrentPosition(
          (I) => {
            (y("idle"),
              m({
                lat: I.coords.latitude,
                lng: I.coords.longitude,
              }));
          },
          () => y("denied"),
          {
            enableHighAccuracy: true,
            timeout: 1e4,
          },
        ));
    };
  return (
    <div className="pb-12">
      <header className="relative">
        <Avatar photo={n.cover} color={themeOf(n)?.primary} className="h-40 w-full sm:h-56" />
        <div
          className={
            "absolute end-3 top-3 flex gap-2 [&_button]:bg-surface/90 [&_button]:text-ink [&_button]:backdrop-blur"
          }
        >
          <LanguagePicker lang={lang} langs={langs} onPick={setLang} />
          <ThemeToggle lang={lang} />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="-mt-12 flex flex-col items-center text-center">
          <PlaceLogo
            photo={n.logo}
            name={pickText(v, lang)}
            className="relative size-24 rounded-full shadow-card ring-4 ring-bg"
          />
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{l("br_title")}</h1>
          <p className="mt-1 leading-7 text-muted">
            {pickText(v, lang)}
            {" · "}
            {l("br_text")}
          </p>
        </div>
        {S.length > 0 && (
          <section className="mt-6">
            <Button className="min-h-13 w-full text-base" busy={p === "busy"} onClick={k}>
              <LocateFixedIcon size={20} /> {l("br_find")}
            </Button>
            <p className="mb-2 mt-2 text-center text-sm leading-6 text-muted">{l("br_hint")}</p>
            {p === "denied" && (
              <p role="alert" className="mb-2 text-center text-sm font-semibold text-alert">
                {l("br_denied")}
              </p>
            )}
            <LazyMapView
              className="h-64 sm:h-80"
              label={l("br_hint")}
              start={countryOf(n)}
              pin={f}
              onPick={(I) => {
                (y("idle"), m(I));
              }}
              onMark={onPick}
              marks={S.map((I) => ({
                id: I.slug,
                point: I.location,
                label: differentText(
                  I.name,
                  v,
                  lang,
                  fill(l("br_main"), {
                    n: I.no,
                  }),
                ),
                on: I.slug === b,
              }))}
            />
          </section>
        )}
        <ul aria-live="polite" className="mt-6 space-y-3">
          {w.map((I) => {
            let E = I.slug === b,
              z = I.open && (!I.closesAt || I.closesAt > u);
            return (
              <li key={I.slug}>
                <button
                  type="button"
                  onClick={() => onPick(I.slug)}
                  className={cx(
                    "flex w-full items-center gap-4 rounded-2xl border-2 bg-surface p-4 text-start shadow-card transition active:scale-[.99]",
                    E ? "border-brand" : "border-transparent hover:border-line",
                  )}
                >
                  <span
                    className={cx(
                      "grid size-12 shrink-0 place-items-center rounded-xl",
                      E ? "bg-brand text-on-brand" : "bg-brand-soft text-brand-ink",
                    )}
                  >
                    <MapPinIcon size={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <b className="text-lg leading-7">
                        {differentText(
                          I.name,
                          v,
                          lang,
                          fill(l("br_main"), {
                            n: I.no,
                          }),
                        )}
                      </b>
                      {E ? (
                        <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-on-brand">
                          {l("br_nearest")}
                        </span>
                      ) : (
                        !f &&
                        I.slug === c && (
                          <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand-ink">
                            {l("br_last")}
                          </span>
                        )
                      )}
                    </span>
                    {pickText(I.address, lang) && (
                      <span className="block text-sm leading-6 text-muted">{pickText(I.address, lang)}</span>
                    )}
                    <span className="num mt-0.5 flex flex-wrap gap-x-2 text-sm font-semibold">
                      <span className={z ? "text-brand-ink" : "text-danger"}>
                        {z ? (
                          <>
                            {l("open")}
                            {I.closesAt && (
                              <>
                                {" "}
                                {l("until")} {clockTime(I.closesAt, I.timezone, lang)}
                              </>
                            )}
                          </>
                        ) : (
                          <>
                            {l("closedNow")}
                            {I.opensAt && (
                              <>
                                {" · "}
                                {timeWithDay(I.opensAt, u, I.timezone, lang)}
                              </>
                            )}
                          </>
                        )}
                      </span>
                      {I.km !== null && (
                        <span className="text-muted">
                          {"· "}
                          {I.km} {l("loc_km")}
                        </span>
                      )}
                    </span>
                  </span>
                  <Icon size={20} className="shrink-0 text-muted" />
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
