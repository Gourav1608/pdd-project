export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    const { startFeed } = await import('./lib/realtime-server');
    await startFeed();
  }
}
