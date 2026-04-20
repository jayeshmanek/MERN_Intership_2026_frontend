import { io } from 'socket.io-client';

let socket = null;

export const initSocket = (token = null) => {
  if (socket && socket.connected) {
    console.log('🔌 [Socket] Already connected');
    return socket;
  }

  const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  
  console.log('🔌 [Socket] Initializing connection to:', socketUrl);
  
  socket = io(socketUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    auth: token ? { token } : {},
    transports: ['websocket', 'polling'],
    path: '/socket.io'
  });

  socket.on('connect', () => {
    console.log('✅ [Socket] Connected:', { socketId: socket.id });
  });

  socket.on('connect_error', (error) => {
    console.error('❌ [Socket] Connection error:', error.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('👋 [Socket] Disconnected:', reason);
  });

  socket.on('error', (error) => {
    console.error('❌ [Socket] Error:', error);
  });

  return socket;
};

export const getSocket = () => socket;

export const joinAuction = (auctionId) => {
  if (!socket || !socket.connected) {
    console.warn('⚠️ [Socket] Not connected, cannot join auction');
    return;
  }
  console.log('📍 [Socket] Joining auction:', auctionId);
  socket.emit('joinAuction', { auctionId });
};

export const leaveAuction = (auctionId) => {
  if (!socket || !socket.connected) return;
  console.log('👋 [Socket] Leaving auction:', auctionId);
  socket.emit('leaveAuction', { auctionId });
};

export const placeBid = (auctionId, bidAmount) => {
  if (!socket || !socket.connected) {
    console.error('❌ [Socket] Not connected, cannot place bid');
    return;
  }
  console.log('💰 [Socket] Placing bid:', { auctionId, bidAmount });
  socket.emit('placeBid', { auctionId, bidAmount });
};

export const onBidAccepted = (callback) => {
  if (socket) socket.on('bidAccepted', callback);
};

export const onBidRejected = (callback) => {
  if (socket) socket.on('bidRejected', callback);
};

export const onAuctionStateRefresh = (callback) => {
  if (socket) socket.on('refreshAuctionState', callback);
};

export const disconnectSocket = () => {
  if (socket) {
    console.log('🔌 [Socket] Disconnecting');
    socket.disconnect();
    socket = null;
  }
};
