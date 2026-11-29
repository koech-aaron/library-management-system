
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
} from 'react';

const ReadingListContext = createContext();

const initialState = {
  books: JSON.parse(localStorage.getItem('readingList')) || [],
};

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.books.some((book) => book.id === action.payload.id)) {
        return state;
      }

      return {
        ...state,
        books: [...state.books, action.payload],
      };

    case 'REMOVE_BOOK':
      return {
        ...state,
        books: state.books.filter(
          (book) => book.id !== action.payload
        ),
      };

    case 'CLEAR_LIST':
      return {
        ...state,
        books: [],
      };

    case 'REPLACE_LIST':
      return {
        ...state,
        books: action.payload,
      };

    default:
      return state;
  }
}

// Convert backend reading-list records into ordinary book objects
function normalizeBooks(items) {
  return items.map((item) => item.book || item);
}

export function ReadingListProvider({ children }) {
  const [state, dispatch] = useReducer(
    readingListReducer,
    initialState
  );

  const API_URL = import.meta.env.VITE_API_URL;

  // Keep the reading list saved in localStorage
  useEffect(() => {
    localStorage.setItem(
      'readingList',
      JSON.stringify(state.books)
    );
  }, [state.books]);

  // Add a book locally and, if logged in, to the account
  const addBook = async (book) => {
    if (state.books.some((item) => item.id === book.id)) {
      return;
    }

    dispatch({ type: 'ADD_BOOK', payload: book });

    const token = localStorage.getItem('access_token');

    if (token) {
      try {
        const response = await fetch(`${API_URL}/reading-list/merge`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookIds: [book.id] }),
        });

        if (!response.ok) {
          throw new Error('Could not save book to account');
        }

        const result = await response.json();

        dispatch({
          type: 'REPLACE_LIST',
          payload: normalizeBooks(result),
        });
      } catch (error) {
        console.error('Reading list sync failed:', error);
      }
    }
  };

  // Remove a book locally and from the account
  const removeBook = async (bookId) => {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });

    const token = localStorage.getItem('access_token');

    if (token) {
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
          throw new Error('Could not remove book from account');
        }
      } catch (error) {
        console.error('Reading list removal failed:', error);
      }
    }
  };

  // Clear the local and account reading lists
  const clearList = async () => {
    dispatch({ type: 'CLEAR_LIST' });

    const token = localStorage.getItem('access_token');

    if (token) {
      try {
        const response = await fetch(`${API_URL}/reading-list`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Could not clear account reading list');
        }
      } catch (error) {
        console.error('Reading list clearing failed:', error);
      }
    }
  };

  // Merge guest books into the logged-in user's account
  const syncWithAccount = async (token) => {
    try {
      const response = await fetch(`${API_URL}/reading-list/merge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: state.books.map((book) => book.id),
        }),
      });

      if (!response.ok) {
        throw new Error('Could not synchronise reading list');
      }

      const result = await response.json();

      dispatch({
        type: 'REPLACE_LIST',
        payload: normalizeBooks(result),
      });

      return true;
    } catch (error) {
      console.error('Reading list synchronisation failed:', error);
      return false;
    }
  };

  return (
    <ReadingListContext.Provider
      value={{
        books: state.books,
        addBook,
        removeBook,
        clearList,
        syncWithAccount,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  return useContext(ReadingListContext);
}
