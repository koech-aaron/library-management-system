
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/useReadingList';

function Navbar() {
  const { clearLocalList } = useReadingList();
  const navigate = useNavigate();

  const token = localStorage.getItem('access_token');

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  function handleLogout() {
    // Clear the current user's books from frontend memory.
    // Their database reading list remains saved.
    clearLocalList();

    localStorage.removeItem('access_token');
    localStorage.removeItem('user');

    navigate('/login');
    window.location.reload();
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        My Library
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        {token && user?.role === 'PATRON' && (
          <>
            <Link to="/book-space">Book a Space</Link>
            <Link to="/my-dashboard">My Dashboard</Link>
          </>
        )}

        {token && user?.role === 'LIBRARIAN' && (
          <Link to="/librarian">Librarian Dashboard</Link>
        )}

        {token ? (
          <>
            <span>Welcome, {user?.name || 'User'}</span>

            <button
              type="button"
              onClick={handleLogout}
              className="logout-button"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
