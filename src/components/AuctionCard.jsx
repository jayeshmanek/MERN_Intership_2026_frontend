import { Link } from 'react-router-dom';
import Countdown from './Countdown';
import AuctionImage from './AuctionImage';


const statusClass = {
  Live: 'status-pill status-live',
  Upcoming: 'status-pill status-upcoming',
  Ended: 'status-pill status-ended'
};

export default function AuctionCard({
  auction,
  showWishlist = false,
  isWishlisted = false,
  onToggleWishlist = null
}) {
  return (
    <article className="card">
      <div className="card-media">
        <AuctionImage
          auction={auction}
          alt="auction"
        />
        <span className={statusClass[auction.status] || 'status-pill status-ended'}>
          {auction.status}
        </span>
      </div>

      <div className="card-content">
        <h3>{auction.title}</h3>
        <p>{auction.description.slice(0, 100)}...</p>
        <div className="meta-grid">
          <span>Category: {auction.category}</span>
          <span>Base: INR {auction.basePrice}</span>
          <span>Highest: INR {auction.currentHighestBid}</span>
          <span><Countdown endTime={auction.endTime} startTime={auction.startTime} status={auction.status} /></span>
        </div>
        <div className="card-actions">
          {showWishlist && (
            <button
              className="ghost-btn"
              onClick={() => onToggleWishlist?.(auction)}
              title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <span
                className="material-symbols-outlined"
                style={{ color: isWishlisted ? '#ba1a1a' : 'var(--text-soft)' }}
              >
                {isWishlisted ? 'favorite' : 'favorite_border'}
              </span>
            </button>
          )}
          <Link className="primary-btn" to={`/auction/${auction._id}`}>View Detail</Link>
        </div>
      </div>
    </article>
  );
}
