import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import {
  clearWishlist,
  isAuctionWishlisted,
  readWishlist,
  replaceWishlist,
  removeWishlistAuction,
  toggleWishlistAuction,
  wishlistEventName,
  wishlistStorageKey
} from '../utils/wishlist';

export const useWishlist = (user) => {
  const [items, setItems] = useState(() => readWishlist(user));

  const refresh = useCallback(() => {
    setItems(readWishlist(user));
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const key = wishlistStorageKey(user);
    if (!key) {
      setItems([]);
      return undefined;
    }

    const onCustomChange = (event) => {
      if (event?.detail?.key === key) refresh();
    };

    const onStorageChange = (event) => {
      if (event.key === key) refresh();
    };

    window.addEventListener(wishlistEventName, onCustomChange);
    window.addEventListener('storage', onStorageChange);
    return () => {
      window.removeEventListener(wishlistEventName, onCustomChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, [refresh, user]);

  const canUseWishlist = useMemo(
    () => user?.role === 'Bidder' || user?.role === 'Seller',
    [user]
  );

  const isWishlisted = useCallback((auctionId) => isAuctionWishlisted(user, auctionId), [user]);

  const toggleWishlist = useCallback(
    (auction) => {
      const result = toggleWishlistAuction(user, auction);
      setItems(result.items);
      return result;
    },
    [user]
  );

  const removeWishlist = useCallback(
    (auctionId) => {
      const next = removeWishlistAuction(user, auctionId);
      setItems(next);
      return next;
    },
    [user]
  );

  const clearAllWishlist = useCallback(() => {
    clearWishlist(user);
    setItems([]);
  }, [user]);

  const syncWishlistFromApi = useCallback(async () => {
    const current = readWishlist(user);
    if (!current.length) return { updated: false, count: 0 };

    const results = await Promise.all(
      current.map(async (item) => {
        try {
          const res = await api.get(`/marketplace/${item._id}`);
          return { ok: true, auction: res.data.auction, previous: item };
        } catch {
          return { ok: false, previous: item };
        }
      })
    );

    const next = current.map((item) => {
      const found = results.find((result) => String(result.previous._id) === String(item._id));
      if (!found?.ok) return item;

      const latest = found.auction;
      return {
        _id: latest._id,
        title: latest.title,
        description: latest.description || '',
        category: latest.category || '',
        images: latest.images || [],
        basePrice: latest.basePrice ?? 0,
        currentHighestBid: latest.currentHighestBid ?? latest.basePrice ?? 0,
        status: latest.status || 'Upcoming',
        startTime: latest.startTime || null,
        endTime: latest.endTime || null,
        savedAt: item.savedAt || new Date().toISOString()
      };
    });

    const changed = next.some((item, idx) => {
      const prev = current[idx];
      return (
        item.title !== prev.title ||
        item.description !== prev.description ||
        item.category !== prev.category ||
        JSON.stringify(item.images || []) !== JSON.stringify(prev.images || []) ||
        item.basePrice !== prev.basePrice ||
        item.currentHighestBid !== prev.currentHighestBid ||
        item.status !== prev.status ||
        item.startTime !== prev.startTime ||
        item.endTime !== prev.endTime
      );
    });

    if (!changed) return { updated: false, count: current.length };

    replaceWishlist(user, next);
    setItems(next);
    return { updated: true, count: next.length };
  }, [user]);

  return {
    canUseWishlist,
    wishlistItems: items,
    isWishlisted,
    toggleWishlist,
    removeWishlist,
    clearAllWishlist,
    refreshWishlist: refresh,
    syncWishlistFromApi
  };
};