
import './App.css';

import { Routes, Route } from 'react-router-dom';

import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import PatronDashboard from './pages/PatronDashboard';
import LibrarianDashboard from './pages/LibrarianDashboard';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { ReadingListProvider } from './context/ReadingListContext.jsx';

function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/book-space"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-dashboard"
          element={
            <ProtectedRoute allowedRoles={['PATRON']}>
              <PatronDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/librarian"
          element={
            <ProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  );
}

export default App;
