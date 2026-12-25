
export interface ApiErrorBody {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
  retryAfterSeconds?: number;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
}

export class ApiClientError extends Error {
  code: string;
  status: number;
  fieldErrors?: Record<string, string>;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    code: string,
    status: number,
    fieldErrors?: Record<string, string>,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface ApiRequestOptions extends RequestInit {
  skipSessionExpiryEvent?: boolean;
}
