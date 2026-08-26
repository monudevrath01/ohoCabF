import api from "../Axios/page";

// Step 1 - Login
export const adminLogin = async (email: string, password: string) => {
  const response = await api.post("/admin/auth/login", {
    email,
    password,
  });

  return response.data;
};

// Step 2 - Verify MFA
export const verifyMFA = async (mfaToken: string, code: string) => {
  const response = await api.post("/admin/auth/mfa", {
    mfaToken,
    code,
  });

  return response.data;
};

// Forgot Password - Send OTP Code
export const adminForgotPassword = async (email: string) => {
  const response = await api.post("/admin/auth/forgot-password", {
    email,
  });

  return response.data;
};

// Reset Password - Verify OTP & Set New Password
export const adminResetPassword = async (email: string, code: string, newPassword: string) => {
  const response = await api.post("/admin/auth/reset-password", {
    email,
    code,
    newPassword,
  });

  return response.data;
};

// Change Password (Authenticated Admin)
export const adminChangePassword = async (oldPassword: string, newPassword: string) => {
  const response = await api.post("/admin/auth/change-password", {
    oldPassword,
    newPassword,
  });

  return response.data;
};