import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useAuctionSocket } from '../../hooks/useAuctionSocket';
import Countdown from '../../components/Countdown';
import AuctionImage from '../../components/AuctionImage';
import { useWishlist } from '../../hooks/useWishlist';

export default function AuctionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');

  const token = localStorage.getItem('token');
  const { canUseWishlist, isWishlisted, toggleWishlist } = useWishlist(user);

  const fetchData = async () => {
    const [a, b] = await Promise.all([api.get(`/marketplace/${id}`), api.get(`/auctions/${id}/bids`)]);
    setAuction(a.data.auction);
    setBids(b.data.data);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const onBidAccepted = useCallback((payload) => {
    if (payload.auctionId !== id) return;
    setAuction((prev) => prev ? { ...prev, currentHighestBid: payload.currentHighestBid } : prev);
    setBids((prev) => [payload.bid, ...prev]);
    toast.success('Bid accepted');
  }, [id]);

  const onBidRejected = useCallback((payload) => toast.error(payload.message || 'Bid rejected'), []);

  const onAuctionEnded = useCallback((payload) => {
    if (payload.auctionId !== id) return;
    setAuction((prev) => prev ? { ...prev, status: 'Ended', winnerId: payload.winnerId, winnerBidAmount: payload.winnerBidAmount } : prev);
    toast('Auction ended');
  }, [id]);

  const onRefresh = useCallback((payload) => {
    if (payload.auction?._id === id) setAuction(payload.auction);
  }, [id]);

  useAuctionSocket({ token, auctionId: id, onBidAccepted, onBidRejected, onAuctionEnded, onRefresh });

  const canBid = useMemo(() => user?.role === 'Bidder' && auction?.status === 'Live' && user?._id !== auction?.sellerId?._id, [user, auction]);
  const canDownloadInvoice = useMemo(() => {
    if (!user || !auction || auction.status !== 'Ended' || !auction.winnerId) return false;
    if (user.role === 'Admin') return true;
    const winnerId = auction.winnerId?._id || auction.winnerId;
    const sellerId = auction.sellerId?._id || auction.sellerId;
    return String(user._id) === String(winnerId) || String(user._id) === String(sellerId);
  }, [user, auction]);

  const submitBid = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bids', { auctionId: id, bidAmount: Number(bidAmount) });
      setBidAmount('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Bid failed');
    }
  };

  const downloadInvoice = async () => {
    try {
      const response = await api.get(`/auctions/${id}/invoice`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to download invoice');
    }
  };

  const handleToggleWishlist = () => {
    if (!auction) return;
    const result = toggleWishlist(auction);
    toast.success(result.added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  if (!auction) return <p>Loading auction...</p>;

  return (
    <section className="detail-layout">
      <div>
        <div className="detail-media">
          <AuctionImage auction={auction} alt={auction.title} />
        </div>
        <div className="detail-main">
          <h1 className="hero-title" style={{ fontSize: '2.1rem' }}>{auction.title}</h1>
          <p style={{ marginTop: '12px' }}>{auction.description}</p>
          <div className="meta-grid" style={{ marginTop: '18px' }}>
            <span>Status: {auction.status}</span>
            <span>Category: {auction.category}</span>
            <span>Base Price: INR {auction.basePrice}</span>
            <span>Highest Bid: INR {auction.currentHighestBid}</span>
          </div>
          <div style={{ marginTop: '10px' }}><Countdown status={auction.status} startTime={auction.startTime} endTime={auction.endTime} /></div>

          {auction.status === 'Ended' && (
            <div style={{ marginTop: '14px', padding: '10px', borderRadius: '10px', background: '#f3f4f5' }}>
              <div style={{ fontWeight: 700, color: 'var(--primary)' }}>Auction Result</div>
              <div className="muted" style={{ marginTop: '4px' }}>
                Winner: {auction.winnerId?.name || 'No winner'} | Final bid: INR {auction.winnerBidAmount ?? auction.currentHighestBid}
              </div>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="detail-bid-box">
          <p className="soft">Current Highest Bid</p>
          <h2>INR {auction.currentHighestBid}</h2>
          <p className="soft" style={{ marginTop: '10px' }}>Time Remaining</p>
          <p style={{ marginTop: '6px', fontSize: '1.15rem', fontWeight: 700 }}><Countdown status={auction.status} startTime={auction.startTime} endTime={auction.endTime} /></p>

          {canBid && (
            <form className="inline-form" onSubmit={submitBid}>
              <input
                type="number"
                min={auction.currentHighestBid + 1}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder={`Min ${auction.currentHighestBid + 1}`}
                required
              />
              <button className="primary-btn">Place Bid</button>
            </form>
          )}
          {!canBid && <p className="soft" style={{ marginTop: '10px' }}>Bidding available for active bidder accounts only.</p>}

          {canUseWishlist && (
            <button
              className="ghost-btn"
              style={{ marginTop: '12px', width: '100%' }}
              onClick={handleToggleWishlist}
              title={isWishlisted(auction._id) ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label={isWishlisted(auction._id) ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <span
                className="material-symbols-outlined"
                style={{ color: isWishlisted(auction._id) ? '#ba1a1a' : 'var(--text-soft)' }}
              >
                {isWishlisted(auction._id) ? 'favorite' : 'favorite_border'}
              </span>
            </button>
          )}

          {canDownloadInvoice && (
            <button className="ghost-btn" style={{ marginTop: '12px', width: '100%' }} onClick={downloadInvoice}>
              Download Winner Invoice (PDF)
            </button>
          )}
        </div>

        <div className="detail-history">
          <h3>Live Bid History</h3>
          {bids.length === 0 && <div className="empty-state" style={{ margin: '12px' }}>No bids yet.</div>}
          <ul className="list">
            {bids.map((bid) => (
              <li key={bid._id || `${bid.bidderId}-${bid.timestamp}`}>
                <strong>{bid.bidderName || bid.bidderId?.name || 'Bidder'}</strong> placed INR {bid.bidAmount}
                <div className="muted" style={{ marginTop: '4px', fontSize: '0.76rem' }}>{new Date(bid.timestamp || bid.createdAt).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
