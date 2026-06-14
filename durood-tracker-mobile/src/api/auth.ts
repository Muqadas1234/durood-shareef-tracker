import { apiFetch } from './client';
import { API_ENDPOINTS } from '@/constants/config';
import type { UserProfile } from '@/store/authStore';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: UserProfile & { isVerified: boolean };
  error?: string;
  message?: string;
}

export interface SignupResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export async function loginApi(email: string, password?: string, isGoogle = false, fullName?: string, googleIdToken?: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>(API_ENDPOINTS.login, {
    method: 'POST',
    body: JSON.stringify({ email, password, isGoogle, full_name: fullName, googleIdToken }),
  });
}

export async function signupApi(
  email: string,
  password?: string,
  fullName?: string,
  studentId?: string,
  phone?: string,
  isGoogle = false,
): Promise<SignupResponse> {
  return apiFetch<SignupResponse>(API_ENDPOINTS.signup, {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
      full_name: fullName,
      student_id: studentId,
      phone,
      isGoogle,
    }),
  });
}

export async function verifyEmailApi(email: string, code: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>(API_ENDPOINTS.verify, {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export async function resendCodeApi(email: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>(API_ENDPOINTS.resend, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function forgotPasswordApi(email: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>(API_ENDPOINTS.forgotPassword, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordApi(email: string, code: string, newPassword?: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>(API_ENDPOINTS.resetPassword, {
    method: 'POST',
    body: JSON.stringify({ email, code, newPassword }),
  });
}

export async function getMeApi(): Promise<ApiResponse<{ user: UserProfile }>> {
  return apiFetch<ApiResponse<{ user: UserProfile }>>(API_ENDPOINTS.me);
}

export async function changePasswordApi(currentPassword: string, newPassword: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function updateProfileApi(fullName: string): Promise<ApiResponse> {
  return apiFetch<ApiResponse>('/api/auth/update-profile', {
    method: 'POST',
    body: JSON.stringify({ fullName }),
  });
}
