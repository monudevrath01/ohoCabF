import api from "../Axios/page";

export interface ApplyModerationActionParams {
  id: string;
  action: string;
  reason?: string;
}

// 1. Get flagged moderation items
export const getFlaggedItems = async () => {
  const response = await api.get("/admin/moderation");
  return response.data;
};

// 2. Apply moderation action
export const applyModerationAction = async ({ id, action, reason }: ApplyModerationActionParams) => {
  const response = await api.post(`/admin/moderation/${id}/action`, { action, reason });
  return response.data;
};