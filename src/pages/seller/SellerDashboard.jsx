import { Link } from 'react-router-dom';

export default function SellerDashboard() {
  return (
    <section>
      <div className="dashboard-hero">

        <div className="dashboard-hero-content">
          <span className="dashboard-kicker">E Auction Seller Panel</span>

          <h1 
            className="hero-title" 
            style={{ fontSize: '2.4rem' }}
          >
            Sell Smarter With E Auction
          </h1>

          <p className="hero-sub">
            Publish premium listings, monitor active bidder demand, and manage your auctions from one professional control center.
          </p>

          <div className="stack-row" style={{ marginTop: '16px' }}>
            <Link className="primary-btn" to="/seller/create-auction">Create Auction</Link>
            <Link className="ghost-btn" to="/seller/my-auctions">My Auctions</Link>
            <Link className="ghost-btn" to="/seller/wishlist">Wishlist</Link>
          </div>
        </div>

        <div className="dashboard-hero-media">
          <img
            src="/e-auction-hero.svg"
            alt="E Auction seller dashboard"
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
          <h3 style={{ color: 'var(--primary)' }}>Listing Standards</h3>
          <p className="muted" style={{ marginTop: '8px' }}>
            Use clear titles, strong descriptions, and quality images to improve bidder trust and final winning price.
          </p>
        </div>

        <div className="panel">
          <h3 style={{ color: 'var(--primary)' }}>Live Market Timing</h3>
          <p className="muted" style={{ marginTop: '8px' }}>
            Launch upcoming listings at high-traffic times and monitor transitions to Live for maximum bid activity.
          </p>
        </div>

      </div>
    </section>
  );
}