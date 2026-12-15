import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function PractitionerViewPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [practitioner, setPractitioner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState({
    patientName: user?.name || '',
    patientEmail: user?.email || '',
    patientPhone: '',
    appointmentDateTime: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest(`/api/practitioners/${id}`)
      .then((data) => setPractitioner(data))
      .catch((err) => setError(err.message || 'Practitioner not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBooking((prev) => ({ ...prev, [name]: value }));
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiRequest(`/api/practitioners/${id}/book`, {
        method: 'POST',
        body: JSON.stringify(booking),
      });
      navigate(`/practitioners/${id}/success`);
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <p>Loading practitioner...</p>
      </div>
    );
  }

  if (!practitioner) {
    return (
      <div className="practitioners-container">
        <div className="alert alert-error">{error || 'Practitioner not found'}</div>
        <Link to="/practitioners" className="btn-inline btn-secondary">
          Back to Practitioners
        </Link>
      </div>
    );
  }

  return (
    <div className="practitioners-container">
      <div className="profile-card">
        <h2>{practitioner.name}</h2>
        <p>
          <strong>Specialization:</strong> {practitioner.specialization}
        </p>
        <p>
          <strong>Qualifications:</strong> {practitioner.qualifications}
        </p>
        <p>
          <strong>Experience:</strong> {practitioner.experience}
        </p>
        <p>
          <strong>Consultation Fee:</strong> ₹{practitioner.consultationFee}
        </p>
        <p>
          <strong>Email:</strong> {practitioner.email}
        </p>
        <p>
          <strong>Bio:</strong> {practitioner.bio}
        </p>

        {user?.role === 'doctor' && user.email !== practitioner.email ? (
          <Link className="btn-inline btn-secondary" to="/practitioners">Select your own listing to view appointments</Link>
        ) : user?.role === 'doctor' ? (
          <div style={{ marginTop: '20px' }}>
            <Link
              to={`/practitioners/${practitioner.id}/appointments`}
              style={{
                display: 'inline-block',
                padding: '10px 20px',
                background: '#2196f3',
                color: 'white',
                borderRadius: '6px',
                textDecoration: 'none',
              }}
            >
              View My Appointments
            </Link>
          </div>
        ) : (
          <div className="book-form">
            <Link className="btn-inline btn-secondary" to={`/practitioners/${id}/appointments`}>My appointments</Link>
            <h3>Book a Demo Consultation</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleBook}>
              <div className="form-group">
                <label htmlFor="patientName">Name:</label>
                <input
                  id="patientName"
                  type="text"
                  name="patientName"
                  value={booking.patientName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="patientEmail">Email:</label>
                <input
                  id="patientEmail"
                  type="email"
                  name="patientEmail"
                  value={booking.patientEmail}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="patientPhone">Phone:</label>
                <input
                  id="patientPhone"
                  type="text"
                  name="patientPhone"
                  value={booking.patientPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="appointmentDateTime">Preferred date and time (IST)</label>
                <input
                  id="appointmentDateTime"
                  type="datetime-local"
                  name="appointmentDateTime"
                  value={booking.appointmentDateTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="notes">Notes:</label>
                <textarea
                  id="notes"
                  maxLength={1000}
                  name="notes"
                  rows="3"
                  value={booking.notes}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" disabled={submitting}>
                {submitting ? 'Booking...' : 'Book Appointment'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
