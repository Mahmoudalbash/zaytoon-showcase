import type { Metadata } from "next";
import { OrderPage } from "@/zaytoon/menu/OrderPage";

export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string; id: string }>; searchParams: Promise<{ table?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const { slug, id } = await params;
  const { table } = await searchParams;
  return <OrderPage key={id} slug={slug} id={id} table={table} />;
}
