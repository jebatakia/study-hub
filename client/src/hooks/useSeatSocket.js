import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

/**
 * Join the space's room and call onUpdate({ seat_id, status }) on every `seat:updated` event.
 * FR-RT-02: open seat maps update without a page reload.
 */
export default function useSeatSocket(spaceId, onUpdate) {
  const handler = useRef(onUpdate);
  handler.current = onUpdate;

  useEffect(() => {
    if (!spaceId) return undefined;
    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => socket.emit('space:join', spaceId));
    socket.on('seat:updated', (payload) => handler.current?.(payload));
    return () => {
      socket.emit('space:leave', spaceId);
      socket.disconnect();
    };
  }, [spaceId]);
}
