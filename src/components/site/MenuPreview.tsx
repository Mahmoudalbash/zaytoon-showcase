"use client";

import Image from "next/image";
import { useSite } from "@/hooks/useSite";

const PHOTOS = ["shawarma", "hummus", "fattoush"] as const;
const PRICES = ["€ 9,50", "€ 5,00", "€ 6,50"];

/** A small, still example of the menu a guest sees after scanning the QR code. */
export function MenuPreview() {
  const { copy, dir } = useSite();
  const { label, restaurant, note, dishes, order } = copy.demo;

  return (
    <div
      role="img"
      aria-label={label}
      dir={dir}
      className="mx-auto w-72 shrink-0 rounded-[2.25rem] border-8 border-[#1c2a23] bg-white text-text-dark shadow-xl"
    >
      <div aria-hidden="true" className="overflow-hidden rounded-[1.75rem]">
        <div className="relative h-36">
          <Image src="/menu-landing/photos/cover.webp" alt="" fill sizes="272px" className="object-cover" priority />
        </div>
        <div className="flex items-baseline justify-between px-4 pt-4">
          <p className="font-heading text-lg font-semibold">{restaurant}</p>
          <p className="text-sm text-text-mid">{note}</p>
        </div>
        <ul className="px-4 py-2">
          {PHOTOS.map((photo, i) => (
            <li key={photo} className="flex items-center gap-3 border-b border-black/10 py-3 last:border-0">
              <Image
                src={`/menu-landing/photos/${photo}.webp`}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 rounded-lg object-cover"
              />
              <div>
                <p className="text-sm font-semibold">{dishes[i]}</p>
                <p className="text-sm text-text-mid" dir="ltr">{PRICES[i]}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mx-4 mb-4 flex justify-between rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white">
          <span>{order}</span>
          <span dir="ltr">€ 21,00</span>
        </p>
      </div>
    </div>
  );
}
