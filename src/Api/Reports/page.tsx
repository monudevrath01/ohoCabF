import api from "../Axios/page";

// Download dataset CSV report
export const downloadReportCSV = async (dataset: string) => {
  const response = await api.get(`/admin/reports/export?dataset=${dataset}`, {
    responseType: "blob",
  });
  return response.data;
};
