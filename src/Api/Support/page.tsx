import api from "../Axios/page";

export interface SearchTicketsParams {
  status?: string;
  page?: number;
  limit?: number;
}

export interface ResolveTicketParams {
  id: string;
  status?: string;
  resolution?: string;
}

// 1. Get support tickets
export const getTickets = async (params: SearchTicketsParams) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
  );
  const response = await api.get("/admin/tickets", { params: cleanParams });
  return response.data;
};

// 2. Resolve support ticket
export const resolveTicket = async ({ id, status, resolution }: ResolveTicketParams) => {
  const response = await api.post(`/admin/tickets/${id}/resolve`, { status, resolution });
  return response.data;
};
