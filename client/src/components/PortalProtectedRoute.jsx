import { Navigate } from 'react-router-dom';
import { usePortalAuth } from '../context/PortalAuthContext.jsx';
import LoadingScreen from './LoadingScreen.jsx';

export default function PortalProtectedRoute({ children }) {
  const { volunteer, loading } = usePortalAuth();
  if (loading) return <LoadingScreen />;
  if (!volunteer) return <Navigate to="/login" replace />;
  return children;
}
