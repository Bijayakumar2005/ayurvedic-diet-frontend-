import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest, DEFAULT_AVATAR, getImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { updateSessionUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    age: '',
    gender: '',
    weight: '',
    height: '',
    notes: '',
    photoUrl: '',
  });
  const [previewSrc, setPreviewSrc] = useState(DEFAULT_AVATAR);
  const [imageFile, setImageFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest('/api/user/profile')
      .then((u) => {
        setForm({
          name: u.name || '',
          email: u.email || '',
          age: u.age ?? '',
          gender: u.gender || '',
          weight: u.weight ?? '',
          height: u.height ?? '',
          notes: u.notes || '',
          photoUrl: u.photoUrl || '',
        });
        setPreviewSrc(getImageUrl(u.photoUrl));
      })
      .catch((err) => setError(err.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        e.target.value = '';
        setError('Choose a PNG or JPEG photo up to 2 MB.');
        return;
      }
      setError('');
      setImageFile(file);
      setRemovePhoto(false);
      const reader = new FileReader();
      reader.onload = (ev) => setPreviewSrc(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    if (window.confirm('Remove profile photo?')) {
      setImageFile(null);
      document.getElementById('imageFile').value = '';
      setRemovePhoto(true);
      setPreviewSrc(DEFAULT_AVATAR);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSaving(true);

    try {
      const fd = new FormData();
      fd.append('name', form.name);
      if (form.age !== '') fd.append('age', form.age);
      if (form.gender !== '') fd.append('gender', form.gender);
      if (form.weight !== '') fd.append('weight', form.weight);
      if (form.height !== '') fd.append('height', form.height);
      fd.append('notes', form.notes || '');
      fd.append('removePhoto', String(removePhoto));
      if (imageFile) fd.append('imageFile', imageFile);

      const data = await apiRequest('/api/user/profile', {
        method: 'PUT',
        body: fd,
      });

      updateSessionUser(data.user);
      setForm((prev) => ({ ...prev, photoUrl: data.user.photoUrl || '' }));
      setPreviewSrc(getImageUrl(data.user.photoUrl));
      setImageFile(null);
      document.getElementById('imageFile').value = '';
      setRemovePhoto(false);
      setSuccess(data.message || 'Profile updated successfully');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }
    try {
      await apiRequest('/api/user/profile', { method: 'DELETE' });
      await logout();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to delete account');
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card" role="region" aria-label="Profile card">
        <div className="profile-photo">
          <div className="photo-box" aria-label="Profile photo container">
            <img id="profileImg" src={previewSrc} alt="Profile photo" />
          </div>

          <div className="photo-actions">
            <label htmlFor="imageFile" className="btn ghost" title="Upload profile photo">
              Upload Photo
            </label>
            <button
              type="button"
              id="removePhoto"
              className="btn ghost"
              title="Remove photo"
              onClick={handleRemovePhoto}
            >
              Remove
            </button>
          </div>

          <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--muted)' }}>
            PNG or JPEG, up to 2 MB.
          </div>
        </div>

        <div className="profile-form">
          <h2>Your Profile</h2>
          <p className="lead">Add or update your personal details.</p>

          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="grid">
              <div className="form-group">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  maxLength={120}
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g., Dr. Meera Sharma"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="emailDisplay">Email</label>
                <input id="emailDisplay" type="email" value={form.email} disabled />
              </div>

              <div className="form-group">
                <label htmlFor="age">Age</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="e.g., 34"
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender">Gender</label>
                <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                  <option value="prefer_not">Prefer not to say</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="weight">Weight (kg)</label>
                <input
                  id="weight"
                  name="weight"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="e.g., 68.5"
                />
              </div>

              <div className="form-group">
                <label htmlFor="height">Height (cm)</label>
                <input
                  id="height"
                  name="height"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={form.height}
                  onChange={handleChange}
                  placeholder="e.g., 172"
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="notes">Notes (medical history / digestion / dosha)</label>
                <textarea
                  id="notes"
                  maxLength={1000}
                  name="notes"
                  rows="3"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Optional: e.g., weak digestion, Pitta dominant"
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="imageFile">Profile Photo</label>
                <input
                  type="file"
                  id="imageFile"
                  accept="image/png,image/jpeg"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={handleDeleteAccount}
              >
                Delete Account
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
