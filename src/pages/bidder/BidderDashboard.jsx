import { Link } from 'react-router-dom';

export default function BidderDashboard() {
  return (
    <section>
      <div className="dashboard-hero">
        
        <div className="dashboard-hero-content">
          <span className="dashboard-kicker">E Auction Bidder Panel</span>

          <h1 
            className="hero-title" 
            style={{ fontSize: '2.4rem' }}
          >
            Bid With Confidence on E Auction
          </h1>

          <p className="hero-sub">
            Discover verified listings, track your bidding history, and stay ready when your favorite upcoming auction goes live.
          </p>

          <div className="stack-row" style={{ marginTop: '16px' }}>
            <Link className="primary-btn" to="/marketplace">Browse Auctions</Link>
            <Link className="ghost-btn" to="/bidder/my-bids">My Bids</Link>
            <Link className="ghost-btn" to="/bidder/wishlist">Wishlist</Link>
          </div>
        </div>

        <div className="dashboard-hero-media">
          <img
            src="/e-auction-hero.svg"
            alt="E Auction bidder dashboard"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain"
            }}
          />
        </div>

      </div>

      <div className="dashboard-info-grid">
        
        <div className="panel">
          <h3 style={{ color: 'var(--primary)' }}>Bid Strategy</h3>
          <p className="muted" style={{ marginTop: '8px' }}>
            Track live price movement and set a clear maximum target before the final minutes of an auction.
          </p>
        </div>

        <div className="panel">
          <h3 style={{ color: 'var(--primary)' }}>Wishlist Alerts</h3>
          <p className="muted" style={{ marginTop: '8px' }}>
            Save upcoming auctions to wishlist and receive notifications when they become Live.
          </p>
        </div>

      </div>
    </section>
  );
}