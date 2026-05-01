import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    itemCondition: 'Good',
    imageUrl: '',
  });
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadListing() {
      try {
        const data = await apiRequest(`/listings/${id}`);
        setListing(data.listing);
        setForm({
          title: data.listing.title,
          description: data.listing.description,
          price: String(data.listing.price),
          category: data.listing.category,
          itemCondition: data.listing.itemCondition,
          imageUrl: data.listing.imageUrl || '',
        });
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

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    
    if (!form.category.trim()) {
      setError('Please enter a category');
      return;
    }

    if (form.imageUrl.trim() && !/^https?:\/\//i.test(form.imageUrl.trim())) {
      setError('Image URL must start with http:// or https://.');
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await apiRequest(`/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      setSuccess(data.message);
      setTimeout(() => navigate(`/listings/${id}`), 700);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <p className="status-message">Loading listing...</p>;
  }

  if (error && !listing) {
    return <p className="error-message">{error}</p>;
  }

  if (!isOwner) {
    return (
      <section className="form-page">
        <div className="empty-state">
          <h2>Editing restricted</h2>
          <p>You can edit only your own listings.</p>
          <Link to={`/listings/${id}`} className="secondary-button inline-button">
            Back to Listing
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Edit Listing</p>
          <h1>Update your item</h1>
          <p className="page-intro">Keep your listing accurate and up to date.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows="5" value={form.description} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="imageUrl">Image URL</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            placeholder="https://example.com/item-photo.jpg"
            value={form.imageUrl}
            onChange={handleChange}
          />
          <p className="helper-text">Optional. Paste a public image link that starts with http:// or https://.</p>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price</label>
            <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              type="text"
              placeholder="e.g., textbooks, electronics, furniture"
              value={form.category}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="itemCondition">Condition</label>
            <select id="itemCondition" name="itemCondition" value={form.itemCondition} onChange={handleChange}>
              <option>New</option>
              <option>Very Good</option>
              <option>Good</option>
              <option>Fair</option>
            </select>
          </div>
        </div>
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Updating...' : 'Save Changes'}
        </button>
      </form>
    </section>
  );
}
