import api from "../Axios/page";

export interface SearchBookingsParams {
  q?: string;
  type?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface CancelBookingParams {
  id: string;
  reason?: string;
}

// 1. Search/browse bookings
export const searchBookings = async (params: SearchBookingsParams) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
  );
  const response = await api.get("/admin/bookings", { params: cleanParams });
  return response.data;
};

// 2. Admin cancel booking
export const cancelBooking = async ({ id, reason }: CancelBookingParams) => {
  const response = await api.post(`/admin/bookings/${id}/cancel`, { reason });
  return response.data;
};
