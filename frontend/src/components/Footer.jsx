import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-section">
          <h4>About AyurDiet</h4>
          <p>Explore Ayurvedic food descriptions and try creating and downloading a sample meal plan.</p>
        </div>
        <div className="footer-section">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/food/search">Food database</Link></li>
            <li><Link to="/diet-plan/list">My diet plans</Link></li>
            <li><Link to="/practitioners">Demo consultations</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Before you start</h4>
          <p>Use fictional details. This educational demo cannot arrange real consultations or check meals for allergies.</p>
        </div>
      </div>
      <div className="footer-bottom">&copy; {new Date().getFullYear()} AyurDiet</div>
    </footer>
  );
}
