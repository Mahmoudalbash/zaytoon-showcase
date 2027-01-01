import { Suspense } from "react";
import { SignupPage } from "@/zaytoon/account/SignupPage";

export default function Page() {
  return (
    <Suspense>
      <SignupPage />
    </Suspense>
  );
}
