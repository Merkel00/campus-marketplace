export default function CategoryCard({ category, onClick }) {
  return (
    <button className="category-card" onClick={onClick}>
      <div className="category-card__icon">
        {category.name.charAt(0).toUpperCase()}
      </div>
      <div className="category-card__content">
        <h3>{category.name}</h3>
        <p>{category.count} {category.count === 1 ? 'item' : 'items'}</p>
      </div>
    </button>
  );
}
