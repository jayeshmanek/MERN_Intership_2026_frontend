import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useBidderWishlistLiveNotifications } from '../hooks/useBidderWishlistLiveNotifications';

export default function MainLayout() {
  const { user } = useAuth();
  useBidderWishlistLiveNotifications(user);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-canvas">
        <Outlet />
      </main>
    </div>
  );
}