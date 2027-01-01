import { API } from "@/zaytoon/data/address";
import { serverMenu } from "@/zaytoon/data/serverMenu";

/** Each restaurant is its own app on the phone. The slash at the end of the scope keeps yasmin and yasmin-2 apart. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = (await serverMenu(slug))?.seed?.state.parts.restaurant;
  if (!r?.app) return new Response(null, { status: 404 });
  const icon = (size: number, purpose?: string) => ({
    src: `${API}/menu/${r.app.main}/icon/${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
    ...(purpose && { purpose }),
  });
  const home = `/menu/${r.app.main}/`;
  return Response.json(
    {
      id: home,
      name: r.app.name,
      short_name: r.app.name,
      start_url: `${home}?src=app`,
      scope: home,
      display: "standalone",
      theme_color: r.app.bg,
      background_color: r.app.bg,
      lang: r.languages?.default ?? "ar",
      dir: ["ar", "fa"].includes(r.languages?.default ?? "ar") ? "rtl" : "ltr",
      icons: [icon(192), icon(512), icon(512, "maskable")],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } },
  );
}
