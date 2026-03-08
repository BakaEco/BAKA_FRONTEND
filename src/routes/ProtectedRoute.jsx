import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthed, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) return null;

  if (!isAuthed) {
    // remember where user wanted to go
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return children;
}
