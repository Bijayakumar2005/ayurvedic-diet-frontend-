import React from 'react';
import { Link, useParams } from 'react-router-dom';

export default function AppointmentSuccessPage() {
  const { id } = useParams();
  return (
    <div className="success-card">
      <h2>Demo appointment requested</h2>
      <p>Your request is saved in the demo. No real consultation has been scheduled.</p>
      <Link to={`/practitioners/${id}/appointments`}>View my appointments</Link>
      <Link to="/practitioners">Back to Practitioners</Link>
      <Link to="/dashboard">Go to Dashboard</Link>
    </div>
  );
}
