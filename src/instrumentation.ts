// Runs once when the server starts: fail fast with a clear message if any env var is missing.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./lib/env');
    await import('./lib/env.server');
  }
}
