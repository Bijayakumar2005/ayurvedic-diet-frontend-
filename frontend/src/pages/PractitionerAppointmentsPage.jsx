import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function PractitionerAppointmentsPage() {
  const { id } = useParams();
  const [practitioner, setPractitioner] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest(`/api/practitioners/${id}/appointments`)
      .then((data) => {
        setPractitioner(data.practitioner);
        setAppointments(data.appointments || []);
      })
      .catch((err) => setError(err.message || 'Failed to load appointments'))
      .finally(() => setLoading(false));
  }, [id]);

  const formatDateTime = (dtStr) => {
    if (!dtStr) return '';
    const d = new Date(dtStr);
    if (Number.isNaN(d.getTime())) return dtStr;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (loading) {
    return (
      <div className="loading-state">
        <p>Loading appointments...</p>
      </div>
    );
  }

  return (
    <div className="appointments-container">
      <h2>My appointments with {practitioner?.name || 'Practitioner'}</h2>
      {error && <div className="alert alert-error">{error}</div>}

      <table>
        <thead>
          <tr>
            <th>Patient Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Date &amp; time (IST)</th>
            <th>Status</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {appointments.length > 0 ? (
            appointments.map((appt) => (
              <tr key={appt.id}>
                <td>{appt.patientName}</td>
                <td>{appt.patientEmail}</td>
                <td>{appt.patientPhone}</td>
                <td>{formatDateTime(appt.appointmentDateTime)}</td>
                <td>{appt.status}</td>
                <td>{appt.notes}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center' }}>
                No appointments yet
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Link
        to="/dashboard"
        style={{
          display: 'inline-block',
          marginTop: '15px',
          padding: '10px 20px',
          background: '#4caf50',
          color: 'white',
          borderRadius: '6px',
          textDecoration: 'none',
        }}
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
