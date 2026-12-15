import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="error-container">
      <h1 className="error-code">404</h1>
      <p className="error-message">Page Not Found</p>
      <Link to="/" className="home-link">
        Return to Home
      </Link>
    </div>
  );
}
