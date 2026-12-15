const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function getToken(): string | null {
  return localStorage.getItem('cardj_token');
}

export function setToken(token: string): void {
  localStorage.setItem('cardj_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('cardj_token');
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const mensajeError = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Error ${response.status} en la petición`;
    throw new Error(mensajeError);
  }

  return data as T;
}