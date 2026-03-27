const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
  }
}

export async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new ApiError(`Request failed: ${response.status}`, response.status);
  }

  return response.json() as Promise<T>;
}

export async function fetchStream(path: string): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${path}`, { cache: 'no-store' });
  if (!response.ok || !response.body) {
    throw new ApiError(`Streaming request failed: ${response.status}`, response.status);
  }

  return response;
}

export async function postBinary(path: string, payload: ArrayBuffer): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: payload,
  });

  if (!response.ok) {
    throw new ApiError(`Upload request failed: ${response.status}`, response.status);
  }

  return response;
}
