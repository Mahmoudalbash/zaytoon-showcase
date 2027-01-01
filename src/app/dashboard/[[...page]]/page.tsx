import { Suspense } from "react";
import { DashboardRoutes } from "@/zaytoon/dashboard/routes";

export default function Page() {
  return (
    <Suspense>
      <DashboardRoutes />
    </Suspense>
  );
}
