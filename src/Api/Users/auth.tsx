import api from "../Axios/page";

export interface RegisterParams {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone: string;
  password?: string;
  role?: "rider" | "driver" | "admin";
}

export interface LoginParams {
  phone: string;
  password?: string;
}

export interface UpdateProfileParams {
  name?: string;
  email?: string;
  bio?: string;
  gender?: string;
  photo?: string;
}

// Custom Password Registration
// POST /auth/register
export const registerUser = async (params: RegisterParams) => {
  const response = await api.post("/auth/register", params);
  return response.data;
};

// Custom Password Login
// POST /auth/login
export const loginUser = async (params: LoginParams) => {
  const response = await api.post("/auth/login", params);
  return response.data;
};

// 1. Request OTP (User Register/Login Step 1)
// POST /auth/otp/request
export const requestUserOtp = async (phone: string) => {
  const response = await api.post("/auth/otp/request", { phone });
  return response.data;
};

// 2. Verify OTP (User Register/Login Step 2)
// POST /auth/otp/verify
export const verifyUserOtp = async (requestId: string, code: string) => {
  const response = await api.post("/auth/otp/verify", { requestId, code });
  return response.data;
};

// 3. Get Current User Profile (GET /me)
export const getCurrentUserProfile = async () => {
  const response = await api.get("/me");
  return response.data;
};

// 4. Update Current User Profile (PATCH /me)
export const updateUserProfile = async (profileData: UpdateProfileParams) => {
  const response = await api.patch("/me", profileData);
  return response.data;
};

// 5. Get Public Profile of another user (GET /users/:id)
export const getPublicUserProfile = async (id: string) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};
