import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section>
      <h1 className="hero-title">Real-Time E Auction</h1>
      <p className="hero-sub">Secure bidding for sellers and bidders with instant live updates.</p>
      <div className="stack-row" style={{ marginTop: '16px' }}>
        <Link className="primary-btn" to="/marketplace">Explore Marketplace</Link>
        <Link className="ghost-btn" to="/register">Create Account</Link>
      </div>
    </section>
  );
}