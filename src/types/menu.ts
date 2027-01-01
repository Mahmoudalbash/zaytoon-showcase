export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
}

export interface Category {
  id: number;
  name: string;
  order: number;
  menu_items: MenuItem[];
}

export interface Restaurant {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  cover_image_pc?: string | null;
  cover_image_mobile?: string | null;
  currency: string;
  categories?: Category[];
  is_active?: boolean;
  is_featured?: boolean;
  created_at?: string;
  owner?: {
    name: string;
    email: string;
  };
}

export interface ApiResponse<T> {
  data: T;
  status?: string;
  message?: string;
}
