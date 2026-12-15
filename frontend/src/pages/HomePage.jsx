import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <h1>Welcome to Ayurvedic Diet Manager</h1>
        <p>
          A holistic platform integrating modern nutrition with Ayurveda, empowering doctors and patients
          with personalized diet planning, food insights, and expert consultations.
        </p>
      </section>

      <section className="features">
        <Link to={user ? '/diet-plan/create' : '/login'} className="feature-card">
          <img
            src="/images/meal.svg"
            alt="Diet Plan"
          />
          <h3>Suggest Diet Plan</h3>
          <p>Create a sample daily menu and download your seven-day plan as a PDF.</p>
        </Link>

        <Link to="/food/search" className="feature-card">
          <img
            src="/images/food.svg"
            alt="Food Search"
          />
          <h3>Food Nutritional Value</h3>
          <p>Search foods by name and get complete nutrient data along with Ayurvedic properties.</p>
        </Link>

        <Link to={user ? '/practitioners' : '/login'} className="feature-card">
          <img
            src="/images/consult.svg"
            alt="Doctor Consult"
          />
          <h3>Consult a Doctor</h3>
          <p>Explore example practitioner profiles and try booking a consultation.</p>
        </Link>
      </section>
    </>
  );
}
