
import { ApiClientError } from "@/types/api";

export const SESSION_EXPIRED_EVENT = "session-expired";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError("Request cancelled.", "ABORTED", 0);
    }

    throw new ApiClientError(
      "Unable to connect to the server. Please try again.",
      "BACKEND_UNAVAILABLE",
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: any;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errorData = data?.error;

    const apiError = new ApiClientError(
      errorData?.message || "Something went wrong.",
      errorData?.code || "BACKEND_UNAVAILABLE",
      response.status,
      errorData?.fieldErrors,
      errorData?.retryAfterSeconds
    );

    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      endpoint !== "/api/auth/login"
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    throw apiError;
  }

  return (data?.success === true && data?.data !== undefined
    ? data.data
    : data) as T;
}

export function normalizeUnknownError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof Error) {
    return new ApiClientError(
      error.message,
      "BACKEND_UNAVAILABLE",
      0
    );
  }

  return new ApiClientError(
    "An unexpected error occurred.",
    "BACKEND_UNAVAILABLE",
    0
  );
}

