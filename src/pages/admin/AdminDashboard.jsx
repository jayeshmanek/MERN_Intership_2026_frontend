import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import heroImage from '../../assets/hero.png';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auctions, setAuctions] = useState([]);

  const loadAll = async () => {
    try {
      const [statsRes, usersRes, auctionsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/auctions')
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.slice(0, 8));
      setAuctions(auctionsRes.data.data.filter((a) => !a.deletedAt).slice(0, 4));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load dashboard data');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleStatus = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}/${user.status === 'active' ? 'block' : 'unblock'}`);
      toast.success('User status updated');
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  if (!stats) return <p>Loading...</p>;

  return (
    <section>
      <div className="admin-head">
        <div className="dashboard-hero">
          <div className="dashboard-hero-content">
            <span className="dashboard-kicker">E Auction Admin Panel</span>
            <h1 className="hero-title" style={{ fontSize: '2.5rem' }}>System Overview</h1>
            <p className="hero-sub">Real-time performance monitoring and platform-level auction governance.</p>
          </div>
          <div className="dashboard-hero-media">
            <img src={heroImage} alt="E Auction admin dashboard" />
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat"><p>Total Users</p><h3>{stats.totalUsers}</h3></div>
        <div className="stat"><p>Active Auctions</p><h3>{stats.activeAuctions}</h3></div>
        <div className="stat"><p>Completed</p><h3>{stats.completedAuctions}</h3></div>
        <div className="stat"><p>Bid Volume</p><h3>{stats.totalBids}</h3></div>
      </div>

      <div className="admin-grid">
        <div className="panel">
          <h3 style={{ marginBottom: '4px', color: 'var(--primary)' }}>User Management</h3>
          <p className="muted" style={{ margin: '0 0 10px' }}>Review, block, or unblock accounts.</p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>User Identity</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div className="muted" style={{ fontSize: '0.76rem', marginTop: '2px' }}>{u.email}</div>
                    </td>
                    <td>{u.role}</td>
                    <td>
                      <span className={`badge ${u.status === 'active' ? 'badge-ok' : 'badge-danger'}`}>{u.status}</span>
                    </td>
                    <td>
                      {u.role !== 'Admin' && (
                        <button className="ghost-btn" onClick={() => toggleStatus(u)}>
                          {u.status === 'active' ? 'Block' : 'Unblock'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '8px', color: 'var(--primary)' }}>Active Auction Monitoring</h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            {auctions.map((a) => (
              <div key={a._id} style={{ border: '1px solid rgba(196,198,208,.35)', borderRadius: '10px', padding: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{a.title}</strong>
                  <span className={`badge ${a.status === 'Live' ? 'badge-ok' : 'badge-muted'}`}>{a.status}</span>
                </div>
                <div className="muted" style={{ fontSize: '0.8rem', marginTop: '5px' }}>Current bid: INR {a.currentHighestBid}</div>
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                  <a href={`/auction/${a._id}`} className="primary-btn">View Detail</a>
                  <button className="danger-btn">Flag</button>
                </div>
              </div>
            ))}
            {auctions.length === 0 && <div className="empty-state">No live auctions.</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
