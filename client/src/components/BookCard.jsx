
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const isInReadingList = books.some(
    (savedBook) => savedBook.id === book.id
  );

  function handleReadingList() {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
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

        <button
          type="button"
          onClick={handleReadingList}
          className="reading-list-button"
        >
          {isInReadingList
            ? 'Remove from Reading List'
            : 'Add to Reading List'}
        </button>
      </div>
    </div>
  );
}

export default BookCard;
