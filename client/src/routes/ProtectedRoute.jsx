import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import Loader from "../components/shared/Loader";

const ProtectedRoute = () => {
  const { user, hydrated } = useAuthStore();
  if (!hydrated) return <Loader label="Opening Pulse Chat" />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
