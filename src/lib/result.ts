// Every Server Action returns a Result instead of throwing to the client.
export type ActionError = {
  code: string;
  message: string;
};

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: ActionError };

export function ok<T>(data: T): Result<T>;
export function ok(): Result<void>;
export function ok<T>(data?: T): Result<T | void> {
  return { ok: true, data };
}

export function fail(code: string, message: string): Result<never> {
  return { ok: false, error: { code, message } };
}
