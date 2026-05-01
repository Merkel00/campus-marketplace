export default function SearchBar({ filters, onChange, onSubmit, onReset }) {
  return (
    <form className="search-panel" onSubmit={onSubmit}>
      <div className="form-group grow">
        <label htmlFor="query">Search</label>
        <input
          id="query"
          name="query"
          placeholder="Search by title or description"
          value={filters.query}
          onChange={onChange}
        />
      </div>
      {filters.category !== 'all' && (
        <div className="search-filter-tag">
          <span>Category: <strong>{filters.category}</strong></span>
          <button type="button" className="remove-filter" onClick={onReset}>
            ✕
          </button>
        </div>
      )}
      <button type="submit" className="primary-button">
        Search
      </button>
      {(filters.query || filters.category !== 'all') && (
        <button type="button" className="secondary-button" onClick={onReset}>
          Reset
        </button>
      )}
    </form>
  );
}
