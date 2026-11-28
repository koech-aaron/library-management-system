
function BookSkeleton() {
  return (
    <div className="book-card skeleton-card">
      <div className="skeleton-cover"></div>

      <div className="book-info">
        <div className="skeleton-line skeleton-genre"></div>
        <div className="skeleton-line skeleton-title"></div>
        <div className="skeleton-line skeleton-author"></div>
        <div className="skeleton-line skeleton-year"></div>
        <div className="skeleton-line skeleton-button"></div>
      </div>
    </div>
  );
}

export default BookSkeleton;
