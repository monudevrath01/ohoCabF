import api from "../Axios/page";

export interface UpdateContentParams {
  type: string;
  body: string;
  publish?: boolean;
}

// 1. Get content document by type (faq, terms, privacy, disclaimer)
export const getContentDoc = async (type: string) => {
  const response = await api.get(`/admin/content/${type}`);
  return response.data;
};

// 2. Update content document
export const updateContentDoc = async ({ type, body, publish }: UpdateContentParams) => {
  const response = await api.put(`/admin/content/${type}`, { body, publish });
  return response.data;
};
