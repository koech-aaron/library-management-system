
import { useCallback, useEffect, useState } from 'react';

function BookReviews({ bookId }) {
  const API_URL = import.meta.env.VITE_API_URL;

  const token = localStorage.getItem('access_token');

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const currentUserId = currentUser?.id || currentUser?.userId;

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchReviews = useCallback(async () => {
    const response = await fetch(
      `${API_URL}/books/${bookId}/reviews`,
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Could not load reviews.');
    }

    const data = result.data || result;

    return {
      reviews: data.reviews || [],
      averageRating: data.averageRating || 0,
      totalReviews: data.totalReviews || 0,
    };
  }, [API_URL, bookId]);

  const applyReviews = useCallback((data) => {
    setReviews(data.reviews);
    setAverageRating(data.averageRating);
    setTotalReviews(data.totalReviews);
    setError('');
  }, []);

  const refreshReviews = useCallback(async () => {
    try {
      applyReviews(await fetchReviews());
    } catch (err) {
      setError(err.message || 'Could not load reviews.');
    } finally {
      setLoading(false);
    }
  }, [applyReviews, fetchReviews]);

  useEffect(() => {
    let ignore = false;

    fetchReviews()
      .then((data) => {
        if (!ignore) applyReviews(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message || 'Could not load reviews.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [applyReviews, fetchReviews]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!token) {
      setError('Please log in before submitting a review.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const url = editingId
        ? `${API_URL}/books/${bookId}/reviews/${editingId}`
        : `${API_URL}/books/${bookId}/reviews`;

      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating: Number(rating),
          comment,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || 'Could not submit your review.',
        );
      }

      setComment('');
      setRating(5);
      setEditingId(null);

      setSuccess(
        editingId
          ? 'Your review has been updated!'
          : 'Your review has been submitted!',
      );

      await refreshReviews();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(review) {
    setEditingId(review.id);
    setRating(review.rating);
    setComment(review.comment || '');
    setError('');
    setSuccess('');

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  }

  async function handleDelete(reviewId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this review?',
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      const response = await fetch(
        `${API_URL}/books/${bookId}/reviews/${reviewId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || 'Could not delete review.');
      }

      setSuccess('Review deleted successfully.');
      await refreshReviews();
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setRating(5);
    setComment('');
    setError('');
  }

  return (
    <section className="reviews-section">
      <div className="reviews-heading">
        <h2>Reader Reviews</h2>

        <div className="reviews-summary">
          <span className="average-rating">
            {averageRating.toFixed(1)} / 5
          </span>

          <span className="rating-stars">
            {'★'.repeat(Math.round(averageRating))}
            {'☆'.repeat(5 - Math.round(averageRating))}
          </span>

          <span className="review-count">
            Based on {totalReviews} review
            {totalReviews === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {loading ? (
        <p className="status-message">Loading reviews...</p>
      ) : (
        <div className="reviews-list">
          {reviews.length === 0 ? (
            <p className="status-message">
              No reviews yet. Be the first to review this book!
            </p>
          ) : (
            reviews.map((review) => {
              const isOwner =
                currentUserId &&
                review.userId === currentUserId;

              return (
                <article className="review-card" key={review.id}>
                  <div className="review-card-header">
                    <strong>
                      {review.user?.name || 'Library member'}
                    </strong>

                    <span className="rating-stars">
                      {'★'.repeat(review.rating)}
                      {'☆'.repeat(5 - review.rating)}
                    </span>
                  </div>

                  <p className="review-comment">
                    {review.comment || 'No written comment.'}
                  </p>

                  <small className="review-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </small>

                  {isOwner && (
                    <div className="review-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(review)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(review.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      <div className="review-form-container">
        <h3>
          {editingId ? 'Edit Your Review' : 'Write a Review'}
        </h3>

        {!token ? (
          <p>
            Please <a href="/login">log in</a> to write a review.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="review-form">
            <label htmlFor="review-rating">Your rating</label>

            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              required
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very Good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>

            <label htmlFor="review-comment">Your comment</label>

            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this book..."
              maxLength={1000}
              rows={4}
            />

            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}

            <div className="review-form-actions">
              <button type="submit" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Review'
                    : 'Submit Review'}
              </button>

              {editingId && (
                <button type="button" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default BookReviews;
