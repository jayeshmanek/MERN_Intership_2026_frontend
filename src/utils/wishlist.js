const WISHLIST_PREFIX = 'wishlist';
const WISHLIST_EVENT = 'wishlist:changed';

const getWishlistKey = (user) => {
  if (!user?._id || !user?.role) return null;
  return `${WISHLIST_PREFIX}:${user.role}:${user._id}`;
};

const normalizeAuctionSnapshot = (auction) => ({
  _id: auction._id,
  title: auction.title,
  description: auction.description || '',
  category: auction.category || '',
  images: auction.images || [],
  basePrice: auction.basePrice ?? 0,
  currentHighestBid: auction.currentHighestBid ?? auction.basePrice ?? 0,
  status: auction.status || 'Upcoming',
  startTime: auction.startTime || null,
  endTime: auction.endTime || null,
  savedAt: new Date().toISOString()
});

const notifyWishlistChanged = (key) => {
  window.dispatchEvent(new CustomEvent(WISHLIST_EVENT, { detail: { key } }));
};

const persistWishlist = (key, items) => {
  localStorage.setItem(key, JSON.stringify(items));
  notifyWishlistChanged(key);
};

export const readWishlist = (user) => {
  const key = getWishlistKey(user);
  if (!key) return [];

  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const isAuctionWishlisted = (user, auctionId) => {
  if (!auctionId) return false;
  return readWishlist(user).some((item) => String(item._id) === String(auctionId));
};

export const toggleWishlistAuction = (user, auction) => {
  const key = getWishlistKey(user);
  if (!key || !auction?._id) return { added: false, items: readWishlist(user) };

  const current = readWishlist(user);
  const exists = current.some((item) => String(item._id) === String(auction._id));
  const next = exists
    ? current.filter((item) => String(item._id) !== String(auction._id))
    : [normalizeAuctionSnapshot(auction), ...current];

  persistWishlist(key, next);

  return { added: !exists, items: next };
};

export const removeWishlistAuction = (user, auctionId) => {
  const key = getWishlistKey(user);
  if (!key || !auctionId) return readWishlist(user);

  const next = readWishlist(user).filter((item) => String(item._id) !== String(auctionId));
  persistWishlist(key, next);
  return next;
};

export const clearWishlist = (user) => {
  const key = getWishlistKey(user);
  if (!key) return;
  localStorage.removeItem(key);
  notifyWishlistChanged(key);
};

export const replaceWishlist = (user, items) => {
  const key = getWishlistKey(user);
  if (!key) return [];
  const next = Array.isArray(items) ? items : [];
  persistWishlist(key, next);
  return next;
};

export const wishlistEventName = WISHLIST_EVENT;
export const wishlistStorageKey = getWishlistKey;