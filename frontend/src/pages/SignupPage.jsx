import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'patient',
    inviteCode: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const data = await signup(form);
      navigate('/login', {
        state: { success: data.message || 'Registration successful. Please login.' },
      });
    } catch (err) {
      if (err.data?.fieldErrors) {
        setFieldErrors(err.data.fieldErrors);
      }
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="signup-container">
        <button
          className="back-arrow"
          type="button"
          onClick={() => navigate('/')}
          aria-label="Back to Home"
        >
          <svg viewBox="0 0 24 24">
            <path d="M15.5 5l-7 7 7 7" />
          </svg>
        </button>

        <img src="/images/logo.png" alt="Ayurveda Logo" />
        <h2>Create Account</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              maxLength={120}
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
            {fieldErrors.name && <span className="error">{fieldErrors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            {fieldErrors.email && <span className="error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="doctor">Doctor (invitation only)</option>
              <option value="patient">Patient</option>
            </select>
            {fieldErrors.role && <span className="error">{fieldErrors.role}</span>}
          </div>

          {form.role === 'doctor' && (
            <div className="form-group">
              <label htmlFor="inviteCode">Doctor invitation code</label>
              <input type="password" id="inviteCode" name="inviteCode" autoComplete="off"
                value={form.inviteCode} onChange={handleChange} required />
              <small>Use the email on your practitioner listing and the code provided by the demo owner.</small>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
            {fieldErrors.password && <span className="error">{fieldErrors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="extra-links">
            <p>
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
