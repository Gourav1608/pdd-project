'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { WebSocketMessage, RealTimeOrderUpdate, AccountBalanceUpdate } from '@/lib/types';

interface UseRealtimeOptions {
  onOrderUpdate?: (update: RealTimeOrderUpdate) => void;
  onBalanceUpdate?: (update: AccountBalanceUpdate) => void;
  onKillSwitch?: (data: unknown) => void;
  onSystemAlert?: (alert: unknown) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

interface UseRealtimeReturn {
  isConnected: boolean;
  lastMessage: WebSocketMessage | null;
  sendMessage: (type: string, payload: unknown) => void;
  reconnect: () => void;
  disconnect: () => void;
}

export function useRealtime(options: UseRealtimeOptions = {}): UseRealtimeReturn {
  const {
    reconnectInterval = 5000,
    maxReconnectAttempts = 10,
  } = options;

  const handlers = useRef(options);
  useEffect(() => { handlers.current = options; });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const mountedRef = useRef(true);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';
    const ws = new WebSocket(wsUrl);
    let heartbeat: ReturnType<typeof setInterval>;

    ws.onopen = () => {
      if (wsRef.current !== ws) return;
      console.log('[Realtime] Connected');
      setIsConnected(true);
      reconnectAttemptsRef.current = 0;

      // Send heartbeat
      heartbeat = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'heartbeat', payload: {}, timestamp: new Date().toISOString() }));
        } else {
          clearInterval(heartbeat);
        }
      }, 30000);
    };

    ws.onmessage = (event) => {
      if (wsRef.current !== ws) return;
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        setLastMessage(message);

        switch (message.type) {
          case 'order_update':
            handlers.current.onOrderUpdate?.(message.payload as RealTimeOrderUpdate);
            break;
          case 'balance_update':
            handlers.current.onBalanceUpdate?.(message.payload as AccountBalanceUpdate);
            break;
          case 'kill_switch':
            handlers.current.onKillSwitch?.(message.payload);
            break;
          case 'system_alert':
            handlers.current.onSystemAlert?.(message.payload);
            break;
          case 'heartbeat':
            // Heartbeat received
            break;
        }
      } catch (error) {
        console.error('[Realtime] Failed to parse message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('[Realtime] Error:', error);
    };

    ws.onclose = () => {
      clearInterval(heartbeat);
      if (wsRef.current !== ws) return;
      wsRef.current = null;
      console.log('[Realtime] Disconnected');
      setIsConnected(false);

      if (mountedRef.current && reconnectAttemptsRef.current < maxReconnectAttempts) {
        reconnectAttemptsRef.current++;
        console.log(`[Realtime] Reconnecting... (attempt ${reconnectAttemptsRef.current})`);
        reconnectTimeoutRef.current = setTimeout(connect, reconnectInterval);
      }
    };

    wsRef.current = ws;
  }, [
    reconnectInterval,
    maxReconnectAttempts,
  ]);

  const disconnect = useCallback(() => {
    mountedRef.current = false;
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    mountedRef.current = true;
    reconnectAttemptsRef.current = 0;
    connect();
  }, [connect, disconnect]);

  const sendMessage = useCallback((type: string, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type,
        payload,
        timestamp: new Date().toISOString(),
      }));
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // Defer opening until after React's development mount/cleanup cycle.
    const initial = setTimeout(connect, 0);
    return () => {
      clearTimeout(initial);
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    reconnect,
    disconnect,
  };
}

export function useOrderUpdates() {
  const [updates, setUpdates] = useState<RealTimeOrderUpdate[]>([]);

  const { isConnected } = useRealtime({
    onOrderUpdate: (update) => {
      setUpdates(prev => [update, ...prev.slice(0, 99)]);
    },
  });

  return { updates, isConnected, clearUpdates: () => setUpdates([]) };
}

export function useBalanceUpdates() {
  const [balances, setBalances] = useState<Map<string, AccountBalanceUpdate>>(new Map());

  const { isConnected } = useRealtime({
    onBalanceUpdate: (update) => {
      setBalances(prev => new Map(prev).set(update.accountId, update));
    },
  });

  return {
    balances: Array.from(balances.values()),
    getBalance: (accountId: string) => balances.get(accountId),
    isConnected,
  };
}