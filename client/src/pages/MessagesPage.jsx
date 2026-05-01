import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/api';
import MessagePanel from '../components/MessagePanel';

export default function MessagesPage() {
  const { listingId } = useParams();
  const [messages, setMessages] = useState([]);
  const [listing, setListing] = useState(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadMessages({ silent = false } = {}) {
    if (!silent) {
      setIsLoading(true);
    }

    try {
      const [listingData, messagesData] = await Promise.all([
        apiRequest(`/listings/${listingId}`),
        apiRequest(`/messages/${listingId}`),
      ]);
      setListing(listingData.listing);
      setMessages(messagesData.messages);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    loadMessages();

    const intervalId = window.setInterval(() => {
      loadMessages({ silent: true });
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [listingId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const data = await apiRequest('/messages', {
        method: 'POST',
        body: JSON.stringify({ listingId: Number(listingId), content }),
      });
      setMessages((current) => [...current, data.message]);
      setContent('');
      setSuccess(data.statusMessage);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <p className="status-message">Loading messages...</p>;
  }

  return (
    <section className="messages-page">
      <div className="page-header">
        <div>
          <h1>Messages for listing #{listingId}</h1>
          <p className="page-intro">This conversation is listing-scoped and designed for arranging offline meetings.</p>
        </div>
        <div className="action-row">
          <button type="button" className="secondary-button" onClick={() => loadMessages()}>
            Refresh
          </button>
          <Link to={`/listings/${listingId}`} className="secondary-button inline-button">
            Back to Listing
          </Link>
        </div>
      </div>

      {listing && (
        <div className="info-card compact-card">
          <strong>{listing.title}</strong>
          <p>Seller: {listing.sellerName}</p>
        </div>
      )}

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      <MessagePanel messages={messages} />

      <form className="form-card message-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="content">New Message</label>
          <textarea
            id="content"
            name="content"
            rows="4"
            placeholder="Ask about availability, pickup time, or meeting place on campus."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />
        </div>
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
