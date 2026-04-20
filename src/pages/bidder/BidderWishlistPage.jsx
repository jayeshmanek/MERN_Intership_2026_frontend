import { useEffect } from 'react';
import toast from 'react-hot-toast';
import AuctionCard from '../../components/AuctionCard';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../hooks/useWishlist';

export default function BidderWishlistPage() {
  const { user } = useAuth();
  const { wishlistItems, isWishlisted, toggleWishlist, clearAllWishlist, syncWishlistFromApi } = useWishlist(user);

  useEffect(() => {
    syncWishlistFromApi().catch(() => {});
  }, [syncWishlistFromApi]);

  const handleToggleWishlist = (auction) => {
    const result = toggleWishlist(auction);
    toast.success(result.added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div>
          <h2>My Wishlist</h2>
          <p className="muted" style={{ marginTop: '4px' }}>Saved auctions for quick access.</p>
        </div>
        {wishlistItems.length > 0 && (
          <button className="danger-btn" onClick={clearAllWishlist}>Clear Wishlist</button>
        )}
      </div>

      {wishlistItems.length === 0 && (
        <div className="empty-state" style={{ marginTop: '16px' }}>
          No wishlist items yet. Add auctions from marketplace or auction detail.
        </div>
      )}

      {wishlistItems.length > 0 && (
        <div className="market-grid" style={{ marginTop: '16px' }}>
          {wishlistItems.map((auction) => (
            <AuctionCard
              key={auction._id}
              auction={auction}
              showWishlist
              isWishlisted={isWishlisted(auction._id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}