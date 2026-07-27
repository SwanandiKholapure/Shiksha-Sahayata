const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${normalizedPath}` : normalizedPath;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      API_BASE
        ? "Could not reach the API. Check that VITE_API_URL on Vercel points to your Render backend URL."
        : "Could not reach the API. Set VITE_API_URL to your Render backend URL when the frontend is deployed separately."
    );
  }

  return response.json() as Promise<T>;
}

export async function apiFetch<T = unknown>(
  path: string,
  init?: RequestInit
): Promise<{ response: Response; data: T }> {
  const response = await fetch(apiUrl(path), init);
  const data = await parseJsonResponse<T>(response);
  return { response, data };
}
