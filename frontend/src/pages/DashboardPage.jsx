import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <h1>
        Welcome, <span>{user?.name || 'User'}</span>!
      </h1>
      <p>You are logged in as a {user?.role}</p>

      <div className="dashboard-options">
        <Link to="/food/search" className="dashboard-card">
          <img
            src="/images/food.svg"
            alt="Food Database"
          />
          <h3>Food Database</h3>
          <p>Explore Ayurvedic food properties and nutritional values</p>
        </Link>

        <Link to="/practitioners" className="dashboard-card">
          <img
            src="/images/consult.svg"
            alt="Consultation"
          />
          <h3>Consultations</h3>
          <p>
            {user?.role === 'doctor'
              ? 'Manage your patient consultations'
              : 'Try booking a sample consultation'}
          </p>
        </Link>

        <Link to="/diet-plan/create" className="dashboard-card">
          <img
            src="/images/meal.svg"
            alt="Diet Plan"
          />
          <h3>Diet Plans</h3>
          <p>Create and manage personalized Ayurvedic diet plans</p>
        </Link>

        <Link to="/user/profile" className="dashboard-card">
          <img
            src="/images/profile.svg"
            alt="Profile"
          />
          <h3>My Profile</h3>
          <p>View and edit your profile information</p>
        </Link>
      </div>
    </div>
  );
}
