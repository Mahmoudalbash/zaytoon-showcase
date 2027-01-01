import { Suspense } from "react";
import { ChoosePage } from "@/zaytoon/account/ChoosePage";

export default function Page() {
  return (
    <Suspense>
      <ChoosePage />
    </Suspense>
  );
}
