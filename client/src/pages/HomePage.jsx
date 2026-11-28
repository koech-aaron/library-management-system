
import { useState, useEffect, useCallback } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [sortBy, setSortBy] = useState('title');

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const API_URL = import.meta.env.VITE_API_URL;

        const response = await fetch(`${API_URL}/genres`);

        if (!response.ok) {
          throw new Error('Failed to fetch genres');
        }

        const result = await response.json();

        setGenres(Array.isArray(result) ? result : result.data || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    }

    fetchGenres();
  }, []);

  return (
    <div className="home-page">
      <header className="page-header">
        <h1>Library Management System</h1>
        <p>Discover your next favourite book.</p>
      </header>

<section className="catalog-controls">
  <SearchBar onSearch={handleSearch} />

  <select
    value={genreId}
    onChange={(e) => setGenreId(e.target.value)}
  >
    <option value="">All Genres</option>
    {genres.map((genre) => (
      <option key={genre.id} value={genre.id}>
        {genre.name}
      </option>
    ))}
  </select>

  <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
  >
    <option value="title">Sort by Title</option>
    <option value="author">Sort by Author</option>
  </select>
</section>


      <BookGrid
  genreId={genreId}
  search={search}
  sortBy={sortBy}
  />
    </div>
  );
}

export default HomePage;
