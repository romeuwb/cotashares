import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfileComplete } from "@/hooks/useProfileComplete";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  skipProfileCheck?: boolean;
}

const ProtectedRoute = ({ children, requiredRole, skipProfileCheck }: ProtectedRouteProps) => {
  const { user, loading, hasRole } = useAuth();
  const { isComplete, loading: profileLoading } = useProfileComplete();

  const isLoading = skipProfileCheck ? loading : (loading || profileLoading);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;
  
  if (!skipProfileCheck && isComplete === false) {
    return <Navigate to="/completar-perfil" replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
