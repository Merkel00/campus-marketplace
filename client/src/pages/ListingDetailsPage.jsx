import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import ListingImage from '../components/ListingImage';
import { useAuth } from '../context/AuthContext';

export default function ListingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function loadListing() {
      try {
        const data = await apiRequest(`/listings/${id}`);
        setListing(data.listing);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadListing();
  }, [id]);

  const isOwner = useMemo(() => {
    return Boolean(user && listing && user.id === listing.sellerId);
  }, [user, listing]);

  const isAdmin = user?.role === 'admin';

  async function handleDelete() {
    const confirmed = window.confirm('Delete this listing?');
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError('');

    try {
      const data = await apiRequest(`/listings/${id}`, { method: 'DELETE' });
      setSuccess(data.message);
      setTimeout(() => navigate('/listings'), 800);
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <p className="status-message">Loading listing details...</p>;
  }

  if (error && !listing) {
    return <p className="error-message">{error}</p>;
  }

  if (!listing) {
    return <p className="empty-state">Listing not found.</p>;
  }

  return (
    <section className="details-grid">
      <article className="details-card">
        <ListingImage src={listing.imageUrl} alt={listing.title} size="details" />
        <div className="details-header">
          <div>
            <span className="pill">{listing.category}</span>
            <h1>{listing.title}</h1>
          </div>
          <strong className="detail-price">${listing.price.toFixed(2)}</strong>
        </div>

        <p>{listing.description}</p>

        <div className="details-meta">
          <div>
            <span className="meta-label">Condition</span>
            <strong>{listing.itemCondition}</strong>
          </div>
          <div>
            <span className="meta-label">Seller</span>
            <strong>{listing.sellerName}</strong>
          </div>
          <div>
            <span className="meta-label">Contact Email</span>
            <strong>{listing.sellerEmail}</strong>
          </div>
        </div>

        {success && <p className="success-message">{success}</p>}
        {error && listing && <p className="error-message">{error}</p>}

        <div className="action-row">
          {isAuthenticated && !isOwner && !isAdmin && (
            <Link to={`/messages/${listing.id}`} className="primary-button inline-button">
              Message Seller
            </Link>
          )}
          {(isOwner || isAdmin) && (
            <>
              {isOwner && (
                <>
                  <Link to={`/messages/${listing.id}`} className="primary-button inline-button">
                    View Messages
                  </Link>
                  <Link to={`/listings/${listing.id}/edit`} className="secondary-button inline-button">
                    Edit Listing
                  </Link>
                </>
              )}
              <button type="button" className="danger-button" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : isAdmin && !isOwner ? 'Delete as Admin' : 'Delete Listing'}
              </button>
            </>
          )}
        </div>
      </article>

      <aside className="info-card">
        <h2>Meeting and payment</h2>
        <p>Use messages to coordinate a safe meeting on campus.</p>
        <p>Payments are arranged directly between students and never processed by the platform.</p>
      </aside>
    </section>
  );
}
