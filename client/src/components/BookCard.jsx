
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/useReadingList';

function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const token = localStorage.getItem('access_token');

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const canManageReadingList = token && user?.role === 'PATRON';

  const isInReadingList = books.some(
    (savedBook) => savedBook.id === book.id
  );

  async function handleReadingList() {
    if (isInReadingList) {
      await removeBook(book.id);
    } else {
      await addBook(book);
    }
  }

  return (
    <div className="book-card">
      <div className="book-cover">
        <span>📚</span>
      </div>

      <div className="book-info">
        <span className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>

        <p className="book-author">
          By {book.author}
        </p>

        <p className="book-year">
          Published: {book.publishedYear || 'Unknown'}
        </p>

        <Link to={`/books/${book.id}`} className="details-link">
          View Details →
        </Link>

        {canManageReadingList && (
          <button
            type="button"
            onClick={handleReadingList}
            className="reading-list-button"
          >
            {isInReadingList
              ? 'Remove from Reading List'
              : 'Add to Reading List'}
          </button>
        )}

        {!token && (
          <p>
            <Link to="/login">Log in</Link> to save this book.
          </p>
        )}
      </div>
    </div>
  );
}

export default BookCard;
