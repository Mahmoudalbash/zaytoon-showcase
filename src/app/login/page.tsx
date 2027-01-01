import { Suspense } from "react";
import { LoginPage } from "@/zaytoon/account/LoginPage";

export default function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
