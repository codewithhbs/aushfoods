export class ApiError extends Error {
  constructor(message: string, public fields?: Record<string, string>) { super(message); }
}

export async function api<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
    body: isForm ? (body as FormData) : body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  if (res.status === 401 && path !== '/login') {
    window.location.assign('/admin/login');
    throw new ApiError('Signed out');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, data.fields);
  return data as T;
}
