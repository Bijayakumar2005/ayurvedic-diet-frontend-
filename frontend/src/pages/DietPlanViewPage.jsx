import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest, downloadDietPlanPdf } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DietPlanViewPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dietPlan, setDietPlan] = useState(null);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/diet-plans/${id}`)
      .then((data) => {
        setDietPlan(data.dietPlan);
        setMeals(data.meals || []);
      })
      .catch((err) => setError(err.message || 'Diet plan not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this diet plan?')) {
      return;
    }
    try {
      await apiRequest(`/api/diet-plans/${id}`, { method: 'DELETE' });
      navigate('/diet-plan/list');
    } catch (err) {
      setError(err.message || 'Failed to delete diet plan');
    }
  };

  const handleDownload = async () => {
    try {
      await downloadDietPlanPdf(id, user?.name);
    } catch (err) {
      setError(err.message || 'Failed to download PDF');
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <p>Loading diet plan...</p>
      </div>
    );
  }

  if (error || !dietPlan) {
    return (
      <div className="diet-plan-container">
        <div className="alert alert-error">{error || 'Diet plan not found'}</div>
        <Link to="/diet-plan/list" className="btn-inline btn-secondary">
          View All Plans
        </Link>
      </div>
    );
  }

  return (
    <div className="diet-plan-container">
      <div className="plan-header">
        <h1>{dietPlan.planName}</h1>
        <div className="plan-meta">
          <span className="meta-item">Duration: {dietPlan.durationDays} days</span>
          <span className="meta-item">Sample template: {dietPlan.primaryDosha}</span>
          <span className="meta-item">Diet Type: {dietPlan.dietType}</span>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Daily Meal Plan</h2>
        <p>Sample menu only. Ingredients have not been checked against allergies.</p>
        {meals.length > 0 ? (
          <div className="meals-grid">
            {meals.map((meal, idx) => (
              <div key={idx} className="meal-card">
                <div className="meal-header">
                  <span className="meal-type">{meal.mealType}</span>
                  <span className="meal-time">{meal.time}</span>
                </div>

                {(meal.foodItems || []).map((food, fIdx) => (
                  <div key={fIdx} className="food-item">
                    <span className="food-name">{food.name}</span>
                    <span className="food-details">
                      {food.quantity} {food.unit} ({food.preparation})
                    </span>
                  </div>
                ))}

                {meal.instructions && (
                  <div className="meal-instructions">{meal.instructions}</div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No meal plan available.</p>
          </div>
        )}
      </div>

      <div className="section">
        <h2 className="section-title">Ayurvedic Recommendations</h2>
        <div className="recommendations">
          {dietPlan.recommendations || 'No recommendations available.'}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Plan Details</h2>
        <p>
          <strong>Health Goals:</strong> {dietPlan.healthGoals || 'Not specified'}
        </p>
        {dietPlan.foodPreferences && (
          <p>
            <strong>Food Preferences:</strong> {dietPlan.foodPreferences}
          </p>
        )}
        {dietPlan.allergies && (
          <p>
            <strong>Allergies:</strong> {dietPlan.allergies}
          </p>
        )}
        <p>
          <strong>Created:</strong> {dietPlan.createdAt}
        </p>
      </div>

      <div className="action-buttons">
        <Link to="/diet-plan/create" className="btn-inline btn-primary">
          Create New Plan
        </Link>
        <Link to="/diet-plan/list" className="btn-inline btn-secondary">
          View All Plans
        </Link>
        <button type="button" onClick={handleDownload} className="btn-inline btn-primary">
          Download PDF
        </button>
        <button type="button" onClick={handleDelete} className="btn-inline btn-danger">
          Delete Plan
        </button>
      </div>
    </div>
  );
}
