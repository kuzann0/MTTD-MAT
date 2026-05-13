import { useEffect, useState } from 'react';

export function useWebSocket(url, onUpdate) {
  const [connected, setConnected] = useState(false);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    // WebSocket connection - Phase 2
    // For MVP (Phase 1), connection is disabled
    // Uncomment when WebSocket server is ready

    /*
    const socket = new WebSocket(url);

    socket.onopen = () => {
      setConnected(true);
      console.log('WebSocket connected');
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'document.created' || data.type === 'document.updated' || data.type === 'document.deleted') {
          onUpdate?.(data);
        }
      } catch (e) {
        console.error('Error parsing WebSocket message:', e);
      }
    };

    socket.onclose = () => {
      setConnected(false);
      console.log('WebSocket disconnected');
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnected(false);
    };

    setWs(socket);
    return () => socket.close();
    */

    // For MVP Phase 1: keep disconnected to allow frontend-only development
    setConnected(false);
    return () => {};
  }, [url, onUpdate]);

  return { connected, ws };
}
