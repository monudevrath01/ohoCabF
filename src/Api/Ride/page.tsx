import api from "../Axios/page";

export interface SearchRidesParams {
    q?: string;
    status?: string;
    type?: string;
    service?: string;
    page?: number;
    limit?: number;
}

export interface CancelRideParams {
    id: string;
    reason?: string;
}

// 1. Search rides with filters and pagination
export const searchRides = async (params: SearchRidesParams) => {
    // Clean up empty params
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
    );
    const response = await api.get("/admin/rides", { params: cleanParams });
    return response.data;
};

// 2. Admin cancel a ride
export const cancelRide = async ({ id, reason }: CancelRideParams) => {
    const response = await api.post(`/admin/rides/${id}/cancel`, { reason });
    return response.data;
};
