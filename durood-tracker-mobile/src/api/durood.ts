import { apiFetch } from './client';
import { API_ENDPOINTS } from '@/constants/config';
import type { DashboardResponse, SubmitPayload, SubmitResponse } from '@/types/durood';

export async function fetchDashboard(): Promise<DashboardResponse> {
  return apiFetch<DashboardResponse>(API_ENDPOINTS.dashboard);
}

export async function submitDurood(payload: SubmitPayload): Promise<SubmitResponse> {
  return apiFetch<SubmitResponse>(API_ENDPOINTS.submit, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
