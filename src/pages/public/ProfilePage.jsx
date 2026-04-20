import { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

  const formattedBirthDate = useMemo(() => {
    if (!user?.birthDate) return 'Not provided';
    const value = new Date(user.birthDate);
    if (Number.isNaN(value.getTime())) return 'Not provided';
    return value.toLocaleDateString();
  }, [user]);

  if (!user) return <p>Loading profile...</p>;

  return (
    <section>
      <h1 className="hero-title" style={{ fontSize: '2.1rem' }}>My Profile</h1>
      <p className="hero-sub">Account details for your E Auction profile.</p>

      <div className="panel" style={{ marginTop: '16px', maxWidth: '720px' }}>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div className="row-card">
            <strong>Full Name</strong>
            <span>{user.name || 'Not provided'}</span>
          </div>
          <div className="row-card">
            <strong>Email</strong>
            <span>{user.email || 'Not provided'}</span>
          </div>
          <div className="row-card">
            <strong>Date of Birth</strong>
            <span>{formattedBirthDate}</span>
          </div>
          <div className="row-card">
            <strong>Role</strong>
            <span>{user.role || 'Not provided'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}