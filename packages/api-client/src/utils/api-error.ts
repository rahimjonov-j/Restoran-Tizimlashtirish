/** Thrown by resolvers.ts; translated into an HTTP response by handlers.ts and into a rejected promise by client.ts's inline transport. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface NormalizedApiError {
  status: number;
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

/**
 * Normalizes both shapes an API failure can arrive in on the consumer side:
 * an ApiError thrown directly (inline mock transport) or an axios error wrapping
 * the JSON error body handlers.ts sent (msw transport / real backend).
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (error instanceof ApiError) {
    return { status: error.status, message: error.message, code: error.code, details: error.details };
  }
  const maybeAxios = error as { response?: { status?: number; data?: { message?: string; code?: string; details?: Record<string, unknown> } } };
  if (maybeAxios?.response) {
    return {
      status: maybeAxios.response.status ?? 500,
      message: maybeAxios.response.data?.message ?? "Kutilmagan xatolik yuz berdi",
      code: maybeAxios.response.data?.code,
      details: maybeAxios.response.data?.details,
    };
  }
  return { status: 0, message: "Tarmoqqa ulanib bo'lmadi", code: 'NETWORK_ERROR' };
}
