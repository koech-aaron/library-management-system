
import { Link } from 'react-router-dom';

function BookCard({ book }) {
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
      </div>
    </div>
  );
}

export default BookCard;
