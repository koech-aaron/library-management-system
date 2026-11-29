
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();

  const token = localStorage.getItem('access_token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function handleLogout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        My Library
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
         {token && <Link to="/book-space">Book a Space</Link>}
        <span className="reading-list-count">
          Reading List: {books.length}
        </span>

        {token ? (
          <>
            <span>Welcome, {user?.name || 'User'}</span>
            <button onClick={handleLogout} className="logout-button">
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
