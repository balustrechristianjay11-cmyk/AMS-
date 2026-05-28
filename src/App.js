import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

// Auth Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SetupAdmin from './pages/SetupAdmin';
import LandingPage from './pages/LandingPage';

// Layouts
import AdminLayout from './components/layout/AdminLayout';
import InstructorLayout from './components/layout/InstructorLayout';
import StudentLayout from './components/layout/StudentLayout';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import PendingAccounts from './pages/admin/PendingAccounts';
import AcademicYears from './pages/admin/AcademicYears';
import Semesters from './pages/admin/Semesters';
import Sections from './pages/admin/Sections';
import Students from './pages/admin/Students';
import Instructors from './pages/admin/Instructors';
import Subjects from './pages/admin/Subjects';
import Strands from './pages/admin/Strands';
import GradeManagement from './pages/admin/GradeManagement';
import Monitoring from './pages/admin/Monitoring';
import Reports from './pages/admin/Reports';
import Archive from './pages/admin/Archive';

// Instructor Pages
import InstructorDashboard from './pages/instructor/Dashboard';
import MySubjects from './pages/instructor/MySubjects';
import MySections from './pages/instructor/MySections';
import InstructorStudents from './pages/instructor/Students';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentSubjects from './pages/student/MySubjects';
import StudentGrades from './pages/student/MyGrades';
import StudentProfile from './pages/student/Profile';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const AdminOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><div className="spinner" /><p>Loading...</p></div>;
  if (!user) return <LandingPage />;
  if (user.role === 'admin' || user.role === 'registrar') return <Navigate to="/admin" replace />;
  if (user.role === 'instructor') return <Navigate to="/instructor" replace />;
  if (user.role === 'student') return <Navigate to="/student" replace />;
  return <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/setup" element={<SetupAdmin />} />

          {/* Admin Routes (admin and registrar) */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin', 'registrar']}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="pending" element={<AdminOnlyRoute><PendingAccounts /></AdminOnlyRoute>} />
            <Route path="academic-years" element={<AcademicYears />} />
            <Route path="semesters" element={<Semesters />} />
            <Route path="sections" element={<Sections department="cs" />} />
            <Route path="students" element={<Students department="cs" />} />
            <Route path="instructors" element={<Instructors department="cs" />} />
            <Route path="subjects" element={<Subjects department="cs" />} />
            <Route path="shs/sections" element={<Sections department="shs" />} />
            <Route path="shs/students" element={<Students department="shs" />} />
            <Route path="shs/instructors" element={<Instructors department="shs" />} />
            <Route path="shs/subjects" element={<Subjects department="shs" />} />
            <Route path="strands" element={<Strands />} />
            <Route path="grades" element={<GradeManagement />} />
            <Route path="monitoring" element={<AdminOnlyRoute><Monitoring /></AdminOnlyRoute>} />
            <Route path="reports" element={<Reports />} />
            <Route path="archive" element={<AdminOnlyRoute><Archive /></AdminOnlyRoute>} />
          </Route>

          {/* Instructor Routes */}
          <Route path="/instructor" element={<ProtectedRoute roles={['instructor']}><InstructorLayout /></ProtectedRoute>}>
            <Route index element={<InstructorDashboard />} />
            <Route path="subjects" element={<MySubjects />} />
            <Route path="sections" element={<MySections />} />
            <Route path="students" element={<InstructorStudents />} />
            <Route path="grades" element={<GradeManagement />} />
          </Route>

          {/* Student Routes */}
          <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>}>
            <Route index element={<StudentDashboard />} />
            <Route path="subjects" element={<StudentSubjects />} />
            <Route path="grades" element={<StudentGrades />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
