import api from "../Axios/page";

// 1. GET /admin/verification/queue?status=manual_review
export const getVerificationQueue = async (status?: string) => {
  const params: Record<string, string> = {};
  if (status && status !== "all") {
    params.status = status;
  }
  const response = await api.get("/admin/verification/queue", { params });
  return response.data;
};

// 2. GET /admin/verification/:caseId
export const getVerificationCase = async (caseId: string) => {
  const response = await api.get(`/admin/verification/${caseId}`);
  return response.data;
};

// 3. POST /admin/verification/:caseId/approve
export const approveVerification = async (caseId: string, reason?: string) => {
  const response = await api.post(`/admin/verification/${caseId}/approve`, {
    reason,
  });
  return response.data;
};

// 4. POST /admin/verification/:caseId/reject
export const rejectVerification = async (
  caseId: string,
  reasonCode: string,
  note?: string
) => {
  const response = await api.post(`/admin/verification/${caseId}/reject`, {
    reasonCode,
    note,
  });
  return response.data;
};

// 5. POST /admin/users/:id/block-publishing
export const blockUserPublishing = async (userId: string, reason?: string) => {
  const response = await api.post(`/admin/users/${userId}/block-publishing`, {
    reason,
  });
  return response.data;
};
