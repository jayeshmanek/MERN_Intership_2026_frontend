import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLinks = {
  Admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/admin/users', label: 'Users', icon: 'group' },
    { to: '/admin/auctions', label: 'Auctions', icon: 'gavel' },
    { to: '/admin/bids', label: 'Bid Logs', icon: 'monitoring' },
    { to: '/admin/logs', label: 'Activity', icon: 'history' }
  ],
  Seller: [
    { to: '/seller/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/seller/create-auction', label: 'Create Auction', icon: 'add_circle' },
    { to: '/seller/my-auctions', label: 'My Auctions', icon: 'inventory_2' },
    { to: '/seller/wishlist', label: 'Wishlist', icon: 'favorite' }
  ],
  Bidder: [
    { to: '/bidder/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/marketplace', label: 'Marketplace', icon: 'storefront' },
    { to: '/bidder/my-bids', label: 'My Bids', icon: 'local_mall' },
    { to: '/bidder/wishlist', label: 'Wishlist', icon: 'favorite' }
  ],
  Public: [
    { to: '/marketplace', label: 'Marketplace', icon: 'storefront' },
    { to: '/login', label: 'Login', icon: 'login' },
    { to: '/register', label: 'Register', icon: 'person_add' }
  ]
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const links = roleLinks[user?.role || 'Public'];

  return (
    <>
      <header className="topbar">
        <NavLink to="/" className="brand">E Auction</NavLink>
        <nav className="topbar-links">
          <NavLink to="/marketplace">Marketplace</NavLink>
          {user?.role === 'Admin' && <NavLink to="/admin/dashboard">Admin</NavLink>}
          {user?.role === 'Seller' && <NavLink to="/seller/dashboard">Seller</NavLink>}
          {user?.role === 'Bidder' && <NavLink to="/bidder/dashboard">Bidder</NavLink>}
        </nav>
        <div className="topbar-actions">
          <button className="icon-btn" title="Notifications"><span className="material-symbols-outlined">notifications</span></button>
          <button
            className="icon-btn"
            title="Profile"
            onClick={() => navigate(user ? '/profile' : '/login')}
          >
            <span className="material-symbols-outlined">account_circle</span>
          </button>
          {user && <button className="ghost-btn" onClick={handleLogout}>Logout</button>}
        </div>
      </header>

      <aside className="side-nav">
        <div className="side-head">
          <h4>E Auction</h4>
          <p>{user?.role || 'Guest'} Console</p>
        </div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-outlined">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </aside>

      <nav className="mobile-bottom">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : '')}>
          <span className="material-symbols-outlined">home</span>
          <span>Home</span>
        </NavLink>
        <NavLink to="/marketplace" className={({ isActive }) => (isActive ? 'active' : '')}>
          <span className="material-symbols-outlined">search</span>
          <span>Search</span>
        </NavLink>
        <NavLink to={user?.role === 'Seller' ? '/seller/create-auction' : '/bidder/my-bids'} className={({ isActive }) => (isActive ? 'active' : '')}>
          <span className="material-symbols-outlined">local_mall</span>
          <span>{user?.role === 'Seller' ? 'Create' : 'My Bids'}</span>
        </NavLink>
        <NavLink to={user ? (user.role === 'Admin' ? '/admin/dashboard' : user.role === 'Seller' ? '/seller/dashboard' : '/bidder/dashboard') : '/login'} className={({ isActive }) => (isActive ? 'active' : '')}>
          <span className="material-symbols-outlined">person</span>
          <span>Profile</span>
        </NavLink>
      </nav>
    </>
  );
}