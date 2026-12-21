import { getApiBaseUrl } from "../config/api";
import { fetchWithTimeout } from "../utils/fetchWithTimeout";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export class ApiClient {
  private baseUrl: string;
  private timeoutMs: number;
  private defaultHeaders: Record<string, string>;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = options.baseUrl ?? getApiBaseUrl();
    this.timeoutMs = options.timeoutMs ?? 10000;
    this.defaultHeaders = {
      "Content-Type": "application/json",
      ...options.headers,
    };
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    extraHeaders?: Record<string, string>,
    responseType: "json" | "text" = "json"
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const init: RequestInit = {
      method,
      headers: {
        ...this.defaultHeaders,
        ...extraHeaders,
      },
    };

    if (body !== undefined && (method === "POST" || method === "PUT" || method === "PATCH")) {
      init.body = JSON.stringify(body);
    }

    const response = await fetchWithTimeout(url, init, this.timeoutMs);

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`API error: ${response.status} ${text}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (responseType === "text") {
      return (await response.text()) as T;
    }

    return response.json();
  }

  get<T>(path: string, extraHeaders?: Record<string, string>): Promise<T> {
    return this.request<T>("GET", path, undefined, extraHeaders);
  }

  getText(path: string, extraHeaders?: Record<string, string>): Promise<string> {
    return this.request<string>("GET", path, undefined, extraHeaders, "text");
  }

  post<T>(path: string, body?: unknown, extraHeaders?: Record<string, string>): Promise<T> {
    return this.request<T>("POST", path, body, extraHeaders);
  }

  put<T>(path: string, body?: unknown, extraHeaders?: Record<string, string>): Promise<T> {
    return this.request<T>("PUT", path, body, extraHeaders);
  }

  patch<T>(path: string, body?: unknown, extraHeaders?: Record<string, string>): Promise<T> {
    return this.request<T>("PATCH", path, body, extraHeaders);
  }

  delete<T>(path: string, extraHeaders?: Record<string, string>): Promise<T> {
    return this.request<T>("DELETE", path, undefined, extraHeaders);
  }
}

export const apiClient = new ApiClient();
