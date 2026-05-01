import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

const initialForm = {
  title: '',
  description: '',
  price: '',
  category: '',
  itemCondition: 'Good',
  imageUrl: '',
};

export default function CreateListingPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    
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
      const data = await apiRequest('/listings', {
        method: 'POST',
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      navigate(`/listings/${data.listing.id}`);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Create Listing</p>
          <h1>Sell something on Campus Marketplace</h1>
          <p className="page-intro">Share your item with students. Keep it simple—no payments processing here.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" placeholder="e.g., Economics Textbook" value={form.title} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows="5" placeholder="Describe your item..." value={form.description} onChange={handleChange} required />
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
            <input id="price" name="price" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={handleChange} required />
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
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Listing'}
        </button>
      </form>
    </section>
  );
}
