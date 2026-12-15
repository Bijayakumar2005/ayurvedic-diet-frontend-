import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function FoodDetailPage() {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/foods/${id}`)
      .then((data) => setFood(data))
      .catch((err) => setError(err.message || 'Food not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="loading-state">
        <p>Loading food details...</p>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="food-detail-container">
        <Link to="/food/search" className="back-button">
          Back to Search
        </Link>
        <div className="alert alert-error">{error || 'Food not found'}</div>
      </div>
    );
  }

  const benefitsList = food.benefits
    ? food.benefits.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const precautionsList = food.precautions
    ? food.precautions.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="food-detail-container">
      <Link to="/food/search" className="back-button">
        <svg viewBox="0 0 24 24">
          <path d="M15.5 5l-7 7 7 7" />
        </svg>
        Back to Search
      </Link>

      <div className="food-header">
        <span className="food-category">{food.category || 'Uncategorized'}</span>
        <h1>{food.name || 'Unknown Food'}</h1>
        <p className="food-description">{food.description || 'No description available.'}</p>
      </div>

      <div className="food-content">
        <div className="nutrition-section">
          <h2 className="section-title">Nutritional Information</h2>
          <div className="nutrition-grid">
            <div className="nutrition-item">
              <span className="nutrition-label">Calories</span>
              {food.calories != null ? (
                <span className="nutrition-value">{food.calories} kcal</span>
              ) : (
                <span className="nutrition-value empty-value">Not available</span>
              )}
            </div>
            <div className="nutrition-item">
              <span className="nutrition-label">Protein</span>
              {food.protein != null ? (
                <span className="nutrition-value">{food.protein} g</span>
              ) : (
                <span className="nutrition-value empty-value">Not available</span>
              )}
            </div>
            <div className="nutrition-item">
              <span className="nutrition-label">Carbohydrates</span>
              {food.carbohydrates != null ? (
                <span className="nutrition-value">{food.carbohydrates} g</span>
              ) : (
                <span className="nutrition-value empty-value">Not available</span>
              )}
            </div>
            <div className="nutrition-item">
              <span className="nutrition-label">Fat</span>
              {food.fat != null ? (
                <span className="nutrition-value">{food.fat} g</span>
              ) : (
                <span className="nutrition-value empty-value">Not available</span>
              )}
            </div>
            <div className="nutrition-item">
              <span className="nutrition-label">Fiber</span>
              {food.fiber != null ? (
                <span className="nutrition-value">{food.fiber} g</span>
              ) : (
                <span className="nutrition-value empty-value">Not available</span>
              )}
            </div>
          </div>
        </div>

        <div className="ayurveda-section">
          <h2 className="section-title">Ayurvedic Properties</h2>
          <div className="ayurveda-properties">
            <div className="property-row">
              <span className="property-label">Rasa (Taste):</span>
              <span className={`property-value ${!food.rasa ? 'empty-value' : ''}`}>
                {food.rasa || 'Not specified'}
              </span>
            </div>
            <div className="property-row">
              <span className="property-label">Virya (Energy):</span>
              <span className={`property-value ${!food.virya ? 'empty-value' : ''}`}>
                {food.virya || 'Not specified'}
              </span>
            </div>
            <div className="property-row">
              <span className="property-label">Vipaka (Effect):</span>
              <span className={`property-value ${!food.vipaka ? 'empty-value' : ''}`}>
                {food.vipaka || 'Not specified'}
              </span>
            </div>
            <div className="property-row">
              <span className="property-label">Dosha Effect:</span>
              <span className={`property-value ${!food.dosha ? 'empty-value' : ''}`}>
                {food.dosha || 'Not specified'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="benefits-section">
        <h2 className="section-title">Health Benefits</h2>
        {benefitsList.length > 0 ? (
          <ul className="benefits-list">
            {benefitsList.map((benefit, i) => (
              <li key={i}>{benefit}</li>
            ))}
          </ul>
        ) : (
          <p className="empty-value">No specific benefits information available.</p>
        )}
      </div>

      <div className="precautions-section">
        <h2 className="section-title">Precautions</h2>
        {precautionsList.length > 0 ? (
          <ul className="precautions-list">
            {precautionsList.map((precaution, i) => (
              <li key={i}>{precaution}</li>
            ))}
          </ul>
        ) : (
          <p className="empty-value">No specific precautions information available.</p>
        )}
      </div>
    </div>
  );
}
