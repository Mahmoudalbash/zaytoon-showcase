import { Restaurant, ApiResponse } from "@/types/menu";
import { LARAVEL_API_URL } from "@/lib/apiConfig";
import { masterSecretHeaders } from "@/lib/env";

const API_BASE_URL = LARAVEL_API_URL;

export async function getRestaurantMenu(slug: string): Promise<Restaurant | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/menu/${slug}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to fetch menu: ${res.statusText}`);
    }

    const json: ApiResponse<Restaurant> = await res.json();
    return json.data;
  } catch (error) {
    console.error("Error fetching restaurant menu:", error);
    return null;
  }
}

export async function getAdminRestaurants(token: string): Promise<Restaurant[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/restaurants`, {
      cache: 'no-store',
      headers: {
        "Authorization": `Bearer ${token}`,
        ...masterSecretHeaders(),
        "Accept": "application/json"
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch admin restaurants: ${res.statusText}`);
    }

    const json = await res.json();
    // The /admin/restaurants endpoint returns a raw array, not { data: [...] }.
    return Array.isArray(json) ? json : (json?.data ?? []);
  } catch (error) {
    console.error("Error fetching admin restaurants:", error);
    return [];
  }
}

type Payload = Record<string, unknown>;

async function adminFetch(endpoint: string, token: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${token}`,
      ...masterSecretHeaders(),
      "Accept": "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to fetch ${endpoint}: ${res.statusText}`);
  }

  return res.json();
}

export async function createRestaurant(token: string, data: Payload) {
  return adminFetch("/admin/restaurants", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getClients(token: string) {
  const json = await adminFetch("/clients", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createClient(token: string, data: Payload) {
  return adminFetch("/clients", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateClient(token: string, id: string, data: Payload) {
  return adminFetch(`/clients/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteClient(token: string, id: string) {
  return adminFetch(`/clients/${id}`, token, {
    method: "DELETE",
  });
}

export async function getEmployees(token: string) {
  const json = await adminFetch("/employees", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createEmployee(token: string, data: Payload) {
  return adminFetch("/employees", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateEmployee(token: string, id: string, data: Payload) {
  return adminFetch(`/employees/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteEmployee(token: string, id: string) {
  return adminFetch(`/employees/${id}`, token, {
    method: "DELETE",
  });
}

export async function getTransactions(token: string) {
  const json = await adminFetch("/transactions", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createTransaction(token: string, data: Payload) {
  return adminFetch("/transactions", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTransaction(token: string, id: string, data: Payload) {
  return adminFetch(`/transactions/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteTransaction(token: string, id: string) {
  return adminFetch(`/transactions/${id}`, token, {
    method: "DELETE",
  });
}

export async function getOwnerExpenses(token: string) {
  const json = await adminFetch("/owner-expenses", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createOwnerExpense(token: string, data: Payload) {
  return adminFetch("/owner-expenses", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateOwnerExpense(token: string, id: string, data: Payload) {
  return adminFetch(`/owner-expenses/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteOwnerExpense(token: string, id: string) {
  return adminFetch(`/owner-expenses/${id}`, token, {
    method: "DELETE",
  });
}

export async function getInvestments(token: string) {
  const json = await adminFetch("/investments", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createInvestment(token: string, data: Payload) {
  return adminFetch("/investments", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateInvestment(token: string, id: string, data: Payload) {
  return adminFetch(`/investments/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteInvestment(token: string, id: string) {
  return adminFetch(`/investments/${id}`, token, {
    method: "DELETE",
  });
}

export async function getReserves(token: string) {
  const json = await adminFetch("/reserves", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createReserve(token: string, data: Payload) {
  return adminFetch("/reserves", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateReserve(token: string, id: string, data: Payload) {
  return adminFetch(`/reserves/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteReserve(token: string, id: string) {
  return adminFetch(`/reserves/${id}`, token, {
    method: "DELETE",
  });
}

export async function getProjects(token: string) {
  const json = await adminFetch("/projects", token);
  return Array.isArray(json.data) ? json.data : (json.data.data || []);
}

export async function createProject(token: string, data: Payload) {
  return adminFetch("/projects", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProject(token: string, id: string, data: Payload) {
  return adminFetch(`/projects/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteProject(token: string, id: string) {
  return adminFetch(`/projects/${id}`, token, {
    method: "DELETE",
  });
}

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

async function getAdminToken() {
  // Without its own account the site shows no projects; it never tries a default password.
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return null;

  const now = Date.now();
  if (cachedToken && now < tokenExpiry) {
    return cachedToken;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ email, password })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.access_token) {
        cachedToken = data.access_token;

        tokenExpiry = now + 60 * 60 * 1000;
        return cachedToken;
      }
    }
  } catch (err) {
    console.error("Failed to get server admin token:", err);
  }
  return null;
}

export async function getPublicProjects() {
  const token = await getAdminToken();
  if (!token) {
    console.warn("Could not get admin token, returning empty array for public projects");
    return [];
  }

  try {
    const res = await fetch(`${API_BASE_URL}/projects`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json"
      },
      next: { revalidate: 60 }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch projects: ${res.statusText}`);
    }

    const json = await res.json();

    const items = json.data?.data || json.data || json;
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("Error fetching public projects:", error);
    return [];
  }
}
