import { Link } from 'react-router-dom';
import ListingImage from './ListingImage';

export default function ListingCard({ listing }) {
  return (
    <article className="listing-card">
      <ListingImage src={listing.imageUrl} alt={listing.title} />
      <div className="listing-card__top">
        <span className="pill">{listing.category}</span>
        <span className="price-tag">${listing.price.toFixed(2)}</span>
      </div>
      <h3>{listing.title}</h3>
      <p className="listing-description">{listing.description}</p>
      <div className="listing-meta">
        <span>{listing.itemCondition}</span>
        <span>{listing.sellerName}</span>
      </div>
      <Link to={`/listings/${listing.id}`} className="primary-button inline-button">
        View Details
      </Link>
    </article>
  );
}
