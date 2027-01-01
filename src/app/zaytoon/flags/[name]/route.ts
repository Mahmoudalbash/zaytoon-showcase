import flags from "@/zaytoon/assets/flags.json";

// The country flags of the phone field: one file in the project, one small picture per country on the site.
export const dynamic = "force-static";
export const dynamicParams = false;

const all: Record<string, string> = flags;

export function generateStaticParams() {
  return Object.keys(all).map((code) => ({ name: `${code}.svg` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const svg = all[name.replace(/\.svg$/, "")];
  return svg
    ? new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=2592000" } })
    : new Response(null, { status: 404 });
}
