
import { useCallback, useEffect, useState } from 'react';

function LibrarianDashboard() {
  const API_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('access_token');

  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const [requestsResponse, bookingsResponse] = await Promise.all([
      fetch(`${API_URL}/borrow-requests`, { headers }),
      fetch(`${API_URL}/bookings`, { headers }),
    ]);

    const requestsData = await requestsResponse.json();
    const bookingsData = await bookingsResponse.json();

    if (!requestsResponse.ok || !bookingsResponse.ok) {
      throw new Error('Could not load management information.');
    }

    return {
      requests: requestsData.data || requestsData,
      bookings: bookingsData.data || bookingsData,
    };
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

  async function updateBorrowRequest(id, status) {
    try {
      setError('');
      setMessage('');

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await fetch(
        `${API_URL}/borrow-requests/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Could not update request.');
      }

      setMessage(`Borrowing request ${status.toLowerCase()} successfully.`);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    }
  }

  async function updateBooking(id, status) {
    try {
      setError('');
      setMessage('');

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await fetch(
        `${API_URL}/bookings/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Could not update booking.');
      }

      setMessage(`Booking ${status.toLowerCase()} successfully.`);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    }
  }

  if (loading) {
    return <p className="dashboard-container">Loading librarian dashboard...</p>;
  }

  return (
    <main className="dashboard-container">
      <h1>Librarian Dashboard</h1>
      <p>Manage borrowing requests and library space bookings.</p>

      {error && <p className="error-message">{error}</p>}
      {message && <p className="success-message">{message}</p>}

      <section className="dashboard-section">
        <h2>Borrowing Requests ({requests.length})</h2>

        {requests.length === 0 ? (
          <p>No borrowing requests available.</p>
        ) : (
          <div className="dashboard-list">
            {requests.map((request) => (
              <article key={request.id} className="dashboard-card">
                <h3>{request.book?.title || 'Book'}</h3>
                <p>Patron: {request.user?.name || 'Unknown'}</p>
                <p>Email: {request.user?.email || 'Unavailable'}</p>
                <p>Status: <strong>{request.status}</strong></p>
                <p>
                  Requested: {new Date(request.createdAt).toLocaleDateString()}
                </p>
                {request.dueDate && (
                  <p>
                    Due: {new Date(request.dueDate).toLocaleDateString()}
                  </p>
                )}
                <p>Fine: {request.fineAmount ?? 0}</p>

                {request.status === 'PENDING' && (
                  <div className="dashboard-actions">
                    <button
                      type="button"
                      onClick={() => updateBorrowRequest(request.id, 'APPROVED')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBorrowRequest(request.id, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {request.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => updateBorrowRequest(request.id, 'RETURNED')}
                  >
                    Process Return
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>Space Bookings ({bookings.length})</h2>

        {bookings.length === 0 ? (
          <p>No space bookings available.</p>
        ) : (
          <div className="dashboard-list">
            {bookings.map((booking) => (
              <article key={booking.id} className="dashboard-card">
                <h3>{booking.space?.name || 'Library Space'}</h3>
                <p>Patron: {booking.user?.name || 'Unknown'}</p>
                <p>Email: {booking.user?.email || 'Unavailable'}</p>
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

                {booking.status === 'PENDING' && (
                  <div className="dashboard-actions">
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, 'CONFIRMED')}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBooking(booking.id, 'CANCELLED')}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default LibrarianDashboard;
