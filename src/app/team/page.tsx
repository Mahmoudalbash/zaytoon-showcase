import { Suspense } from "react";
import { AdminPage } from "@/zaytoon/admin/AdminPage";

// Shown at /admin (see rewrites in next.config.ts). The older company pages stay under /admin/...
export default function Page() {
  return (
    <Suspense>
      <AdminPage />
    </Suspense>
  );
}
