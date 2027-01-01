"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { NotFound } from "../ui/NotFound";
import { DashboardShell } from "./Shell";

const Loading = () => (
  <div className="space-y-4" aria-busy="true">
    <div className="skeleton h-14 rounded-2xl" />
    <div className="skeleton h-64 rounded-2xl" />
  </div>
);

// Each page is downloaded when it is opened.
const PAGES = {
  "/dashboard": dynamic(() => import("./HomePage").then((m) => m.HomePage), { loading: Loading }),
  "/dashboard/app": dynamic(() => import("./AppPage").then((m) => m.AppPage), { loading: Loading }),
  "/dashboard/branches": dynamic(() => import("./BranchesPage").then((m) => m.BranchesPage), { loading: Loading }),
  "/dashboard/cashiers": dynamic(() => import("./CashiersPage").then((m) => m.CashiersPage), { loading: Loading }),
  "/dashboard/categories": dynamic(() => import("./CategoriesPage").then((m) => m.CategoriesPage), { loading: Loading }),
  "/dashboard/help": dynamic(() => import("./HelpPage").then((m) => m.HelpPage), { loading: Loading }),
  "/dashboard/items": dynamic(() => import("./ItemsPage").then((m) => m.ItemsPage), { loading: Loading }),
  "/dashboard/loyalty": dynamic(() => import("./LoyaltyPage").then((m) => m.LoyaltyPage), { loading: Loading }),
  "/dashboard/menu": dynamic(() => import("./MenuDesignPage").then((m) => m.MenuDesignPage), { loading: Loading }),
  "/dashboard/offers": dynamic(() => import("./OffersPage").then((m) => m.OffersPage), { loading: Loading }),
  "/dashboard/orders": dynamic(() => import("./OrdersPage").then((m) => m.OrdersPage), { loading: Loading }),
  "/dashboard/photos": dynamic(() => import("./PhotosPage").then((m) => m.PhotosPage), { loading: Loading }),
  "/dashboard/qr": dynamic(() => import("./QrPage").then((m) => m.QrPage), { loading: Loading }),
  "/dashboard/settings": dynamic(() => import("./SettingsPage").then((m) => m.SettingsPage), { loading: Loading }),
  "/dashboard/stats": dynamic(() => import("./StatsPage").then((m) => m.StatsPage), { loading: Loading }),
};

export function DashboardRoutes() {
  const Page = PAGES[usePathname().replace(/(.)\/$/, "$1")];
  if (!Page) return <NotFound />;
  return (
    <DashboardShell>
      <Page />
    </DashboardShell>
  );
}
