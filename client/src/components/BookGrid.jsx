
import { useEffect, useState } from 'react';
import BookCard from './BookCard';
import BookSkeleton from './BookSkeleton';

function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (genreId) {
          params.append('genreId', genreId);
        }

        if (search) {
          params.append('search', search);
        }

        const API_URL = import.meta.env.VITE_API_URL;

        const response = await fetch(
          `${API_URL}/books?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch books. Please try again.');
        }

        const result = await response.json();

        setBooks(result.data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
  return (
    <div className="book-grid">
      {Array.from({ length: 8 }).map((_, index) => (
        <BookSkeleton key={index} />
      ))}
    </div>
  );
}
  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (books.length === 0) {
    return (
      <p className="status-message">
        No books found. Try another search or genre.
      </p>
    );
  }

  const sortedBooks = [...books].sort((a, b) => {
  return a[sortBy].localeCompare(b[sortBy]);
});

return (
  <div className="book-grid">
    {sortedBooks.map((book) => (
      <BookCard key={book.id} book={book} />
    ))}
  </div>
);
}

export default BookGrid;
