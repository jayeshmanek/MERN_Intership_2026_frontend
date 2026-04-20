import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminAuctionsPage() {
  const [auctions, setAuctions] = useState([]);
  const load = async () => {
    const res = await api.get('/admin/auctions');
    setAuctions(res.data.data);
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm('Archive this auction?')) return;
    try {
      await api.delete(`/admin/auctions/${id}`);
      toast.success('Auction archived');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  return (
    <section>
      <h2>Auctions Management</h2>
      <div className="list-cards">
        {auctions.map((a) => (
          <div className="row-card" key={a._id}>
            <div><strong>{a.title}</strong><p>{a.status} | Seller: {a.sellerId?.name}</p></div>
            {!a.deletedAt && <button className="ghost-btn" onClick={() => remove(a._id)}>Archive</button>}
          </div>
        ))}
      </div>
    </section>
  );
}