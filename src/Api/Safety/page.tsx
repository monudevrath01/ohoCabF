import api from "../Axios/page";

export interface SearchSosParams {
  page?: number;
  limit?: number;
}

export interface UpdateSosStateParams {
  id: string;
  state: string;
  notes?: string;
}

// 1. Fetch safety/SOS incidents
export const getSosIncidents = async (params: SearchSosParams) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
  );
  const response = await api.get("/admin/safety/incidents", { params: cleanParams });
  return response.data;
};

// 2. Update SOS incident state / add notes
export const updateSosIncidentState = async ({ id, state, notes }: UpdateSosStateParams) => {
  const response = await api.post(`/admin/safety/incidents/${id}/state`, { state, notes });
  return response.data;
};
