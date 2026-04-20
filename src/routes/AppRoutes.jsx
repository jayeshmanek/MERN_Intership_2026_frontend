import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom';
import MainLayout from '../layouts/MainLayouts';
import ProtectedRoute from './ProtectedRoute';

import HomePage from '../pages/public/HomePage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import MarketplacePage from '../pages/public/MarketplacePage';
import AuctionDetailPage from '../pages/public/AuctionDetailPage';
import ProfilePage from '../pages/public/ProfilePage';

import SellerDashboard from '../pages/seller/SellerDashboard';
import CreateAuctionPage from '../pages/seller/CreateAuctionPage';
import EditAuctionPage from '../pages/seller/EditAuctionPage';
import MyAuctionsPage from '../pages/seller/MyAuctionsPage';
import SellerAuctionDetailPage from '../pages/seller/SellerAuctionDetailPage';
import SellerWishlistPage from '../pages/seller/SellerWishlistPage';

import BidderDashboard from '../pages/bidder/BidderDashboard';
import MyBidsPage from '../pages/bidder/MyBidsPage';
import BidderWishlistPage from '../pages/bidder/BidderWishlistPage';

import AdminDashboard from '../pages/admin/AdminDashboard';
import UsersManagementPage from '../pages/admin/UsersManagementPage';
import AdminAuctionsPage from '../pages/admin/AdminAuctionsPage';
import BidMonitoringPage from '../pages/admin/BidMonitoringPage';
import LogsPage from '../pages/admin/LogsPage';

const router = createBrowserRouter(
  [
    {
      element: <MainLayout />,
      children: [
        { path: '/', element: <HomePage /> },
        { path: '/login', element: <LoginPage /> },
        { path: '/register', element: <RegisterPage /> },
        { path: '/marketplace', element: <MarketplacePage /> },
        { path: '/auction/:id', element: <AuctionDetailPage /> },
        {
          element: <ProtectedRoute />,
          children: [{ path: '/profile', element: <ProfilePage /> }],
        },
        {
          element: <ProtectedRoute roles={['Seller']} />,
          children: [
            { path: '/seller/dashboard', element: <SellerDashboard /> },
            { path: '/seller/create-auction', element: <CreateAuctionPage /> },
            { path: '/seller/edit-auction/:id', element: <EditAuctionPage /> },
            { path: '/seller/my-auctions', element: <MyAuctionsPage /> },
            { path: '/seller/auction/:id', element: <SellerAuctionDetailPage /> },
            { path: '/seller/wishlist', element: <SellerWishlistPage /> },
          ],
        },
        {
          element: <ProtectedRoute roles={['Bidder']} />,
          children: [
            { path: '/bidder/dashboard', element: <BidderDashboard /> },
            { path: '/bidder/my-bids', element: <MyBidsPage /> },
            { path: '/bidder/wishlist', element: <BidderWishlistPage /> },
          ],
        },
        {
          element: <ProtectedRoute roles={['Admin']} />,
          children: [
            { path: '/admin/dashboard', element: <AdminDashboard /> },
            { path: '/admin/users', element: <UsersManagementPage /> },
            { path: '/admin/auctions', element: <AdminAuctionsPage /> },
            { path: '/admin/bids', element: <BidMonitoringPage /> },
            { path: '/admin/logs', element: <LogsPage /> },
          ],
        },
      ],
    },
    { path: '*', element: <Navigate to='/' replace /> },
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  }
);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
