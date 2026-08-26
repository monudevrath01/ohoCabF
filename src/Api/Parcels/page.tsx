import api from "../Axios/page";

export interface SearchParcelsParams {
  flagged?: boolean;
  page?: number;
  limit?: number;
}

// 1. Search parcels with filters
export const searchParcels = async (params: SearchParcelsParams) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, value]) => value !== undefined && value !== "")
  );
  const response = await api.get("/admin/parcels", { params: cleanParams });
  return response.data;
};
