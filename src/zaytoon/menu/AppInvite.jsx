"use client";
import { useEffect, useState } from "react";
import { replaceUrl } from "../lib/nav";
import { DownloadIcon, EllipsisIcon, ShareIcon, SquarePlusIcon } from "../ui/icons";
import { customerText } from "../texts/customer";
import { APP_ASK_AGAIN, mayAskApp } from "../lib/menuApp";
import { fill } from "../lib/orderTexts";
import { sizedPhoto } from "../lib/photoUrl";

export let installPrompt = null;

export const installListeners = new Set();

export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

export function browserKind(e, t) {
  let a = /iPhone|iPad|iPod/.test(e) || (/Macintosh/.test(e) && t > 1);
  return !a && !/Android/.test(e)
    ? null
    : /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat/i.test(e)
      ? "inside"
      : a
        ? /iPhone/.test(e) && Number(/Version\/(\d+)/.exec(e)?.[1]) >= 26
          ? "ios-dots"
          : "ios"
        : "android";
}

export const appKey = (e) => `zaytoon-app-${e.main}`;

export const readAppAnswer = (e) => {
  try {
    return JSON.parse(localStorage.getItem(appKey(e)) ?? "null");
  } catch {
    return null;
  }
};

export const saveAppAnswer = (e, t) => {
  try {
    localStorage.setItem(appKey(e), JSON.stringify(t));
  } catch {}
};

export function useInstallKind(e) {
  let [t, a] = useState(null);
  return (
    useEffect(() => {
      a(e && !isInstalled() ? browserKind(navigator.userAgent, navigator.maxTouchPoints) : null);
    }, [e]),
    t
  );
}

export function useAppSource(e) {
  useEffect(() => {
    if (!e || !/^\/menu\/[a-z0-9-]+$/.test(window.location.pathname)) return;
    let t = new URL(window.location.href);
    ((t.pathname += "/"), replaceUrl(t));
  }, [e]);
}

export function AppButton({ app, lang, onOpen }) {
  return useInstallKind(app) ? (
    <button
      type="button"
      onClick={onOpen}
      className="mb-2 flex min-h-11 items-center gap-2 font-semibold text-brand-ink"
    >
      <DownloadIcon size={17} /> {customerText(lang)("app_link")}
    </button>
  ) : null;
}

export const APP_DELAYS = {
  browse: 3e4,
  open: 1500,
  order: 1500,
};

export function AppInvite({ app, lang, at, busy, asked = 0 }) {
  let o = customerText(lang),
    i = useInstallKind(app),
    [l, u] = useState(null),
    c = app?.when;
  if (
    (useEffect(() => {
      if (!app || !i || (c === "order") != (at === "order")) return;
      let S = setTimeout(() => {
        mayAskApp(readAppAnswer(app), Date.now(), !!installPrompt) && u((v) => v ?? "ask");
      }, APP_DELAYS[c]);
      return () => clearTimeout(S);
    }, [app?.main, c, i, at]),
    useEffect(() => {
      if (!app) return;
      let S = () => {
        (saveAppAnswer(app, {
          n: 0,
          until: 0,
          got: true,
        }),
          u(null));
      };
      return (
        installListeners.add(S),
        () => {
          installListeners.delete(S);
        }
      );
    }, [app]),
    useEffect(() => {
      asked && u("ask");
    }, [asked]),
    !app || !i || !l || busy)
  )
    return null;
  let f = () => {
      (saveAppAnswer(app, {
        n: (readAppAnswer(app)?.n ?? 0) + 1,
        until: Date.now() + APP_ASK_AGAIN,
      }),
        u(null));
    },
    m = async () => {
      if (i !== "android")
        return (
          saveAppAnswer(app, {
            n: readAppAnswer(app)?.n ?? 0,
            until: Date.now() + APP_ASK_AGAIN,
          }),
          u("steps")
        );
      let S = installPrompt;
      if (!S) return u("manual");
      installPrompt = null;
      try {
        await S.prompt();
      } catch {
        return u("manual");
      }
      if ((await S.userChoice).outcome === "dismissed") return f();
      (saveAppAnswer(app, {
        n: 0,
        until: 0,
        got: true,
      }),
        u(null));
    },
    p = [
      {
        text: o(i === "ios-dots" ? "app_dots" : "app_share"),
        icons: i === "ios-dots" ? [EllipsisIcon, ShareIcon] : [ShareIcon],
      },
      {
        text: o("app_add"),
        icons: [SquarePlusIcon],
      },
      {
        text: o("app_done"),
        icons: [],
      },
    ],
    y =
      l === "steps"
        ? o("app_steps")
        : fill(o("app_title"), {
            n: app.name,
          });
  return (
    <section
      role="dialog"
      aria-label={y}
      className="pointer-events-auto w-full max-w-md animate-[rise_.3s_ease-out] rounded-3xl border border-line bg-surface p-4 text-start text-ink shadow-float"
    >
      <div className="flex items-center gap-3.5">
        {l !== "steps" && <img src={sizedPhoto(app.icon, 200)} alt="" className="size-15 shrink-0 rounded-[22%]" />}
        <div className="min-w-0">
          <h2 className="font-bold leading-7">{y}</h2>
          {l !== "steps" && (
            <p className="text-sm leading-6 text-muted">
              {o(i === "inside" ? "app_inapp" : l === "manual" ? "app_manual" : "app_text")}
            </p>
          )}
        </div>
      </div>
      {l === "steps" && (
        <ol className="mt-2">
          {p.map((S, v) => (
            <li key={v} className="flex items-center gap-3 py-2 text-sm font-medium leading-6">
              <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink">
                {v + 1}
              </span>
              <span className="flex-1">{S.text}</span>
              {S.icons.map((Icon, b) => (
                <Icon key={b} size={20} aria-hidden className="shrink-0 text-brand-ink" />
              ))}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3 flex gap-2">
        {l === "ask" && i !== "inside" && (
          <button
            type="button"
            onClick={m}
            className="min-h-12 flex-[1.4] rounded-xl bg-brand px-4 font-bold text-on-brand active:scale-[.98]"
          >
            {o("app_get")}
          </button>
        )}
        <button
          type="button"
          onClick={l === "ask" ? f : () => u(null)}
          className="min-h-12 flex-1 rounded-xl bg-surface-2 px-4 font-semibold active:scale-[.98]"
        >
          {o(l === "ask" ? "app_no" : "close")}
        </button>
      </div>
    </section>
  );
}
