import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function PractitionersPage() {
  const [practitioners, setPractitioners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/practitioners')
      .then((data) => setPractitioners(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.message || 'Failed to load practitioners'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="practitioners-container">
      <h2>Demo Practitioners</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">
          <p>Loading practitioners...</p>
        </div>
      ) : practitioners.length === 0 ? (
        <p>No practitioners available at the moment.</p>
      ) : (
        practitioners.map((p) => (
          <div key={p.id} className="practitioner-card">
            <h3>{p.name}</h3>
            <p>
              <strong>Specialization:</strong> {p.specialization}
            </p>
            <p>
              <strong>Qualifications:</strong> {p.qualifications}
            </p>
            <p>
              <strong>Experience:</strong> {p.experience}
            </p>
            <p>
              <strong>Consultation Fee:</strong> ₹{p.consultationFee}
            </p>
            <p>
              <strong>Email:</strong> {p.email}
            </p>
            <Link to={`/practitioners/${p.id}`} className="btn-inline btn-primary">
              View Details
            </Link>
          </div>
        ))
      )}
    </div>
  );
}
