import api from "../Axios/page";

export interface SearchUsersParams {
  q?: string;
  verification?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UserSuspensionParams {
  id: string;
  action: "suspend" | "unsuspend";
  reason?: string;
}

// 1. Search / browse users
export const searchUsers = async (params: SearchUsersParams) => {
  // Clean up empty params
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
  );
  const response = await api.get("/admin/users", { params: cleanParams });
  return response.data;
};

// 2. Full user profile
export const getUserProfile = async (id: string) => {
  const response = await api.get(`/admin/users/${id}`);
  return response.data;
};

// 3. Suspend / unsuspend user
export const suspendUser = async ({ id, action, reason }: UserSuspensionParams) => {
  const response = await api.post(`/admin/users/${id}/suspend`, {
    action,
    reason,
  });
  return response.data;
};

// 4. Force user re-verification
export const forceReVerifyUser = async (id: string) => {
  const response = await api.post(`/admin/users/${id}/force-re-verify`);
  return response.data;
};
