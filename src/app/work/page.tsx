import { getPublicProjects } from "@/lib/api";
import type { ApiProject, Project } from "@/types/project";
import WorkPageContent from "./WorkPageContent";

export const dynamic = "force-dynamic";

const createdAt = (p: ApiProject) => new Date(p.created_at || p.createdAt || 0).getTime();

const toProject = (p: ApiProject): Project => ({
  id: p.id,
  title: p.title || p.name || "",
  descriptionAr: p.description_ar || p.descriptionAr || p.description || "",
  descriptionEn: p.description_en || p.descriptionEn || p.description || "",
  imageUrl: p.image_url || p.imageUrl || "",
  categories: (p.category || "").split(",").map((c) => c.trim()).filter(Boolean),
  link: p.live_link || p.liveLink || "",
  results: p.results || [],
  resultsAr: p.results_ar || p.resultsAr || [],
});

export default async function WorkPage() {
  const all: ApiProject[] = await getPublicProjects();

  // Projects that belong to a client only show up once they have a picture.
  const visible = all
    .filter((p) => !(p.client_id || p.clientId) || p.image_url || p.imageUrl)
    .sort((a, b) => (a.order || 0) - (b.order || 0) || createdAt(b) - createdAt(a));

  return <WorkPageContent projects={visible.map(toProject)} />;
}
