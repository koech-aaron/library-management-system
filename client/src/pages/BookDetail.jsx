
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import BookReviews from '../components/BookReviews';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchBook() {
      try {
        setLoading(true);
        setError('');

        const API_URL = import.meta.env.VITE_API_URL;

        const response = await fetch(`${API_URL}/books/${id}`);

        if (!response.ok) {
          throw new Error('Book not found or could not be loaded.');
        }

        const result = await response.json();

        setBook(result.data || result);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    }

    fetchBook();
  }, [id]);

  if (loading) {
    return <p className="status-message">Loading book details...</p>;
  }

  if (error) {
    return (
      <div className="detail-page">
        <p className="error-message">{error}</p>
        <Link to="/">← Back to Catalogue</Link>
      </div>
    );
  }

  if (!book) {
    return <p className="status-message">Book not found.</p>;
  }

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">
        ← Back to Catalogue
      </Link>

      <div className="detail-card">
        <div className="detail-cover">📚</div>

        <div className="detail-info">
          <span className="book-genre">
            {book.genre?.name || 'Uncategorized'}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">By {book.author}</p>

          <div className="detail-description">
            <h3>About this book</h3>
            <p>{book.description || 'No description available.'}</p>
          </div>

          <div className="detail-meta">
            <p>
              <strong>ISBN:</strong> {book.isbn || 'Not available'}
            </p>
            <p>
              <strong>Published:</strong> {book.publishedYear || 'Unknown'}
            </p>
            <p>
              <strong>Total Copies:</strong>{' '}
              {book.totalCopies ?? 'Not specified'}
            </p>
          </div>
        </div>
      </div>

      <BookReviews bookId={id} />
    </div>
  );
}

export default BookDetail;
