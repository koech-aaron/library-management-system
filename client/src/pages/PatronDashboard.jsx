
import { useCallback, useEffect, useState } from 'react';
import { useReadingList } from '../context/useReadingList';

function PatronDashboard() {
  const API_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('access_token');
  const { books } = useReadingList();

  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

 
const loadDashboard = useCallback(async () => {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  async function fetchDashboardData(url, sectionName) {
    const response = await fetch(url, { headers });

    let data;

    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const message = Array.isArray(data?.message)
        ? data.message.join(', ')
        : data?.message;

      throw new Error(
        `${sectionName} failed (${response.status}): ${
          message || 'Please check the API.'
        }`
      );
    }

    return data?.data || data;
  }

  const [requests, bookings] = await Promise.all([
    fetchDashboardData(
      `${API_URL}/borrow-requests/mine`,
      'Borrowing requests'
    ),
    fetchDashboardData(
      `${API_URL}/bookings/mine`,
      'Space bookings'
    ),
  ]);

  return { requests, bookings };
}, [API_URL, token]);


  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await loadDashboard();
      setRequests(data.requests);
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message || 'Could not load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [loadDashboard]);

  useEffect(() => {
    let ignore = false;

    loadDashboard()
      .then((data) => {
        if (ignore) return;
        setRequests(data.requests);
        setBookings(data.bookings);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(err.message || 'Could not load dashboard.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [loadDashboard]);

  async function handleBorrow(bookId) {
    try {
      setError('');
      setMessage('');

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Could not submit request.');
      }

      setMessage('Your borrowing request has been submitted!');
      await refreshDashboard();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    }
  }

  if (loading) {
    return <p className="dashboard-container">Loading your dashboard...</p>;
  }

  return (
    <main className="dashboard-container">
      <h1>My Patron Dashboard</h1>
      <p>Manage your borrowing requests and library bookings.</p>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <section className="dashboard-section">
        <h2>Borrow a Book</h2>
        <p>Choose a book from your reading list to request it.</p>

        {books.length === 0 ? (
          <p>Your reading list is empty. Add books before requesting them.</p>
        ) : (
          <div className="dashboard-list">
            {books.map((book) => (
              <article key={book.id} className="dashboard-card">
                <h3>{book.title}</h3>
                <p>Author: {book.author}</p>
                <button
                  type="button"
                  onClick={() => handleBorrow(book.id)}
                >
                  Request to Borrow
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>My Borrowing Requests</h2>

        {requests.length === 0 ? (
          <p>You have not submitted any borrowing requests.</p>
        ) : (
          <div className="dashboard-list">
            {requests.map((request) => (
              <article key={request.id} className="dashboard-card">
                <h3>{request.book?.title || 'Book'}</h3>
                <p>Status: <strong>{request.status}</strong></p>
                <p>
                  Requested: {new Date(request.createdAt).toLocaleDateString()}
                </p>
                <p>
                  Due date: {request.dueDate
                    ? new Date(request.dueDate).toLocaleDateString()
                    : 'Not yet assigned'}
                </p>
                <p>Fine: {request.fineAmount ?? 0}</p>
                {request.returnDate && (
                  <p>
                    Returned: {new Date(request.returnDate).toLocaleDateString()}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>My Space Bookings</h2>

        {bookings.length === 0 ? (
          <p>You have not made any space bookings.</p>
        ) : (
          <div className="dashboard-list">
            {bookings.map((booking) => (
              <article key={booking.id} className="dashboard-card">
                <h3>{booking.space?.name || 'Library Space'}</h3>
                <p>Status: <strong>{booking.status}</strong></p>
                <p>Date: {new Date(booking.date).toLocaleDateString()}</p>
                <p>
                  Time: {new Date(booking.startTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {' - '}
                  {new Date(booking.endTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default PatronDashboard;
