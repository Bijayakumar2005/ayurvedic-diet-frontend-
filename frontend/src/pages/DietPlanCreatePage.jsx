import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function DietPlanCreatePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    healthGoals: '',
    dietType: '',
    foodPreferences: '',
    allergies: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/api/diet-plans/generate', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      navigate(`/diet-plan/view/${data.dietPlan.id}`);
    } catch (err) {
      setError(err.message || 'Failed to generate diet plan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="diet-plan-create-container">
      <div className="page-header">
        <h1>Create Personalized Diet Plan</h1>
        <Link to="/diet-plan/list" className="btn-inline btn-secondary">
          View My Plans
        </Link>
      </div>

      <div className="info-box">
        <p style={{ margin: 0 }}>
          This sample menu repeats daily for seven days. Food preferences and allergies are recorded as notes only.
          The generator does not check ingredients for allergens. Use example data only.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-section">
        <div className="form-group">
          <label htmlFor="healthGoals">Health Goals *</label>
          <input
            type="text"
            id="healthGoals"
            maxLength={1000}
            name="healthGoals"
            value={form.healthGoals}
            onChange={handleChange}
            required
            placeholder="e.g., Weight loss, Better digestion, More energy"
          />
        </div>

        <div className="form-group">
          <label htmlFor="dietType">Diet Type *</label>
          <select
            id="dietType"
            name="dietType"
            value={form.dietType}
            onChange={handleChange}
            required
          >
            <option value="">Select Diet Type</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Non-vegetarian">Non-vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Pescatarian">Pescatarian</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="foodPreferences">Food Preferences (optional)</label>
          <textarea
            id="foodPreferences"
            maxLength={1000}
            name="foodPreferences"
            value={form.foodPreferences}
            onChange={handleChange}
            placeholder="e.g., I prefer spicy food, I like sweet fruits, I avoid dairy"
          />
        </div>

        <div className="form-group">
          <label htmlFor="allergies">Allergies or Intolerances (optional)</label>
          <textarea
            id="allergies"
            maxLength={1000}
            name="allergies"
            value={form.allergies}
            onChange={handleChange}
            placeholder="e.g., Gluten intolerance, Nut allergy, Lactose intolerance"
          />
        </div>

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Generating...' : 'Generate Diet Plan'}
        </button>
      </form>

      <div className="form-section">
        <h2 className="section-title">How It Works</h2>
        <ol>
          <li>The demo selects a sample template using your profile measurements or a general template if they are missing.</li>
          <li>It creates a daily breakfast, lunch and dinner menu and records your goals.</li>
          <li>Download your plan as a PDF to keep a copy after the server resets.</li>
        </ol>
      </div>
    </div>
  );
}
