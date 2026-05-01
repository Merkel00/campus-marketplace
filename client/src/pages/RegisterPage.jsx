import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword, getPasswordRequirements } from '../utils/validation';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));

    if (name === 'email') {
      setEmailError(validateEmail(value) || '');
    }
    if (name === 'password') {
      setPasswordError(validatePassword(value) || '');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const emailErr = validateEmail(form.email);
    const passwordErr = validatePassword(form.password);

    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (passwordErr) {
      setError(passwordErr);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await register(form);
      navigate('/verify-email', { replace: true, state: { email: response.email } });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const passwordReqs = getPasswordRequirements(form.password);

  return (
    <section className="auth-card">
      <div>
        <p className="eyebrow">Create Account</p>
        <h1>Join Campus Marketplace</h1>
        <p className="page-intro">Register with your @astanait.edu.kz email to get started.</p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="your.name@astanait.edu.kz"
            value={form.email}
            onChange={handleChange}
            required
          />
          {emailError && <p className="error-message">{emailError}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <div className="password-requirements" aria-live="polite">
            <p className={`requirement ${passwordReqs.minLength ? 'met' : ''}`}>
              <span>{passwordReqs.minLength ? 'OK' : '-'}</span> At least 8 characters
            </p>
            <p className={`requirement ${passwordReqs.hasUppercase ? 'met' : ''}`}>
              <span>{passwordReqs.hasUppercase ? 'OK' : '-'}</span> One uppercase letter
            </p>
            <p className={`requirement ${passwordReqs.hasLowercase ? 'met' : ''}`}>
              <span>{passwordReqs.hasLowercase ? 'OK' : '-'}</span> One lowercase letter
            </p>
            <p className={`requirement ${passwordReqs.hasNumber ? 'met' : ''}`}>
              <span>{passwordReqs.hasNumber ? 'OK' : '-'}</span> One number
            </p>
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}
        <button type="submit" className="primary-button" disabled={isSubmitting || emailError || passwordError}>
          {isSubmitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="helper-text">
        Already registered? <Link to="/login">Go to login</Link>.
      </p>
    </section>
  );
}
