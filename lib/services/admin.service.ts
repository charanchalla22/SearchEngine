
import { apiRequest } from "@/lib/api-client";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: "super_admin" | "operator";
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  user: AdminUser;
}

export interface AdminMeResponse {
  user: AdminUser;
}

export const adminService = {
  login(input: AdminLoginRequest): Promise<AdminLoginResponse> {
    return apiRequest<AdminLoginResponse>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  me(signal?: AbortSignal): Promise<AdminMeResponse> {
    return apiRequest<AdminMeResponse>("/api/admin/me", {
      method: "GET",
      signal,
    });
  },

  logout(): Promise<void> {
    return apiRequest<void>("/api/auth/logout", {
      method: "POST",
    });
  },
};
