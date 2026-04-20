import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getAuctionImage } from '../../utils/image';
import AuctionCard from '../../components/AuctionCard';
import Pagination from '../../components/Pagination';
import MarketplaceFilters from '../../components/MarketplaceFilters';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../hooks/useWishlist';

const initialFilters = { q: '', status: '', category: '', minPrice: '', maxPrice: '', sortBy: 'newest' };

export default function MarketplacePage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const { canUseWishlist, isWishlisted, toggleWishlist } = useWishlist(user);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 12 };
      Object.keys(params).forEach((k) => (params[k] === '' ? delete params[k] : null));
      
      console.log('📡 [MarketplacePage] Fetching auctions with params:', params);
      
      const res = await api.get('/marketplace', { params });
      
      console.log('✅ [MarketplacePage] API Response:', res.data);
      console.log('📊 [MarketplacePage] Data count:', res.data.data.length);
      console.log('📍 [MarketplacePage] Meta:', res.data.meta);
      
      if (res.data.data[0]) {
        const first = res.data.data[0];
        console.log('[Marketplace] Sample title:', first.title);
        console.log('🔍 [Marketplace] Sample images:', first.images);
        console.log('🖼️ [Marketplace] Auction src:', getAuctionImage(first));
      }
      
      setData(res.data.data);
      setMeta(res.data.meta);
    } catch (error) {
      console.error('❌ [MarketplacePage] Error fetching auctions:', error);
      toast.error('Failed to load auctions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, [page]);

  useEffect(() => {
    console.log('📋 [MarketplacePage] Filters changed:', filters);
  }, [filters]);

  const handleToggleWishlist = (auction) => {
    const result = toggleWishlist(auction);
    toast.success(result.added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  return (
    <section>
      <h1 className="hero-title">Live Marketplace</h1>
      <p className="hero-sub">Discover curated high-value assets in real-time.</p>

      <div className="filters-wrap">
        <MarketplaceFilters
          filters={filters}
          onChange={(key, value) => setFilters((p) => ({ ...p, [key]: value }))}
          onApply={() => {
            setPage(1);
            fetchAuctions();
          }}
        />

        <div>
          {loading && <div className="empty-state">Loading auctions...</div>}
          {!loading && data.length === 0 && <div className="empty-state">No auctions found.</div>}
          <div className="market-grid">
            {data.map((auction) => (
              <AuctionCard
                key={auction._id}
                auction={auction}
                showWishlist={canUseWishlist}
                isWishlisted={isWishlisted(auction._id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>
    </section>
  );
}
