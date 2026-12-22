import { WebSocket, WebSocketServer } from 'ws';
import type { RealTimeOrderUpdate } from './types';

declare global {
  var publishOrderUpdate: ((update: RealTimeOrderUpdate) => void) | undefined;
}

export async function startFeed() {
  const url = new URL(process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001');
  if (globalThis.publishOrderUpdate || url.protocol !== 'ws:' ||
      !['localhost', '127.0.0.1'].includes(url.hostname)) return;

  const port = process.env.PORT || '3000';
  const origins = new Set(['http://localhost:' + port, 'http://127.0.0.1:' + port]);
  const server = new WebSocketServer({
    host: '127.0.0.1', port: Number(url.port || 3001), path: url.pathname,
    maxPayload: 4096,
    verifyClient: ({ origin }: { origin: string }) => origins.has(origin),
  });
  server.on('connection', socket => {
    socket.on('error', () => socket.terminate());
    socket.on('message', data => {
      try {
        if (JSON.parse(data.toString())?.type === 'heartbeat') {
          socket.send(JSON.stringify({ type: 'heartbeat', timestamp: new Date(), payload: {} }));
        }
      } catch {
        socket.close(1007, 'Invalid JSON');
      }
    });
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.once('listening', () => {
      server.off('error', reject);
      server.on('error', error => console.error('[Realtime]', error));
      resolve();
    });
  });
  globalThis.publishOrderUpdate = payload => {
    const data = JSON.stringify({ type: 'order_update', timestamp: new Date(), payload });
    for (const socket of server.clients) {
      if (socket.readyState === WebSocket.OPEN) socket.send(data);
    }
  };
  console.log('[Realtime] Listening on', url.host);
}
