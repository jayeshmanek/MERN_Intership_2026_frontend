import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AuctionImage from '../../components/AuctionImage';

export default function MyAuctionsPage() {
  const [auctions, setAuctions] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAuctions = async () => {
    try {
      console.log('📡 [MyAuctionsPage] Fetching seller auctions from /seller/auctions');
      const res = await api.get('/seller/auctions');
      console.log('✅ [MyAuctionsPage] Loaded auctions:', res.data);
      setAuctions(Array.isArray(res.data?.data) ? res.data.data : []);
      console.log('📊 [MyAuctionsPage] Total auctions:', res.data?.data?.length || 0);
    } catch (error) {
      console.error('❌ [MyAuctionsPage] Error loading auctions:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        error: error.response?.data
      });
      setAuctions([]);
      toast.error(error.response?.data?.message || 'Failed to load your auctions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuctions();
  }, []);

  const deleteAuction = async (auctionId) => {
    if (!window.confirm('Delete this auction? You can delete only upcoming auctions.')) return;

    setDeletingId(auctionId);
    try {
      await api.delete(`/auctions/${auctionId}`);
      toast.success('Auction deleted');
      await loadAuctions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete auction');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section>
      <h2>My Auctions</h2>
      {loading && <p className="muted">Loading auctions...</p>}
      {!loading && auctions.length === 0 && <p className="muted">No auctions found.</p>}
      <div className="list-cards">
        {auctions.map((auction) => (
          <div key={auction._id} className="row-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AuctionImage
                auction={auction}
                title={auction.title || 'Untitled Auction'}
                alt={auction.title || 'Auction image'}
                className="auction-image--thumb"
              />
              <div>
                <h3>{auction.title || 'Untitled Auction'}</h3>
                <p>Status: {auction.status || 'Unknown'}</p>
              </div>
            </div>
            <div className="stack-row">
              {auction.status === 'Upcoming' && <Link className="ghost-btn" to={`/seller/edit-auction/${auction._id}`}>Edit</Link>}
              {auction.status === 'Upcoming' && (
                <button
                  className="danger-btn"
                  onClick={() => deleteAuction(auction._id)}
                  disabled={deletingId === auction._id}
                >
                  {deletingId === auction._id ? 'Deleting...' : 'Delete'}
                </button>
              )}
              <Link className="primary-btn" to={`/seller/auction/${auction._id}`}>Details</Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
