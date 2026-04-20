import { useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { readWishlist, replaceWishlist } from '../utils/wishlist';

const POLL_MS = 30000;

const toWishlistSnapshot = (auction, previous = {}) => ({
  _id: auction._id,
  title: auction.title,
  description: auction.description || previous.description || '',
  category: auction.category || previous.category || '',
  images: auction.images || previous.images || [],
  basePrice: auction.basePrice ?? previous.basePrice ?? 0,
  currentHighestBid: auction.currentHighestBid ?? previous.currentHighestBid ?? auction.basePrice ?? 0,
  status: auction.status || previous.status || 'Upcoming',
  startTime: auction.startTime || previous.startTime || null,
  endTime: auction.endTime || previous.endTime || null,
  savedAt: previous.savedAt || new Date().toISOString()
});

export const useBidderWishlistLiveNotifications = (user) => {
  useEffect(() => {
    if (user?.role !== 'Bidder') return undefined;

    let active = true;

    const checkWishlistStatuses = async () => {
      const current = readWishlist(user);
      if (!current.length || !active) return;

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

      if (!active) return;

      const next = current.map((item) => {
        const found = results.find((result) => String(result.previous._id) === String(item._id));
        if (!found?.ok) return item;
        const latest = toWishlistSnapshot(found.auction, item);

        if (item.status === 'Upcoming' && latest.status === 'Live') {
          toast.success(`Wishlist alert: "${latest.title}" is now live.`);
        }

        return latest;
      });

      const changed = next.some((item, idx) => {
        const prev = current[idx];
        return (
          item.status !== prev.status ||
          item.currentHighestBid !== prev.currentHighestBid ||
          item.endTime !== prev.endTime ||
          item.startTime !== prev.startTime
        );
      });

      if (changed) {
        replaceWishlist(user, next);
      }
    };

    checkWishlistStatuses();
    const timer = setInterval(checkWishlistStatuses, POLL_MS);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user]);
};