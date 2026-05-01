import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import ListingCard from '../components/ListingCard';
import CategoryCard from '../components/CategoryCard';
import SearchBar from '../components/SearchBar';

const initialFilters = { query: '', category: 'all' };

function getFiltersFromSearchParams(searchParams) {
  return {
    query: searchParams.get('query') || '',
    category: searchParams.get('category') || 'all',
  };
}

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => getFiltersFromSearchParams(searchParams));
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  async function loadListings(activeFilters) {
    setIsLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (activeFilters.query.trim()) {
      params.set('query', activeFilters.query.trim());
    }
    if (activeFilters.category !== 'all') {
      params.set('category', activeFilters.category);
    }

    try {
      const queryString = params.toString();
      const data = await apiRequest(`/listings${queryString ? `?${queryString}` : ''}`);
      setListings(data.listings);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const data = await apiRequest('/listings/categories');
      setCategories(data.categories || []);
    } catch (loadError) {
      console.error('Failed to load categories:', loadError);
      setCategories([]);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    const nextFilters = getFiltersFromSearchParams(searchParams);
    setFilters(nextFilters);
    loadListings(nextFilters);
  }, [searchParams]);

  function handleChange(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextParams = new URLSearchParams();

    if (filters.query.trim()) {
      nextParams.set('query', filters.query.trim());
    }
    if (filters.category !== 'all') {
      nextParams.set('category', filters.category);
    }

    setSearchParams(nextParams);
  }

  function handleReset() {
    setFilters(initialFilters);
    setSearchParams({});
  }

  function handleCategoryClick(categoryName) {
    setSearchParams({ category: categoryName });
  }

  const isFiltering = filters.category !== 'all' || filters.query.trim() !== '';

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Campus Marketplace</h1>
          <p className="page-intro">Find textbooks, electronics, furniture, and more from fellow students.</p>
        </div>
      </div>

      <SearchBar filters={filters} onChange={handleChange} onSubmit={handleSubmit} onReset={handleReset} />

      {error && <p className="error-message">{error}</p>}

      {!isFiltering && categories.length > 0 && (
        <div className="categories-section">
          <h2>Browse by Category</h2>
          <div className="categories-grid">
            {categories.map((category) => (
              <CategoryCard key={category.name} category={category} onClick={() => handleCategoryClick(category.name)} />
            ))}
          </div>
        </div>
      )}

      {isFiltering && <h2 className="results-heading">Search Results</h2>}
      {!isFiltering && listings.length > 0 && <h2 className="results-heading">Recent Listings</h2>}

      {isLoading ? <p className="status-message">Loading listings...</p> : null}

      {!isLoading && listings.length === 0 ? (
        <div className="empty-state">
          <h2>No listings found</h2>
          <p>Try another keyword or category to broaden the search.</p>
        </div>
      ) : null}

      <div className="listing-grid">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </section>
  );
}
