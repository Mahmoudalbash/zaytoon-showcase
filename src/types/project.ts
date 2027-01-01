/** A project as the Laravel API sends it (older records use camelCase). */
export type ApiProject = {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  description_ar?: string;
  descriptionAr?: string;
  description_en?: string;
  descriptionEn?: string;
  image_url?: string;
  imageUrl?: string;
  category?: string;
  live_link?: string;
  liveLink?: string;
  order?: number;
  results?: string[];
  results_ar?: string[];
  resultsAr?: string[];
  client_id?: string | null;
  clientId?: string | null;
  created_at?: string;
  createdAt?: string;
};

export type Project = {
  id: string;
  title: string;
  descriptionAr: string;
  descriptionEn: string;
  imageUrl: string;
  categories: string[];
  link: string;
  results: string[];
  resultsAr: string[];
};
