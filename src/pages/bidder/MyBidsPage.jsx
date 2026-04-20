import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getAuctionImage } from '../../utils/image';

export default function MyBidsPage() {
  const { user } = useAuth();
  const [bids, setBids] = useState([]);

  useEffect(() => {
    api.get('/bids/my').then((res) => setBids(res.data.data)).catch(() => setBids([]));
  }, []);

  const downloadInvoice = async (auctionId) => {
    try {
      const response = await api.get(`/auctions/${auctionId}/invoice`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${auctionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invoice unavailable');
    }
  };

  return (
    <section>
      <h2>My Participated Bids</h2>
      <ul className="list">
        {bids.map((bid) => {
          const auction = bid.auction || bid.auctionId;
          const winnerId = auction?.winnerId?._id || auction?.winnerId;
          const isWinner = auction?.status === 'Ended' && String(winnerId) === String(user?._id);

          console.log('Bid Auction:', bid.auction);

          return (
            <li key={bid._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flex: 1 }}>
                  <img
                    src={getAuctionImage(auction)}
                    alt={auction?.title || 'Auction'}
                    style={{ width: '76px', height: '56px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/default.png';
                    }}
                  />
                  <div>
                    <strong>{auction?.title}</strong> - INR {bid.bidAmount}
                    <div className="muted" style={{ marginTop: '3px' }}>{new Date(bid.timestamp).toLocaleString()}</div>
                    <div className="muted" style={{ marginTop: '3px' }}>Status: {auction?.status || 'Unknown'}</div>
                    {isWinner && (
                      <div style={{ marginTop: '5px' }}>
                        <span className="badge badge-ok">Won</span>
                      </div>
                    )}
                  </div>
                </div>
                {isWinner && (
                  <button className="ghost-btn" onClick={() => downloadInvoice(auction?._id)}>
                    Download Invoice
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {bids.length === 0 && <p className="muted">No bids yet.</p>}
    </section>
  );
}
