import api from "../Axios/page";

export const getAdminDashboard = async (params?: { period?: string }) => {
  const response = await api.get("/admin/dashboard", { params });
  return response.data;
};
