import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar-shell">
      <div className="container navbar">
        <Link to="/listings" className="brand">
          <span className="brand-badge">CM</span>
          <div>
            <strong>Campus Marketplace Web App</strong>
            <p>Student-to-student buying and selling</p>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/listings">Listings</NavLink>
          {isAuthenticated && <NavLink to="/listings/new">Create Listing</NavLink>}
          {isAuthenticated && <NavLink to="/profile">Profile</NavLink>}
          {isAuthenticated && user && (
            <span className="nav-user">
              {user.fullName}
              {user.role === 'admin' && <span className="admin-badge">Admin</span>}
            </span>
          )}
          {isAuthenticated ? (
            <button type="button" className="secondary-button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
