import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function FoodSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';
  const initialCategory = searchParams.get('category') || '';

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setQueryInput(searchParams.get('query') || '');
  }, [searchParams]);

  useEffect(() => {
    const q = searchParams.get('query') || '';
    const cat = searchParams.get('category') || '';
    const params = new URLSearchParams();
    if (q) params.set('query', q);
    if (cat) params.set('category', cat);

    setLoading(true);
    setError('');
    apiRequest(`/api/foods${params.toString() ? `?${params.toString()}` : ''}`)
      .then((data) => {
        setFoods(data.foods || []);
        setCategories(data.categories || []);
      })
      .catch((err) => setError(err.message || 'Failed to load foods'))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (trimmed) {
      setSearchParams({ query: trimmed });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="food-search-container">
      <div className="search-header">
        <h1>Food Nutritional Database</h1>
        <p>Search for foods to view their nutritional values and Ayurvedic properties</p>
      </div>

      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="Search foods by name, category, or properties..."
          className="search-input"
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      <div className="category-filter">
        <button
          type="button"
          className={`category-button ${!initialCategory ? 'active' : ''}`}
          onClick={() => setSearchParams({})}
        >
          All Foods
        </button>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            className={`category-button ${initialCategory === cat ? 'active' : ''}`}
            onClick={() => setSearchParams({ category: cat })}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <p>Loading foods...</p>
        </div>
      ) : foods.length > 0 ? (
        <div>
          <h3>Found {foods.length} food items</h3>
          <div className="food-grid">
            {foods.map((food) => (
              <Link key={food.id} to={`/food/detail/${food.id}`} className="food-card">
                <span className="food-category">{food.category}</span>
                <h3>{food.name}</h3>
                <p className="food-description">{food.description}</p>

                <div className="food-properties">
                  <span className="property-tag">Calories: {food.calories} kcal</span>
                  <span className="property-tag">Dosha: {food.dosha}</span>
                </div>

                <span className="view-details-btn">View Details</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-results">
          <h3>No foods found</h3>
          <p>Try a different search term or browse by category</p>
        </div>
      )}
    </div>
  );
}
