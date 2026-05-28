import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/instructor', label: 'Dashboard', icon: '⊞', end: true },
  { to: '/instructor/subjects', label: 'My Subjects', icon: '📚' },
  { to: '/instructor/sections', label: 'My Sections', icon: '🏫' },
  { to: '/instructor/grades', label: 'Grades', icon: '📊' },
  { to: '/instructor/students', label: 'Students', icon: '🎓' },
];

export default function InstructorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user ? `${user.firstName?.[0]}${user.lastName?.[0]}` : 'I';

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <h2>Academic Monitor</h2>
          <p>CS Department</p>
        </div>
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="name">{user?.firstName} {user?.lastName}</div>
            <div className="role">Instructor</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </nav>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
