import { API_BASE_URL, API_ENDPOINTS } from '@/constants/config';
import { useAuthStore } from '@/store/authStore';

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildUrl(path: string): string {
  return `${API_BASE_URL.replace(/\/$/, '')}${path}`;
}

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = buildUrl(path);
  const token = useAuthStore.getState().token;

  const authHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (token) {
    authHeaders['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...authHeaders,
        ...options?.headers,
      },
    });
  } catch {
    throw new ApiError(
      `Cannot reach API at ${API_BASE_URL}. ` +
        'Ensure Next.js is running and EXPO_PUBLIC_API_BASE_URL points to your deployed site (or LAN IP:3000 for local dev).',
      0,
    );
  }

  // Intercept 401 Unauthorized to trigger logout
  if (response.status === 401) {
    useAuthStore.getState().logoutSession();
  }

  let data: T & { success?: boolean; error?: string };
  try {
    data = await response.json();
  } catch {
    throw new ApiError(`Invalid JSON from API (${response.status})`, response.status);
  }

  if (!response.ok && !data.success) {
    throw new ApiError(data.error || `Request failed with status ${response.status}`, response.status);
  }

  return data as T;
}

/** Verify mobile can reach the same database-backed API as the website */
export async function verifyApiConnection(): Promise<{
  connected: boolean;
  databaseReady: boolean;
  totalCount?: number;
  error?: string;
}> {
  try {
    const data = await apiFetch<{
      success: boolean;
      databaseReady?: boolean;
      totalCount?: number;
      error?: string;
    }>(API_ENDPOINTS.dashboard);

    return {
      connected: true,
      databaseReady: data.success && data.databaseReady !== false,
      totalCount: data.totalCount,
      error: data.error,
    };
  } catch (err) {
    return {
      connected: false,
      databaseReady: false,
      error: err instanceof Error ? err.message : 'Connection failed',
    };
  }
}
