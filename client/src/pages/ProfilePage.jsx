import { useEffect, useState } from 'react';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { applyTheme, getStoredTheme } from '../utils/theme';

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({ fullName: '', bio: '', phone: '', faculty: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [theme, setTheme] = useState(getStoredTheme);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest('/profile');
        setForm({
          fullName: data.profile.fullName,
          bio: data.profile.bio,
          phone: data.profile.phone,
          faculty: data.profile.faculty,
        });
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleThemeChange(event) {
    const nextTheme = applyTheme(event.target.value);
    setTheme(nextTheme);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const data = await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setSuccess(data.message);
      refreshUser({
        id: data.profile.userId,
        fullName: data.profile.fullName,
        email: data.profile.email,
        role: data.profile.role,
      });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <p className="status-message">Loading profile...</p>;
  }

  return (
    <section className="form-page narrow-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>Your student profile</h1>
          <p className="page-intro">Keep your basic campus contact information up to date for smoother offline coordination.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="theme">Theme</label>
          <select id="theme" name="theme" value={theme} onChange={handleThemeChange}>
            <option value="light">Light theme</option>
            <option value="dark">Dark theme</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="faculty">Faculty</label>
          <input id="faculty" name="faculty" value={form.faculty} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="bio">Bio</label>
          <textarea id="bio" name="bio" rows="4" value={form.bio} onChange={handleChange} />
        </div>
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}
        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </section>
  );
}
