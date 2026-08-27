import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import LoadingScreen from './components/LoadingScreen.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PortalProtectedRoute from './components/PortalProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import PortalLayout from './components/PortalLayout.jsx';
import NotFound from './pages/NotFound.jsx';

// Admin auth
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const ForgotPassword = lazy(() => import('./pages/admin/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/admin/ResetPassword.jsx'));

// Public
const PublicRegister = lazy(() => import('./pages/public/Register.jsx'));

// Admin app
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const Volunteers = lazy(() => import('./pages/admin/Volunteers.jsx'));
const VolunteerNew = lazy(() => import('./pages/admin/VolunteerNew.jsx'));
const VolunteerDetail = lazy(() => import('./pages/admin/VolunteerDetail.jsx'));
const VolunteerEdit = lazy(() => import('./pages/admin/VolunteerEdit.jsx'));
const Events = lazy(() => import('./pages/admin/Events.jsx'));
const EventNew = lazy(() => import('./pages/admin/EventNew.jsx'));
const EventDetail = lazy(() => import('./pages/admin/EventDetail.jsx'));
const Attendance = lazy(() => import('./pages/admin/Attendance.jsx'));
const Reports = lazy(() => import('./pages/admin/Reports.jsx'));
const Documents = lazy(() => import('./pages/admin/Documents.jsx'));
const Issues = lazy(() => import('./pages/admin/Issues.jsx'));
const Approvals = lazy(() => import('./pages/admin/Approvals.jsx'));

// Portal
const PortalLogin = lazy(() => import('./pages/portal/PortalLogin.jsx'));
const PortalForgot = lazy(() => import('./pages/portal/PortalForgot.jsx'));
const PortalReset = lazy(() => import('./pages/portal/PortalReset.jsx'));
const PortalDashboard = lazy(() => import('./pages/portal/PortalDashboard.jsx'));
const PortalEvents = lazy(() => import('./pages/portal/PortalEvents.jsx'));
const PortalSchedule = lazy(() => import('./pages/portal/PortalSchedule.jsx'));
const PortalProfile = lazy(() => import('./pages/portal/PortalProfile.jsx'));
const PortalSupport = lazy(() => import('./pages/portal/PortalSupport.jsx'));
const PortalDocuments = lazy(() => import('./pages/portal/PortalDocuments.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Volunteer login (main) */}
        <Route path="/login" element={<PortalLogin />} />
        <Route path="/forgot-password" element={<PortalForgot />} />
        <Route path="/reset-password" element={<PortalReset />} />
        <Route path="/register" element={<PublicRegister />} />

        {/* Admin login */}
        <Route path="/login-admin" element={<Login />} />
        <Route path="/admin/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/reset-password" element={<ResetPassword />} />

        {/* Admin (protected) */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="volunteers" element={<Volunteers />} />
          <Route path="volunteers/new" element={<VolunteerNew />} />
          <Route path="volunteers/:id" element={<VolunteerDetail />} />
          <Route path="volunteers/:id/edit" element={<VolunteerEdit />} />
          <Route path="events" element={<Events />} />
          <Route path="events/new" element={<EventNew />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="reports" element={<Reports />} />
          <Route path="documents" element={<Documents />} />
          <Route path="admin/issues" element={<Issues />} />
          <Route path="approvals" element={<Approvals />} />
        </Route>

        {/* Volunteer portal (alias — redirect handled by Login page itself) */}
        <Route path="/portal/login" element={<PortalLogin />} />
        <Route path="/portal/forgot-password" element={<PortalForgot />} />
        <Route path="/portal/reset-password" element={<PortalReset />} />
        <Route
          path="/portal"
          element={
            <PortalProtectedRoute>
              <PortalLayout />
            </PortalProtectedRoute>
          }
        >
          <Route index element={<PortalDashboard />} />
          <Route path="events" element={<PortalEvents />} />
          <Route path="schedule" element={<PortalSchedule />} />
          <Route path="profile" element={<PortalProfile />} />
          <Route path="support" element={<PortalSupport />} />
          <Route path="documents" element={<PortalDocuments />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
    </ErrorBoundary>
  );
}
