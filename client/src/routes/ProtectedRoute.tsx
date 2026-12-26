import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  allowedRoles: string[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem("civoraToken");
  const storedUser = localStorage.getItem("civoraUser");

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(storedUser);

    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/" replace />;
    }

    return <Outlet />;
  } catch {
    localStorage.removeItem("civoraToken");
    localStorage.removeItem("civoraUser");

    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;