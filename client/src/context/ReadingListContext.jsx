
import { useReducer, useEffect, useCallback } from 'react';
import { ReadingListContext } from './ReadingListContext';

const initialState = {
  books: [],
};

function readingListReducer(state, action) {
  switch (action.type) {
    case 'REPLACE_LIST':
      return {
        ...state,
        books: action.payload,
      };

    case 'CLEAR_LIST':
      return {
        ...state,
        books: [],
      };

    default:
      return state;
  }
}

// Backend records contain a nested book property.
function normalizeBooks(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => item.book || item);
}

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(
    readingListReducer,
    initialState
  );

  const API_URL = import.meta.env.VITE_API_URL;

  // Load only the reading list belonging to the supplied login token.
  const loadFromAccount = useCallback(async (token) => {
    if (!token) {
      dispatch({ type: 'CLEAR_LIST' });
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/reading-list`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Could not load your account reading list.');
      }

      const result = await response.json();

      dispatch({
        type: 'REPLACE_LIST',
        payload: normalizeBooks(result.data || result),
      });

      return true;
    } catch (error) {
      console.error('Reading list loading failed:', error);
      dispatch({ type: 'CLEAR_LIST' });
      return false;
    }
  }, [API_URL]);

  // Automatically load the current patron's list when the app opens.
  useEffect(() => {
    const token = localStorage.getItem('access_token');

    const user = (() => {
      try {
        return JSON.parse(localStorage.getItem('user') || 'null');
      } catch {
        return null;
      }
    })();

    if (token && user?.role === 'PATRON') {
      loadFromAccount(token);
    } else {
      dispatch({ type: 'CLEAR_LIST' });
    }
  }, [loadFromAccount]);

  // Add a book to the logged-in user's database reading list.
  const addBook = async (book) => {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/reading-list/merge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: [book.id],
        }),
      });

      if (!response.ok) {
        throw new Error('Could not save book to your reading list.');
      }

      const result = await response.json();

      dispatch({
        type: 'REPLACE_LIST',
        payload: normalizeBooks(result.data || result),
      });

      return true;
    } catch (error) {
      console.error('Adding book failed:', error);
      return false;
    }
  };

  // Remove a book from the logged-in user's list.
  const removeBook = async (bookId) => {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return false;
    }

    try {
      const response = await fetch(
        `${API_URL}/reading-list/${encodeURIComponent(bookId)}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Could not remove book from your reading list.');
      }

      await loadFromAccount(token);
      return true;
    } catch (error) {
      console.error('Removing book failed:', error);
      return false;
    }
  };

  // Clear the logged-in user's list in the database.
  const clearList = async () => {
    const token = localStorage.getItem('access_token');

    if (!token) {
      dispatch({ type: 'CLEAR_LIST' });
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/reading-list`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Could not clear your reading list.');
      }

      dispatch({ type: 'CLEAR_LIST' });
      return true;
    } catch (error) {
      console.error('Clearing reading list failed:', error);
      return false;
    }
  };

  // Clear only the current browser state during logout.
  // This does NOT delete books from the user's database account.
  const clearLocalList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  return (
    <ReadingListContext.Provider
      value={{
        books: state.books,
        addBook,
        removeBook,
        clearList,
        loadFromAccount,
        clearLocalList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}
