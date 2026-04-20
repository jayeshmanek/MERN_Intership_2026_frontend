import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function SellerAuctionDetailPage() {
  const { id } = useParams();
  const [bids, setBids] = useState([]);
  const [winner, setWinner] = useState(null);
  const [deletingBidId, setDeletingBidId] = useState(null);

  const loadBids = () => api.get(`/seller/auctions/${id}/bids`).then((res) => setBids(res.data.data));

  useEffect(() => {
    loadBids();
    api.get(`/seller/auctions/${id}/winner`).then((res) => setWinner(res.data.data)).catch(() => setWinner(null));
  }, [id]);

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
      toast.error(error.response?.data?.message || 'Invoice not available yet');
    }
  };

  const deleteBid = async (bidId) => {
    if (!window.confirm('Delete this bid from your auction?')) return;

    setDeletingBidId(bidId);
    try {
      await api.delete(`/seller/auctions/${id}/bids/${bidId}`);
      toast.success('Bid deleted');
      await loadBids();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete bid');
    } finally {
      setDeletingBidId(null);
    }
  };

  return (
    <section>
      <h2>Auction Insights</h2>
      <h3>Bid History</h3>
      <ul className="list">
        {bids.map((bid) => (
          <li key={bid._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                {bid.bidderId?.name} bid INR {bid.bidAmount} at {new Date(bid.timestamp).toLocaleString()}
              </div>
              <button
                className="danger-btn"
                onClick={() => deleteBid(bid._id)}
                disabled={deletingBidId === bid._id}
              >
                {deletingBidId === bid._id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <h3>Winner</h3>
      {!winner && <p className="muted">Winner available after auction ends.</p>}
      {winner && (
        <div className="stack-row">
          <p>{winner.winner?.name} won with INR {winner.winnerBidAmount}</p>
          <button className="ghost-btn" onClick={downloadInvoice}>Download Invoice</button>
        </div>
      )}
    </section>
  );
}