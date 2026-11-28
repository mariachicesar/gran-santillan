export async function register() {
  // Fail fast at server start (not at build) if production settings are missing.
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV === 'production') {
    const { checkServerEnv } = await import('./lib/env');
    checkServerEnv();
  }
}
