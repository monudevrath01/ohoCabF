import api from "../Axios/page";

export interface CorridorQueryParams {
  period?: string;
  from?: string;
  to?: string;
  scope?: string;
  city?: string;
  direction?: string;
  serviceType?: string;
  page?: number;
  limit?: number;
}

// 1. GET /admin/analytics/corridors
export const getCorridorAnalytics = async (params?: CorridorQueryParams) => {
  const response = await api.get("/admin/analytics/corridors", { params });
  return response.data;
};

// 2. GET /admin/analytics/corridors/:corridor
export const getCorridorDetail = async (corridor: string) => {
  const response = await api.get(`/admin/analytics/corridors/${encodeURIComponent(corridor)}`);
  return response.data;
};

// 3. GET /admin/analytics/corridors/export (Downloads CSV file)
export const exportCorridorAnalytics = async (params?: CorridorQueryParams) => {
  const response = await api.get("/admin/analytics/corridors/export", {
    params,
    responseType: "blob",
  });

  // Create blob link to download CSV automatically in browser
  const blob = new Blob([response.data], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "corridor_analytics.csv");
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);

  return response.data;
};
