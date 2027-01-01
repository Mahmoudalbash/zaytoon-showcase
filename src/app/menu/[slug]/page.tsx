import { MenuEntry } from "@/zaytoon/menu/BranchPicker";
import { serverMenu } from "@/zaytoon/data/serverMenu";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = Object.fromEntries(
    Object.entries(await searchParams).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  // No answer from the API is not "closed": the browser asks again by itself.
  const entry = (await serverMenu(slug)) ?? { branches: [], seed: null };
  return <MenuEntry slug={slug} {...entry} params={query} />;
}
