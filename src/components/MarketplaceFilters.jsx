export default function MarketplaceFilters({ filters, onChange, onApply }) {
  return (
    <div className="filters-panel">
      <div className="filter-group">
        <h4>Search</h4>
        <input placeholder="Search title or description" value={filters.q} onChange={(e) => onChange('q', e.target.value)} />
      </div>

      <div className="filter-group">
        <h4>Status</h4>
        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="">All status</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Live">Live</option>
          <option value="Ended">Ended</option>
        </select>
      </div>

      <div className="filter-group">
        <h4>Category</h4>
        <input placeholder="Category" value={filters.category} onChange={(e) => onChange('category', e.target.value)} />
      </div>

      <div className="filter-group">
        <h4>Price Range</h4>
        <div style={{ display: 'grid', gap: '8px' }}>
          <input type="number" placeholder="Min price" value={filters.minPrice} onChange={(e) => onChange('minPrice', e.target.value)} />
          <input type="number" placeholder="Max price" value={filters.maxPrice} onChange={(e) => onChange('maxPrice', e.target.value)} />
        </div>
      </div>

      <div className="filter-group">
        <h4>Sort</h4>
        <select value={filters.sortBy} onChange={(e) => onChange('sortBy', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="endingSoon">Ending Soon</option>
          <option value="priceAsc">Price Asc</option>
          <option value="priceDesc">Price Desc</option>
        </select>
      </div>

      <button className="primary-btn" style={{ width: '100%' }} onClick={onApply}>Apply Filters</button>
    </div>
  );
}