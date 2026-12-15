import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, downloadDietPlanPdf } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DietPlanListPage() {
  const { user } = useAuth();
  const [dietPlans, setDietPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/diet-plans')
      .then((data) => setDietPlans(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || 'Failed to load diet plans'))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  };

  const handleDownload = async (planId) => {
    try {
      await downloadDietPlanPdf(planId, user?.name);
    } catch (err) {
      setError(err.message || 'Failed to download PDF');
    }
  };

  return (
    <div className="diet-plan-container">
      <div className="page-header">
        <h1>My Diet Plans</h1>
        <Link to="/diet-plan/create" className="create-btn">
          Create New Plan
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <p>Loading your diet plans...</p>
        </div>
      ) : dietPlans.length > 0 ? (
        <div className="plans-grid">
          {dietPlans.map((plan) => (
            <div key={plan.id} className="plan-card">
              <h3 className="plan-name">{plan.planName}</h3>

              <div className="plan-meta-list">
                <div className="meta-row">
                  <svg viewBox="0 0 24 24">
                    <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19a2 2 0 002 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                  </svg>
                  <span>{plan.durationDays} days</span>
                </div>

                <div className="meta-row">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                  </svg>
                  <span>{plan.primaryDosha || 'Not specified'}</span>
                </div>

                <div className="meta-row">
                  <svg viewBox="0 0 24 24">
                    <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" />
                  </svg>
                  <span>{plan.healthGoals || 'No specific goals'}</span>
                </div>

                <div className="meta-row">
                  <svg viewBox="0 0 24 24">
                    <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                  </svg>
                  <span>{formatDate(plan.createdAt)}</span>
                </div>
              </div>

              <div className="plan-actions">
                <Link to={`/diet-plan/view/${plan.id}`} className="view-btn">
                  View Plan
                </Link>
                <button
                  type="button"
                  onClick={() => handleDownload(plan.id)}
                  className="download-btn"
                >
                  Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <svg viewBox="0 0 24 24">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
          </svg>
          <h3>No diet plans yet</h3>
          <p>Create your first personalized Ayurvedic diet plan to get started on your health journey.</p>
          <Link to="/diet-plan/create" className="create-btn">
            Create Your First Plan
          </Link>
        </div>
      )}
    </div>
  );
}
