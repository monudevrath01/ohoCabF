import api from "../Axios/page";

export interface BroadcastParams {
  title: string;
  body: string;
  channels?: string[];
  audience?: any;
}

// 1. Get system config
export const getConfig = async () => {
  const response = await api.get("/admin/config");
  return response.data;
};

// 2. Update system config
export const updateConfig = async (settings: Record<string, any>) => {
  const response = await api.put("/admin/config", settings);
  return response.data;
};

// 3. Send broadcast notification
export const sendBroadcast = async ({ title, body, channels, audience }: BroadcastParams) => {
  const response = await api.post("/admin/broadcast", { title, body, channels, audience });
  return response.data;
};
