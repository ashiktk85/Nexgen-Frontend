import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const isEmptyObject = (obj) => !obj || Object.keys(obj).length === 0;

// One sign-in for the whole platform: without a hiring session, go through "Switch to Hiring".
// Logged-in users get their hiring session restored automatically and land back on this page;
// logged-out visitors are sent to the shared login first.
export const EmployerProtectedRoute = ({ children }) => {
  const { employer } = useSelector((state) => state.employer);
  const location = useLocation();

  if (isEmptyObject(employer)) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/switch-to-hiring?next=${next}`} replace />;
  }

  return children;
};
