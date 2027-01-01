"use client";
import { useState } from "react";
import { customerText } from "../texts/customer";
import { Button, Sheet } from "./basics";
import { CheckIcon, CopyIcon, MessageCircleIcon } from "./icons";

export const ZAYTOON = {
  phone: "+963940829908",
  email: "info@zaytoon.site",
  site: "zaytoon.site",
};

export const whatsappLink = (e, t) => `https://wa.me/${e.replace(/\D/g, "")}?text=${encodeURIComponent(t)}`;

export function WhatsAppSheet({ open, onClose, to: a, message, lang, phone, note }) {
  let l = customerText(lang),
    [u, c] = useState(false),
    f = async () => {
      try {
        (await navigator.clipboard.writeText(message), c(true), setTimeout(() => c(false), 2e3));
      } catch {}
    };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={a}
      closeLabel={l("close")}
      footer={
        <div className="grid gap-2">
          <a
            href={whatsappLink(phone, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#128c4a] px-5 font-semibold text-white transition hover:bg-[#0f7a40]"
          >
            <MessageCircleIcon size={20} />
            {" WhatsApp"}
          </a>
          <Button className="w-full" variant="soft" onClick={f}>
            {u ? <CheckIcon size={18} /> : <CopyIcon size={18} />} {l(u ? "copied" : "copy")}
          </Button>
        </div>
      }
    >
      <div className="bg-surface-2 p-5">
        <p className="ms-auto w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-2xl rounded-ee-sm bg-[#d9f3c4] px-4 py-3 text-sm leading-7 text-[#1d2a14] shadow-card">
          {message}
        </p>
      </div>
      <p className="p-5 text-sm leading-6 text-muted">{note ?? l("whatsappNote")}</p>
    </Sheet>
  );
}
