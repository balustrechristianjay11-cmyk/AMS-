import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: '⊞', end: true },
  { to: '/admin/pending', label: 'Pending Accounts', icon: '⏳', badge: true, adminOnly: true },
  { label: 'ACADEMICS', section: true },
  { to: '/admin/academic-years', label: 'Academic Years', icon: '📅' },
  { to: '/admin/semesters', label: 'Semesters', icon: '🗓' },
  { label: 'CS DEPARTMENT', section: true },
  { to: '/admin/sections', label: 'CS Sections', icon: '🏫' },
  { to: '/admin/subjects', label: 'CS Subjects', icon: '📚' },
  { to: '/admin/students', label: 'CS Students', icon: '🎓' },
  { to: '/admin/instructors', label: 'CS Instructors', icon: '👨‍🏫' },
  { label: 'SHS DEPARTMENT', section: true },
  { to: '/admin/shs/sections', label: 'SHS Sections', icon: '🏫' },
  { to: '/admin/shs/subjects', label: 'SHS Subjects', icon: '📚' },
  { to: '/admin/shs/students', label: 'SHS Students', icon: '🎓' },
  { to: '/admin/shs/instructors', label: 'SHS Instructors', icon: '👨‍🏫' },
  { to: '/admin/strands', label: 'Strands', icon: '🔖' },
  { label: 'CURRICULUM', section: true },
  { to: '/admin/grades', label: 'Grade Management', icon: '📝' },
  { label: 'INSIGHTS', section: true },
  { to: '/admin/monitoring', label: 'Monitoring', icon: '📊', adminOnly: true },
  { to: '/admin/reports', label: 'Reports', icon: '📋' },
  { to: '/admin/archive', label: 'Archive', icon: '🗃', adminOnly: true },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    // Only fetch pending accounts if user is admin
    if (user?.role === 'admin') {
      api.get('/users/pending')
        .then(r => setPendingCount(r.data.length))
        .catch(err => console.error('Error fetching pending accounts:', err));
    }
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user ? `${user.firstName?.[0]}${user.lastName?.[0]}` : 'A';

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <h2>Academic Monitor</h2>
          <p>Department Management</p>
        </div>
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="name">{user?.firstName} {user?.lastName}</div>
            <div className="role">{user?.role === 'admin' ? 'Administrator' : 'Registrar'}</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map((item, i) =>
            item.section ? (
              <div key={i} className="nav-section-label">{item.label}</div>
            ) : (item.adminOnly && user?.role !== 'admin') ? null : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
                {item.badge && pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
              </NavLink>
            )
          )}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
