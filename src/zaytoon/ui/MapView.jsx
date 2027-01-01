"use client";
import { useEffect, useRef, useState } from "react";
import { offsetPoint } from "../lib/distance";
import { cx } from "./basics";
import { MinusIcon, PlusIcon } from "./icons";

export function fitView(e, t, a) {
  let n = (r) => {
    let o = e.map((p) => toPixels(p, r)),
      i = o.map((p) => p.x),
      l = o.map((p) => p.y),
      [u, c, f, m] = [Math.min(...i), Math.max(...i), Math.min(...l), Math.max(...l)];
    return {
      wide: c - u,
      tall: m - f,
      center: toPoint((u + c) / 2, (f + m) / 2 - 35, r),
    };
  };
  for (let r = 15; r > 3; r--) {
    let o = n(r);
    if (o.wide <= t - 120 && o.tall <= a - 70 - 40)
      return {
        center: o.center,
        zoom: r,
      };
  }
  return {
    center: n(3).center,
    zoom: 3,
  };
}

export const toPixels = (e, t) => {
  let a = 256 * 2 ** t,
    n = (Math.max(-85, Math.min(85, e.lat)) * Math.PI) / 180;
  return {
    x: ((e.lng + 180) / 360) * a,
    y: ((1 - Math.log(Math.tan(n) + 1 / Math.cos(n)) / Math.PI) / 2) * a,
  };
};

export const toPoint = (e, t, a) => {
  let n = 256 * 2 ** a,
    r = Math.PI * (1 - (2 * t) / n),
    o = (((e / n) % 1) + 1) % 1;
  return {
    lat: Number(((Math.atan(Math.sinh(r)) * 180) / Math.PI).toFixed(6)),
    lng: Number((o * 360 - 180).toFixed(6)),
  };
};

export function MapView({ marks, pin, circles = [], close, onPick, onMark, label, start, className }) {
  let c = useRef(null),
    [f, m] = useState({
      w: 0,
      h: 0,
    }),
    [p, y] = useState(null),
    S = useRef(new Map()),
    v = useRef(0),
    w = useRef(null);
  useEffect(() => {
    let M = c.current,
      R = new ResizeObserver(() =>
        m({
          w: M.clientWidth,
          h: M.clientHeight,
        }),
      );
    return (R.observe(M), () => R.disconnect());
  }, []);
  let b = useRef(""),
    x = JSON.stringify([marks.map((M) => M.point), pin, circles]);
  useEffect(() => {
    if (!f.w || (p && b.current === JSON.stringify(pin))) return;
    if (close && pin)
      return y({
        center: pin,
        zoom: 16,
      });
    let R = [
      ...circles.flatMap((V) =>
        [
          [V.km, 0],
          [-V.km, 0],
          [0, V.km],
          [0, -V.km],
        ].map(([Q, K]) => offsetPoint(V.center, Q, K)),
      ),
      ...marks.map((V) => V.point),
      ...(pin ? [pin] : []),
    ];
    y(
      R.length
        ? fitView(R, f.w, f.h)
        : {
            center: start,
            zoom: 5,
          },
    );
  }, [x, f.w, f.h]);
  let k = (M) =>
      y(
        (R) =>
          R && {
            ...R,
            zoom: Math.max(3, Math.min(18, R.zoom + M)),
          },
      ),
    I = p && toPixels(p.center, p.zoom),
    E = (M) => {
      let R = toPixels(M, p.zoom);
      return {
        left: R.x - I.x + f.w / 2,
        top: R.y - I.y + f.h / 2,
      };
    },
    z = () => {
      let [M, R] = [...S.current.values()];
      return Math.hypot(M.x - R.x, M.y - R.y);
    },
    C = (M) => {
      if (I) {
        if (
          (M.currentTarget.setPointerCapture(M.pointerId),
          S.current.set(M.pointerId, {
            x: M.clientX,
            y: M.clientY,
          }),
          S.current.size === 2)
        ) {
          ((v.current = z()), (w.current = null));
          return;
        }
        w.current = {
          x: M.clientX,
          y: M.clientY,
          from: I,
          moved: false,
        };
      }
    },
    O = (M) => {
      if (
        (S.current.has(M.pointerId) &&
          S.current.set(M.pointerId, {
            x: M.clientX,
            y: M.clientY,
          }),
        S.current.size === 2)
      ) {
        let K = z(),
          q = K / (v.current || K);
        (q > 1.45 || q < 0.69) && (k(q > 1 ? 1 : -1), (v.current = K));
        return;
      }
      let R = w.current;
      if (!R || !p) return;
      let V = M.clientX - R.x,
        Q = M.clientY - R.y;
      (Math.hypot(V, Q) > 6 && (R.moved = true),
        R.moved &&
          y({
            ...p,
            center: toPoint(R.from.x - V, R.from.y - Q, p.zoom),
          }));
    },
    T = (M) => {
      S.current.delete(M.pointerId);
      let R = w.current;
      if (((w.current = null), !R || R.moved || !I || !onPick)) return;
      let V = c.current.getBoundingClientRect(),
        Q = toPoint(I.x + M.clientX - V.left - f.w / 2, I.y + M.clientY - V.top - f.h / 2, p.zoom);
      ((b.current = JSON.stringify(Q)), onPick(Q));
    },
    A = [];
  if (p && I) {
    let M = 2 ** p.zoom;
    for (let R = Math.floor((I.x - f.w / 2) / 256); R * 256 < I.x + f.w / 2; R++)
      for (let V = Math.max(0, Math.floor((I.y - f.h / 2) / 256)); V < M && V * 256 < I.y + f.h / 2; V++)
        A.push({
          key: `${p.zoom}/${R}/${V}`,
          src: `https://tile.openstreetmap.org/${p.zoom}/${((R % M) + M) % M}/${V}.png`,
          left: R * 256 - I.x + f.w / 2,
          top: V * 256 - I.y + f.h / 2,
        });
  }
  let B = <path d="M0 0C-6-9-13-13-13-22a13 13 0 0 1 26 0C13-13 6-9 0 0Z" strokeWidth={2} />;
  return (
    <div dir="ltr" className={cx("relative overflow-hidden rounded-2xl border border-line bg-[#e8e6df]", className)}>
      <div
        ref={c}
        role="application"
        aria-label={label}
        className={cx(
          "absolute inset-0 touch-none select-none overflow-hidden",
          onPick ? "cursor-crosshair" : "cursor-grab",
        )}
        onPointerDown={C}
        onPointerMove={O}
        onPointerUp={T}
        onPointerCancel={(M) => {
          (S.current.delete(M.pointerId), (w.current = null));
        }}
      >
        {A.map((M) => (
          <img
            key={M.key}
            src={M.src}
            alt=""
            draggable={false}
            referrerPolicy="origin"
            className="pointer-events-none absolute size-64 max-w-none"
            style={{
              left: Math.round(M.left),
              top: Math.round(M.top),
            }}
          />
        ))}
        {p &&
          circles.map((M) => {
            let R = E(M.center),
              V = E(offsetPoint(M.center, M.km, 0));
            return (
              <svg
                key={M.km}
                className="pointer-events-none absolute overflow-visible"
                style={R}
                width={1}
                height={1}
                aria-hidden
              >
                <circle
                  r={V.left - R.left}
                  className={M.strong ? "fill-brand/15 stroke-brand" : "fill-none stroke-brand"}
                  strokeWidth={2}
                  strokeDasharray={M.strong ? undefined : "6 5"}
                />
              </svg>
            );
          })}
        {p && pin && close && (
          <svg
            className="pointer-events-none absolute overflow-visible fill-[#d93a2b] stroke-white drop-shadow"
            style={E(pin)}
            width={1}
            height={1}
            aria-hidden
          >
            {B}
            <circle cy={-22} r={4.5} className="fill-white" stroke="none" />
          </svg>
        )}
        {p && pin && !close && (
          <svg
            className="pointer-events-none absolute overflow-visible"
            style={E(pin)}
            width={1}
            height={1}
            aria-hidden
          >
            <circle r={11} className="fill-[#1d6fe0]/25" />
            <circle r={6.5} className="fill-[#1d6fe0] stroke-white" strokeWidth={2.5} />
          </svg>
        )}
      </div>
      {p &&
        marks.map((M) => (
          <button
            key={M.id}
            type="button"
            tabIndex={onMark ? 0 : -1}
            onClick={() => onMark?.(M.id)}
            style={E(M.point)}
            className={cx(
              "absolute flex -translate-x-1/2 -translate-y-full flex-col items-center",
              M.on ? "z-10" : "",
              !onMark && "pointer-events-none",
            )}
          >
            <span
              dir="auto"
              className={cx(
                "mb-0.5 max-w-40 truncate rounded-lg px-2 py-1 text-xs font-bold shadow-card",
                M.on ? "bg-brand text-on-brand" : "bg-surface text-ink",
              )}
            >
              {M.label}
            </span>
            <svg
              viewBox="-15 -37 30 38"
              width={30}
              height={38}
              className={cx("drop-shadow", M.on ? "fill-brand" : "fill-ink", "stroke-white")}
            >
              {B}
              <circle cy={-22} r={4.5} className="fill-white" stroke="none" />
            </svg>
          </button>
        ))}
      <div className="absolute end-2 top-2 z-20 overflow-hidden rounded-xl bg-surface text-ink shadow-card">
        <button
          type="button"
          aria-label="+"
          onClick={() => k(1)}
          className="grid size-11 place-items-center border-b border-line"
        >
          <PlusIcon size={18} />
        </button>
        <button type="button" aria-label="−" onClick={() => k(-1)} className="grid size-11 place-items-center">
          <MinusIcon size={18} />
        </button>
      </div>
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-0 end-0 z-10 bg-white/85 px-1.5 py-0.5 text-[.65rem] text-[#333]"
      >
        © OpenStreetMap
      </a>
    </div>
  );
}
