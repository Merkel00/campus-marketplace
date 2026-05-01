import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { apiRequest } from '../api/api';

export default function VerifyEmailPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';

  if (!email) {
    return (
      <section className="auth-card">
        <div className="empty-state">
          <h2>No email found</h2>
          <p>Please complete registration first.</p>
          <Link to="/register" className="primary-button inline-button">
            Back to Register
          </Link>
        </div>
      </section>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!code.trim()) {
      setError('Please enter the verification code.');
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email, code: code.trim() }),
      });
      setSuccess('✓ Email verified successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <div>
        <p className="eyebrow">Verify Email</p>
        <h1>Confirm your email</h1>
        <p className="page-intro">
          Enter the 6-digit verification code from the server terminal for <strong>{email}</strong>.
        </p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="code">Verification Code</label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength="6"
            required
          />
          <p className="helper-text">Look in your backend terminal for the code printed during registration.</p>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <button type="submit" className="primary-button" disabled={isSubmitting || code.length !== 6}>
          {isSubmitting ? 'Verifying...' : 'Verify Email'}
        </button>
      </form>

      <p className="helper-text">
        Did not receive the code? <Link to="/register">Register again</Link>.
      </p>
    </section>
  );
}
