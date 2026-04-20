import { useEffect, useState } from 'react';
import api from '../../services/api';
import { getPrimaryImageSrc, handleImageError } from '../../utils/image';

export default function BidMonitoringPage() {
  const [bids, setBids] = useState([]);

  useEffect(() => {
    api.get('/admin/bids').then((res) => setBids(res.data.data));
  }, []);

  return (
    <section>
      <h2>Bid Monitoring</h2>
      <ul className="list">
        {bids.map((b) => (
          <li key={b._id}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img
                src={getPrimaryImageSrc(b.auctionId?.images)}
                alt={b.auctionId?.title || 'Auction'}
                style={{ width: '76px', height: '56px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                data-image-index="0"
                onError={(e) => handleImageError(e, b.auctionId?.images)}
              />
              <div>
                <strong>{b.bidderId?.name}</strong> bid INR {b.bidAmount} on <strong>{b.auctionId?.title || 'Auction'}</strong>
                <div className="muted" style={{ marginTop: '3px' }}>{new Date(b.timestamp).toLocaleString()}</div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}