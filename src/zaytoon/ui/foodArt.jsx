"use client";
import { Fragment } from "react";
import { cx } from "./basics";
import { sizedPhoto } from "../lib/photoUrl";

export function drawFood(e, t) {
  switch (e) {
    case "wrap":
      return <Wrap />;
    case "fries":
      return <Fries />;
    case "falafel":
      return (
        <>
          <Plate />
          {[20, 130, 215, 300].map((a) => (
            <Leaf
              key={a}
              x={60 + (24 * Math.round(Math.cos((a * Math.PI) / 180) * 100)) / 100}
              y={60 + (24 * Math.round(Math.sin((a * Math.PI) / 180) * 100)) / 100}
              a={a}
              s={0.85}
              c="#7fae4c"
            />
          ))}
          {[
            [46, 42],
            [66, 38],
            [40, 62],
            [52, 78],
            [74, 78],
          ].map(([a, n]) => (
            <g key={`${a}${n}`}>
              <circle cx={a} cy={n} r="11" fill="#95602b" />
              <circle cx={a - 2} cy={n - 2} r="7.500" fill="#b27a3c" />
              <circle cx={a - 3} cy={n} r="1.200" fill="#7a4c1f" />
              <circle cx={a + 3} cy={n - 4} r="1.200" fill="#7a4c1f" />
              <circle cx={a + 3} cy={n + 4} r="1.200" fill="#d9a55f" />
            </g>
          ))}
          <circle cx="78" cy="57" r="12" fill="#fffdf7" stroke="#d9cfb4" />
          <circle cx="78" cy="57" r="9" fill="#efdcb2" />
          <path d="M73 57c3-4 7 4 10 0" stroke="#fff" strokeWidth="2" fill="none" />
        </>
      );
    case "burger":
      return (
        <>
          <ellipse cx="60" cy="98" rx="38" ry="6" fill="#22301a" opacity=".16" />
          <path d="M24 80h72v6a11 11 0 0 1-11 11H35a11 11 0 0 1-11-11Z" fill="#dd9a4d" />
          <rect x="21" y="68" width="78" height="14" rx="7" fill="#69361c" />
          <path d="M22 64h76l-13 6-9 9-9-9H22Z" fill="#fbc64a" />
          <path
            d="M19 60c7-6 11 5 18 0s11 5 18 0 11 5 18 0 11 5 18 0 8 1 10 2-4 8-10 6-11 3-18 0-11 3-18 0-11 3-18 0-17 2-18-8Z"
            fill="#7fb04b"
          />
          <rect x="25" y="52" width="70" height="8" rx="4" fill="#d8452f" />
          <path d="M23 53c0-20 16-31 37-31s37 11 37 31Z" fill="#e8a85a" />
          <path d="M31 44c3-9 12-15 24-16" stroke="#f8d29c" strokeWidth="4" strokeLinecap="round" fill="none" />
          {[
            [52, 33],
            [66, 30],
            [78, 38],
            [62, 41],
            [45, 43],
            [86, 47],
          ].map(([a, n]) => (
            <ellipse key={a} cx={a} cy={n} rx="2.600" ry="1.600" fill="#fff3d6" transform={`rotate(${a} ${a} ${n})`} />
          ))}
        </>
      );
    case "skewers":
      return (
        <>
          <Plate r={50} />
          <Leaf x={24} y={74} a={40} c="#7fae4c" />
          <Leaf x={30} y={84} a={20} c="#5d8a35" />
          <Tomato x={84} y={32} r={8} />
          <Tomato x={94} y={46} r={6} />
          <g transform="rotate(-38 60 60)">
            {[42, 60, 78].map((a, n) => (
              <g key={a}>
                <path d={`M12 ${a}H108`} stroke="#8d8b82" strokeWidth="2" strokeLinecap="round" />
                {[24, 39, 54, 69, 84].map((r, o) => {
                  let i = (o + n) % 3 === 1;
                  return (
                    <g key={r}>
                      <rect
                        x={r}
                        y={a - 7}
                        width="13"
                        height="14"
                        rx="4.500"
                        fill={i ? (n === 1 ? "#d8452f" : "#6f9c3d") : n === 1 ? "#d99749" : "#8a4a26"}
                      />
                      {!i && (
                        <path
                          d={`M${r + 3} ${a - 5}l3 10M${r + 8} ${a - 5}l3 10`}
                          stroke="#3f1f10"
                          strokeWidth="1.500"
                          opacity=".5"
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            ))}
          </g>
        </>
      );
    case "rice":
      return (
        <>
          <Plate r={50} />
          <circle cx="58" cy="63" r="35" fill="#f7dd8c" />
          {scatter(54, 33, 58, 63).map((a, n) => (
            <ellipse
              key={n}
              cx={a.x}
              cy={a.y}
              rx="3"
              ry="1.200"
              fill={n % 4 ? "#fff3c4" : "#eebd4c"}
              transform={`rotate(${a.a} ${a.x} ${a.y})`}
            />
          ))}
          <g transform="rotate(-24 62 54)">
            <path
              d="M34 54c0-13 13-20 28-18 12 1 18 8 28 11 5 1 5 9 0 10-10 3-16 13-30 14-15 1-26-5-26-17Z"
              fill="#b9662a"
            />
            <path d="M41 50c3-7 12-10 21-9" stroke="#e39c56" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="94" cy="49" r="4" fill="#fff6e4" />
            <circle cx="94" cy="56" r="4" fill="#fff6e4" />
          </g>
          {[
            [30, 76],
            [44, 88],
            [72, 86],
            [84, 72],
            [28, 56],
          ].map(([a, n]) => (
            <ellipse key={a} cx={a} cy={n} rx="4" ry="2.200" fill="#a5703a" transform={`rotate(${a * 3} ${a} ${n})`} />
          ))}
          <Leaf x={54} y={84} a={-20} s={0.8} />
        </>
      );
    case "hummus":
      return (
        <>
          <ellipse cx="60" cy="66" rx="47" ry="46" fill="#22301a" opacity=".14" />
          <circle cx="60" cy="60" r="46" fill="#435c2b" />
          <circle cx="60" cy="60" r="40" fill="#efd9ac" />
          <path
            d="M60 60c5-6 13 0 10 8s-17 9-22 0 1-24 15-24 25 13 20 28-20 20-34 15"
            fill="none"
            stroke="#dcbd83"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M50 50c8-9 22-6 25 4s-6 20-16 18-16-14-9-22Z" fill="#c9b03a" opacity=".85" />
          {[
            [60, 58],
            [67, 63],
            [57, 66],
          ].map(([a, n]) => (
            <g key={a}>
              <circle cx={a} cy={n} r="4.600" fill="#e2b25f" />
              <circle cx={a - 1} cy={n - 1.5} r="1.600" fill="#f8dfa6" />
            </g>
          ))}
          {scatter(16, 34)
            .slice(7)
            .map((a, n) => (
              <circle key={n} cx={a.x} cy={a.y} r="1.500" fill="#c4452a" />
            ))}
          <Leaf x={77} y={41} a={-35} s={0.8} />
          <Leaf x={34} y={79} a={150} s={0.7} />
        </>
      );
    case "salad":
      return (
        <>
          <ellipse cx="60" cy="66" rx="47" ry="46" fill="#22301a" opacity=".14" />
          <circle cx="60" cy="60" r="46" fill="#b98345" />
          <circle cx="60" cy="60" r="41" fill="#8f5f2c" />
          {scatter(22, 33).map((a, n) => (
            <Leaf key={n} x={a.x} y={a.y} a={a.a} s={1.1} c={["#7fae4c", "#5d8a35", "#9cc665"][n % 3]} />
          ))}
          <Tomato x={44} y={46} r={8} />
          <Tomato x={77} y={72} r={8} />
          <Tomato x={56} y={82} r={6} />
          <Lemon x={68} y={42} r={8} />
          <Lemon x={42} y={70} r={8} />
          <Lemon x={85} y={54} r={6} />
          {[
            [58, 60, 10],
            [74, 57, 60],
            [54, 36, 35],
          ].map(([a, n, r]) => (
            <path
              key={a}
              d="M-6-5L7-3 1 7Z"
              fill="#e7b566"
              stroke="#c98f3f"
              transform={`translate(${a} ${n}) rotate(${r})`}
            />
          ))}
          {scatter(9, 26).map((a, n) => (
            <circle key={n} cx={a.x} cy={a.y} r="1.700" fill="#a51f36" />
          ))}
        </>
      );
    case "flatbread": {
      let [a, n] = FLATBREAD_COLORS[t] ?? FLATBREAD_COLORS.zaatar;
      return (
        <>
          <ellipse cx="60" cy="66" rx="48" ry="46" fill="#22301a" opacity=".16" />
          <path d="M60 12c27 0 48 20 48 47s-21 49-49 48S12 87 12 60s21-48 48-48Z" fill="#e3b26b" />
          <path d="M60 16c25 0 44 18 44 43S85 103 59 103 16 85 16 60s19-44 44-44Z" fill="#f2cf94" />
          <circle cx="60" cy="60" r="37" fill={a} />
          {scatter(64, 35).map((r, o) => (
            <ellipse
              key={o}
              cx={r.x}
              cy={r.y}
              rx={o % 5 ? 1.7 : 2.6}
              ry="1.200"
              fill={o % 3 ? n : "#f7e6b8"}
              transform={`rotate(${r.a} ${r.x} ${r.y})`}
            />
          ))}
          <path d="M60 24V96M24 60H96" stroke="#f2cf94" strokeWidth="2.500" opacity=".8" />
          {t !== "cheese-man" && (
            <>
              <Tomato x={78} y={43} r={6} />
              <Leaf x={34} y={78} a={-30} s={0.9} c="#7fae4c" />
            </>
          )}
        </>
      );
    }
    case "soup":
      return (
        <>
          <ellipse cx="60" cy="66" rx="47" ry="46" fill="#22301a" opacity=".14" />
          <circle cx="60" cy="60" r="46" fill="#fffdf7" />
          <circle cx="60" cy="60" r="38" fill="#dd8d1f" />
          <circle cx="60" cy="59" r="36" fill="#efa93a" />
          <path
            d="M38 62c6-14 24-18 34-8s-2 22-14 20"
            fill="none"
            stroke="#fff0cc"
            strokeWidth="3.500"
            strokeLinecap="round"
          />
          {[
            [48, 46, 15],
            [72, 72, 50],
            [44, 74, 80],
          ].map(([a, n, r]) => (
            <rect
              key={a}
              x={a - 5}
              y={n - 5}
              width="10"
              height="10"
              rx="2"
              fill="#d99a4c"
              stroke="#b97830"
              transform={`rotate(${r} ${a} ${n})`}
            />
          ))}
          <Leaf x={64} y={44} a={-20} s={0.8} />
          <Leaf x={60} y={64} a={40} s={0.6} />
          <path d="M86 88a16 16 0 0 0 22-23Z" fill="#f3d02f" />
          <path d="M89 87a12 12 0 0 0 16-18Z" fill="#fbee9c" />
        </>
      );
    case "knafeh":
      return (
        <>
          <Plate r={50} />
          <circle cx="60" cy="60" r="38" fill="#c9610f" />
          <circle cx="60" cy="59" r="36" fill="#ee8c26" />
          {scatter(70, 34, 60, 59).map((a, n) => (
            <path
              key={n}
              d={`M${a.x - 3} ${a.y}h6`}
              stroke={n % 2 ? "#fbb455" : "#d46f14"}
              strokeWidth="1.600"
              strokeLinecap="round"
              transform={`rotate(${a.a} ${a.x} ${a.y})`}
            />
          ))}
          <path d="M60 59L95 45A38 38 0 0 1 95 74Z" fill="#fff4d8" />
          <path d="M66 60L92 50A33 33 0 0 1 92 70Z" fill="#fde2a4" />
          {scatter(20, 13, 55, 59).map((a, n) => (
            <rect
              key={n}
              x={a.x - 1.5}
              y={a.y - 1.5}
              width="3.400"
              height="3.400"
              rx="1"
              fill={n % 2 ? "#6f9c3d" : "#9cc665"}
              transform={`rotate(${a.a} ${a.x} ${a.y})`}
            />
          ))}
        </>
      );
    case "cake":
      return (
        <>
          <Plate r={50} />
          <path d="M34 56l30-14 24 12v20L58 90 34 76Z" fill="#7d4520" />
          <path d="M34 56l30-14 24 12-30 15Z" fill="#a9642f" />
          <path
            d="M34 56l30-14 24 12-30 15Zm4 3v11c0 3 5 3 5 0v-8l6 3v16c0 3 5 3 5 0V68l4 1 5-2v13c0 3 5 3 5 0V65l6-3v9c0 3 5 3 5 0V56l-2-2-30 15Z"
            fill="#dd8a2c"
          />
          <path d="M44 55l20-9" stroke="#f8c476" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="62" cy="55" rx="7" ry="4" fill="#4d2812" />
          <Leaf x={66} y={52} a={-30} s={0.6} />
        </>
      );
    case "juice":
      return (
        <>
          <ellipse cx="60" cy="103" rx="22" ry="5" fill="#22301a" opacity=".16" />
          <path d="M71 12l-9 40" stroke="#e8792b" strokeWidth="4.500" strokeLinecap="round" />
          <path d="M36 32h48l-6 66a5 5 0 0 1-5 4H47a5 5 0 0 1-5-4Z" fill="#fff" opacity=".6" />
          <path d="M37.500 44h45l-5 52a4 4 0 0 1-4 3H47a4 4 0 0 1-4-3Z" fill="#c9dd5a" />
          {scatter(16, 19, 60, 72).map((a, n) => (
            <circle key={n} cx={a.x} cy={a.y} r={n % 3 ? 1.2 : 2} fill={n % 2 ? "#6f9c3d" : "#eef7ae"} />
          ))}
          <rect x="45" y="48" width="12" height="12" rx="3" fill="#fff" opacity=".55" transform="rotate(14 51 54)" />
          <rect x="62" y="52" width="11" height="11" rx="3" fill="#fff" opacity=".45" transform="rotate(-18 67 57)" />
          <circle cx="84" cy="34" r="13" fill="#e9c81f" />
          <circle cx="84" cy="34" r="10" fill="#fbf0a0" />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} d="M84 25V43" stroke="#e9c81f" strokeWidth="1.300" transform={`rotate(${a} 84 34)`} />
          ))}
          <Leaf x={48} y={38} a={-130} />
          <Leaf x={48} y={38} a={-85} c="#7fae4c" />
          <Leaf x={48} y={38} a={-170} s={0.8} />
        </>
      );
    case "soda":
      return t !== "ayran" ? (
        <Sauce />
      ) : (
        <>
          <ellipse cx="60" cy="102" rx="24" ry="5" fill="#22301a" opacity=".16" />
          <path d="M36 36h48l-5 58a7 7 0 0 1-7 6H48a7 7 0 0 1-7-6Z" fill="#b97a42" />
          <path d="M37 48h46M39 66h42M40 84h40" stroke="#8c5526" strokeWidth="2" opacity=".6" />
          <ellipse cx="60" cy="36" rx="25" ry="9" fill="#d39a60" />
          <ellipse cx="60" cy="35" rx="21" ry="6.500" fill="#fffef9" />
          {[
            [50, 34],
            [60, 32],
            [68, 36],
            [57, 38],
            [73, 33],
          ].map(([a, n]) => (
            <circle key={a} cx={a} cy={n} r="2.200" fill="#fff" stroke="#e5e0d0" />
          ))}
          <Leaf x={58} y={33} a={-50} s={1.1} />
          <Leaf x={58} y={33} a={-110} s={0.9} c="#7fae4c" />
        </>
      );
    case "tea":
      return (
        <>
          <ellipse cx="60" cy="98" rx="40" ry="8" fill="#22301a" opacity=".14" />
          <ellipse cx="60" cy="94" rx="38" ry="8" fill="#fffdf7" />
          <ellipse cx="60" cy="92" rx="24" ry="4.500" fill="#e8e0cb" />
          <path
            d="M38 30h44c0 14-9 18-9 29s8 14 7 23c-1 7-7 10-20 10s-19-3-20-10c-1-9 7-12 7-23s-9-15-9-29Z"
            fill="#fff"
            opacity=".7"
          />
          <path
            d="M42 40h36c-2 8-8 11-8 20s8 14 7 21c-1 6-6 8-17 8s-16-2-17-8c-1-7 7-12 7-21s-6-12-8-20Z"
            fill="#b5501a"
          />
          <ellipse cx="60" cy="40" rx="18" ry="3.500" fill="#d9772f" />
          <path d="M49 48c3 8 0 20-1 28" stroke="#f3b37a" strokeWidth="3" strokeLinecap="round" fill="none" />
          <Leaf x={62} y={39} a={-70} />
          <Leaf x={62} y={39} a={-25} c="#7fae4c" s={0.9} />
          <path
            d="M44 22c-4-6 4-8 0-14M58 20c-4-6 4-8 0-14"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity=".7"
          />
        </>
      );
    case "sauce":
      return (
        <>
          <ellipse cx="60" cy="66" rx="35" ry="34" fill="#22301a" opacity=".14" />
          <circle cx="60" cy="60" r="34" fill="#435c2b" />
          <circle cx="60" cy="60" r="28" fill="#fffdf4" />
          <path
            d="M60 60c4-5 10 0 7 6s-15 6-17-2 5-18 16-15 14 16 7 25"
            fill="none"
            stroke="#e6dfc6"
            strokeWidth="4.500"
            strokeLinecap="round"
          />
          <Leaf x={64} y={50} a={-30} s={0.8} />
          <g transform="translate(94 88) rotate(-20)">
            <path d="M0-15c3 6 12 8 12 17 0 7-5 10-12 10s-12-3-12-10c0-9 9-11 12-17Z" fill="#fffdf7" stroke="#ddd3b8" />
            <path d="M0-12v23M-5-3c-2 6-1 10 1 13M5-3c2 6 1 10-1 13" stroke="#ddd3b8" fill="none" />
          </g>
        </>
      );
    case "combo":
      return (
        <>
          <ellipse cx="60" cy="102" rx="54" ry="8" fill="#22301a" opacity=".12" />
          <rect x="6" y="86" width="108" height="14" rx="7" fill="#b98345" />
          <rect x="6" y="86" width="108" height="5" rx="2.500" fill="#d9a55f" />
          <g transform="translate(58 14) scale(.68)">
            <Sauce />
          </g>
          <g transform="translate(-5 15) scale(.7)">
            <Fries />
          </g>
          <g transform="translate(20 32) scale(.62)">
            <Wrap />
          </g>
        </>
      );
  }
}

export function ItemPhoto({ item, className, dim, w = 200 }) {
  return item.photo ? (
    <div className={cx("overflow-hidden", dim && "opacity-55 grayscale", className)}>
      <img
        src={sizedPhoto(item.photo, w)}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  ) : (
    <FoodArt kind={item.art} id={item.id} dim={dim} className={className} />
  );
}

export function FoodArt({ kind, id = "", className, dim }) {
  let [r, o] = ART_COLORS[kind] ?? ART_COLORS.combo;
  return (
    <div
      aria-hidden
      className={cx("grid place-items-center overflow-hidden", dim && "opacity-55 grayscale", className)}
      style={{
        background: `radial-gradient(circle at 35% 25%, ${r}, ${o})`,
      }}
    >
      <svg viewBox="0 0 120 120" className="h-[88%] w-[88%]">
        {drawFood(kind, id)}
      </svg>
    </div>
  );
}

export const ART_COLORS = {
  wrap: ["#f6dfba", "#e9bf86"],
  falafel: ["#e6ebcf", "#c3cf98"],
  burger: ["#fbd9bd", "#f0b083"],
  skewers: ["#f3cdb8", "#dc9a78"],
  rice: ["#fbeab8", "#f0cd78"],
  fries: ["#fbd5c4", "#f0a88a"],
  hummus: ["#dfe8d0", "#b5c99a"],
  salad: ["#dcebc6", "#aecb85"],
  flatbread: ["#f1e6cd", "#d9c295"],
  soup: ["#fbe3b4", "#efbf6c"],
  knafeh: ["#fddcb0", "#f3ae62"],
  cake: ["#ecd9c6", "#cfa984"],
  juice: ["#e8f2bd", "#c4dc7c"],
  soda: ["#d8e6df", "#a3c4b5"],
  tea: ["#f4dcc0", "#dcae7c"],
  sauce: ["#ece9d8", "#cfcaa9"],
  combo: ["#e3ebd2", "#b3c78f"],
};

export const scatter = (e, t, a = 60, n = 60) =>
  Array.from(
    {
      length: e,
    },
    (r, o) => {
      let i = o * 2.39996,
        l = t * Math.sqrt((o + 0.5) / e);
      return {
        x: +(a + Math.cos(i) * l).toFixed(1),
        y: +(n + Math.sin(i) * l).toFixed(1),
        a: Math.round((i * 180) / Math.PI) % 360,
      };
    },
  );

export const Plate = ({ r = 46 }) => (
  <>
    <ellipse cx="60" cy="66" rx={r + 1} ry={r} fill="#22301a" opacity=".14" />
    <circle cx="60" cy="60" r={r} fill="#fffdf7" />
    <circle cx="60" cy="60" r={r - 7} fill="#f6f1e3" />
  </>
);

export const Leaf = ({ x, y, a = 0, s: n = 1, c = "#5d8a35" }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${n})`}>
    <path d="M0 0C4-7 13-7 18 0 13 7 4 7 0 0Z" fill={c} />
    <path d="M2 0H15" stroke="#fff" strokeOpacity=".45" strokeWidth=".9" />
  </g>
);

export const Tomato = ({ x, y, r = 7 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#d8452f" />
    <circle cx={x} cy={y} r={r * 0.72} fill="#ee7a5c" />
    {[0, 120, 240].map((n) => (
      <ellipse
        key={n}
        cx={x}
        cy={y - r * 0.38}
        rx={r * 0.17}
        ry={r * 0.24}
        fill="#fbd9a4"
        transform={`rotate(${n} ${x} ${y})`}
      />
    ))}
  </g>
);

export const Lemon = ({ x, y, r = 7 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#5f9440" />
    <circle cx={x} cy={y} r={r * 0.8} fill="#d6ebb4" />
    {[0, 72, 144, 216, 288].map((n) => (
      <ellipse key={n} cx={x} cy={y - r * 0.42} rx=".8" ry="1.5" fill="#a9cc7c" transform={`rotate(${n} ${x} ${y})`} />
    ))}
  </g>
);

export const Wrap = () => (
  <g transform="rotate(-32 60 60)">
    <rect x="18" y="44" width="88" height="40" rx="20" fill="#22301a" opacity=".16" />
    <rect x="16" y="38" width="88" height="40" rx="20" fill="#eccb93" />
    {[46, 58, 70, 82].map((e) => (
      <path key={e} d={`M${e} 42l-7 32`} stroke="#c48b4a" strokeWidth="3" strokeLinecap="round" opacity=".6" />
    ))}
    <ellipse cx="96" cy="58" rx="11" ry="19" fill="#f7e3bb" />
    <ellipse cx="97" cy="58" rx="8" ry="15.5" fill="#8b5128" />
    <circle cx="96" cy="49" r="4.5" fill="#7fb04b" />
    <circle cx="100" cy="56" r="4.5" fill="#d8452f" />
    <circle cx="94" cy="60" r="4.5" fill="#fff6df" />
    <circle cx="99" cy="67" r="4.5" fill="#7fb04b" />
    <path d="M16 58a20 20 0 0 1 20-20h20l-8 40H36a20 20 0 0 1-20-20Z" fill="#fffdf7" />
    <path d="M27 40l-6 32M38 38l-8 39M48 38l-8 40" stroke="#435c2b" strokeWidth="2.5" opacity=".8" />
  </g>
);

export const Fries = () => (
  <g>
    <ellipse cx="60" cy="102" rx="30" ry="5" fill="#22301a" opacity=".16" />
    {[
      [36, -14, 30],
      [44, -7, 20],
      [52, -3, 14],
      [60, 2, 18],
      [68, 5, 12],
      [76, 10, 22],
      [83, 16, 32],
    ].map(([e, t, a]) => (
      <rect
        key={e}
        x={e - 4}
        y={a}
        width="8"
        height="56"
        rx="2"
        fill="#f6c34c"
        stroke="#dfa02c"
        strokeWidth="1"
        transform={`rotate(${t} ${e} 70)`}
      />
    ))}
    <path d="M28 52c18 11 46 11 64 0l-8 46a5 5 0 0 1-5 4H41a5 5 0 0 1-5-4Z" fill="#c4452a" />
    <path d="M28 52c18 11 46 11 64 0l-1.500 9c-18 10-43 10-61 0Z" fill="#e2664a" />
    <circle cx="60" cy="83" r="9" fill="#fffdf7" />
    <Leaf x={52.5} y={83} s={0.82} />
  </g>
);

export const Sauce = () => (
  <g>
    <ellipse cx="60" cy="103" rx="22" ry="5" fill="#22301a" opacity=".18" />
    <path d="M40 26h40l3 7v62a7 7 0 0 1-7 7H44a7 7 0 0 1-7-7V33Z" fill="#435c2b" />
    <path d="M37 50c16 10 30-8 46 2v24c-16-10-30 8-46-2Z" fill="#e8792b" />
    <ellipse cx="60" cy="26" rx="20" ry="4.500" fill="#dfe3da" />
    <ellipse cx="60" cy="26" rx="6" ry="1.800" fill="#9ba394" />
    <path d="M44 36v58" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".25" />
    {[
      [72, 42],
      [50, 86],
      [74, 88],
      [66, 94],
    ].map(([e, t]) => (
      <circle key={`${e}${t}`} cx={e} cy={t} r="2" fill="#fff" opacity=".55" />
    ))}
  </g>
);

export const FLATBREAD_COLORS = {
  zaatar: ["#6d7a30", "#4c5a1e"],
  "cheese-man": ["#f8de94", "#e0a93f"],
  lahm: ["#a94c2c", "#7c321b"],
};
