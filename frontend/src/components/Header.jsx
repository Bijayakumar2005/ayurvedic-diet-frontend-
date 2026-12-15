import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../api/client';

export default function Header({ onToggleChatbot }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(q ? `/food/search?query=${encodeURIComponent(q)}` : '/food/search');
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="app-header">
      <div className="logo">
        <Link to="/">
          <img src="/images/logo.png" alt="App Logo" />
        </Link>
      </div>

      <form className="search-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search foods, categories or doshas..."
        />
      </form>

      <div className="header-buttons">
        {!user ? (
          <>
            <Link to="/login" className="header-btn">
              Login
            </Link>
            <Link to="/signup" className="header-btn">
              Sign Up
            </Link>
          </>
        ) : (
          <>
            <Link to="/food/search" className="header-btn">
              Food Database
            </Link>
            <Link to="/dashboard" className="header-btn">
              Dashboard
            </Link>
            <button
              id="chatbot-nav-btn"
              type="button"
              onClick={onToggleChatbot}
            >
              💬 Chatbot
            </button>

            <div
              ref={dropdownRef}
              className={`profile-dropdown ${dropdownOpen ? 'open' : ''}`}
              onClick={(event) => {
                if (!event.target.closest('.dropdown-content')) setDropdownOpen((prev) => !prev);
              }}
            >
              <span className="user-name">{user.name}</span>
              <img
                src={getImageUrl(user.photoUrl)}
                alt="Profile"
                className="profile-icon"
              />
              <div className="dropdown-content">
                <Link to="/user/profile" onClick={() => setDropdownOpen(false)}>
                  My Profile
                </Link>
                <button type="button" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          </>
        )}

        <button
          className="header-btn"
          id="theme-toggle"
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
        >
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </header>
  );
}
