// Supabase type generation declares every RPC argument as non-nullable, but our SQL
// functions accept NULL for optional values (and normalize them). This helper makes the
// intent explicit instead of scattering casts: optional value -> SQL NULL.
export function sqlNullable<T>(value: T | null | undefined): T {
  return (value ?? null) as T;
}
