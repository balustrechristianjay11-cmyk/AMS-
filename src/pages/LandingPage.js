import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/landing.css';

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Header */}
      <header className="landing-header">
        <div className="landing-container">
          <div className="landing-logo">
            <span className="logo-icon">🎓</span>
            <span className="logo-text">AMS</span>
          </div>
          <nav className="landing-nav">
            <a href="#features">Features</a>
            <a href="#benefits">Benefits</a>
            <a href="#stats">Statistics</a>
            <a href="#cta">Get Started</a>
            <Link to="/login" className="btn btn-outline">Sign In</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container">
          <div className="hero-content">
            <div className="hero-badge">✨ CS + SHS Departments</div>
            <h1>Academic Management for CS and SHS</h1>
            <p className="hero-description">
              Streamline student enrollment, monitor academic progress, and generate comprehensive performance reports across both Computer Science and Senior High School departments.
            </p>
            <div className="hero-buttons">
              <Link to="/login" className="btn btn-primary btn-lg">
                <span>Get Started</span>
                <span className="arrow">→</span>
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg">Create Account</Link>
            </div>
            <div className="hero-trust">
              <span className="trust-icon">✓</span> Trusted by CS and SHS departments
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card-group">
              <div className="visual-card card-1">
                <div className="card-header">📊</div>
                <div className="card-text">Track Departmental Grades</div>
              </div>
              <div className="visual-card card-2">
                <div className="card-header">👩‍🏫</div>
                <div className="card-text">Manage Students Across Departments</div>
              </div>
              <div className="visual-card card-3">
                <div className="card-header">📄</div>
                <div className="card-text">Generate CS + SHS Reports</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="landing-features">
        <div className="landing-container">
          <div className="section-header">
            <h2>Powerful Features</h2>
            <p>Everything you need to manage academic operations efficiently</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">�</div>
              <h3>Student Management</h3>
              <p>Add, edit, manage student records with comprehensive profile information, enrollment tracking, and status monitoring.</p>
              <ul className="feature-list">
                <li>Individual & bulk enrollment</li>
                <li>Profile photo uploads</li>
                <li>Soft-delete with recycle bin</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Grade Management</h3>
              <p>Track grades for multiple semesters, auto-calculate GWA, and generate academic standing reports instantly.</p>
              <ul className="feature-list">
                <li>Multi-semester tracking</li>
                <li>Automatic calculations</li>
                <li>Flagging & alerts</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏢</div>
              <h3>Role-Based Access</h3>
              <p>Admin, Registrar, Instructor, and Student roles with tailored dashboards and granular permissions.</p>
              <ul className="feature-list">
                <li>Admin controls</li>
                <li>Registrar management</li>
                <li>Instructor grading</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">�</div>
              <h3>Section & Subject</h3>
              <p>Organize students by sections and manage courses across multiple semesters with flexible scheduling.</p>
              <ul className="feature-list">
                <li>Section creation</li>
                <li>Multi-semester support</li>
                <li>Adviser assignment</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <h3>Report Generation</h3>
              <p>Generate comprehensive reports including transcripts, performance summaries, and academic standings.</p>
              <ul className="feature-list">
                <li>Student transcripts</li>
                <li>Class summaries</li>
                <li>Dean's list reports</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Notifications & Alerts</h3>
              <p>Automatic alerts for flagged grades, important milestones, and academic updates.</p>
              <ul className="feature-list">
                <li>Grade alerts</li>
                <li>Milestone tracking</li>
                <li>Real-time notifications</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Academic Periods</h3>
              <p>Manage school years, semesters, and summer sessions with flexible date ranges and status control.</p>
              <ul className="feature-list">
                <li>Multi-semester setup</li>
                <li>Active period management</li>
                <li>Date tracking</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Audit & Compliance</h3>
              <p>Complete audit logging with before/after values, admin tracking, and full compliance trail.</p>
              <ul className="feature-list">
                <li>Action logging</li>
                <li>Change history</li>
                <li>Data compliance</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="landing-benefits">
        <div className="landing-container">
          <div className="section-header">
            <h2>Why Choose AMS for CS and SHS?</h2>
            <p>Benefits designed for Computer Science and Senior High School departments</p>
          </div>
          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-number">⚡</div>
              <h3>Lightning Fast</h3>
              <p>Optimized for speed with real-time data synchronization across all modules.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-number">🎯</div>
              <h3>User Friendly</h3>
              <p>Intuitive interface designed for administrators, instructors, and students.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-number">🔒</div>
              <h3>Secure</h3>
              <p>Enterprise-grade security with encrypted passwords and role-based access control.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-number">📱</div>
              <h3>Responsive</h3>
              <p>Works seamlessly on desktop, tablet, and mobile devices for on-the-go access.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-number">🌐</div>
              <h3>Always Available</h3>
              <p>Cloud-based infrastructure ensures 99.9% uptime and global accessibility.</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-number">🚀</div>
              <h3>Scalable</h3>
              <p>Grows with your institution from a few students to thousands of records.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section id="stats" className="landing-statistics">
        <div className="landing-container">
          <h2>Department-wide Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">500+</div>
              <div className="stat-label">Active Users</div>
              <div className="stat-desc">Across multiple institutions</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">50K+</div>
              <div className="stat-label">Students Managed</div>
              <div className="stat-desc">Enrolled in various programs</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">1M+</div>
              <div className="stat-label">Grades Processed</div>
              <div className="stat-desc">Across all semesters</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">99.9%</div>
              <div className="stat-label">System Uptime</div>
              <div className="stat-desc">Reliable & consistent</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-workflow">
        <div className="landing-container">
          <div className="section-header">
            <h2>How It Works for CS and SHS</h2>
            <p>Simple setup, powerful management for both departments</p>
          </div>
          <div className="workflow-steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Admin Account</h3>
                <p>Set up your administrator account with initial system configuration</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Enroll Students</h3>
                <p>Add students individually or import them in bulk using CSV files</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Manage Academics</h3>
                <p>Organize sections, create subjects, and assign instructors</p>
              </div>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Start Grading</h3>
                <p>Enter grades and let the system generate automatic reports</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="landing-cta">
        <div className="landing-container">
          <div className="cta-content">
            <h2>Ready to Streamline CS and SHS Department Management?</h2>
            <p>Manage students and courses efficiently across both Computer Science and Senior High School.</p>
            <div className="cta-buttons">
              <Link to="/login" className="btn btn-primary btn-lg">
                Sign In Now
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-section">
              <div className="footer-logo">
                <span className="logo-icon">🎓</span>
                <span>AMS</span>
              </div>
                <p>AMS - Academic Monitoring System<br />Computer Science + Senior High School Departments</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#benefits">Benefits</a></li>
                <li><a href="#stats">Statistics</a></li>
                <li><a href="#cta">Contact</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Account</h4>
              <ul>
                <li><Link to="/login">Sign In</Link></li>
                <li><Link to="/register">Register</Link></li>
                <li><Link to="/setup">Setup Admin</Link></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Support</h4>
              <ul>
                <li><a href="mailto:support@ams.edu">📧 support@ams.edu</a></li>
                <li><a href="tel:+1234567890">📞 +1 (234) 567-890</a></li>
                <li><a href="#">Documentation</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-divider"></div>
          <div className="footer-bottom">
            <p>&copy; 2026 Academic Monitoring System. All rights reserved.</p>
            <div className="footer-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
