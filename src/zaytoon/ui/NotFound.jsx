"use client";
import { useStaffLanguage } from "./preferences";
import { staffText } from "./orderStatus";
import { Wordmark } from "./Logo";

export function NotFound() {
  const [lang] = useStaffLanguage("staff");
  const tx = staffText(lang);
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-4 p-6 text-center">
      <Wordmark lang={lang} className="mx-auto" />
      <h1 className="text-2xl font-bold">{tx("ما لقينا هالصفحة", "We couldn't find this page")}</h1>
      <p className="leading-7 text-muted">
        {tx("يمكن الرابط قديم أو فيه غلط.", "The link may be old or mistyped.")}
      </p>
      <button
        type="button"
        onClick={() => history.back()}
        className="mx-auto min-h-12 rounded-xl bg-brand px-6 font-semibold text-on-brand"
      >
        {tx("ارجع", "Go back")}
      </button>
    </main>
  );
}
