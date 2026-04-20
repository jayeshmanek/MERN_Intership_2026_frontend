import { io } from 'socket.io-client';
import { useEffect, useRef } from 'react';

export const useAuctionSocket = ({ token, auctionId, onBidAccepted, onBidRejected, onAuctionEnded, onRefresh }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!auctionId) return undefined;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: token ? { token } : undefined,
      transports: ['websocket', 'polling']
    });

    socket.emit('joinAuction', { auctionId });
    socket.on('bidAccepted', onBidAccepted);
    socket.on('bidRejected', onBidRejected);
    socket.on('auctionEnded', onAuctionEnded);
    socket.on('refreshAuctionState', onRefresh);

    socketRef.current = socket;

    return () => {
      socket.emit('leaveAuction', { auctionId });
      socket.disconnect();
    };
  }, [token, auctionId, onBidAccepted, onBidRejected, onAuctionEnded, onRefresh]);

  return socketRef;
};