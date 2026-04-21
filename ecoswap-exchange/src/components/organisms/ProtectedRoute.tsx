import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { verifySession } from "@/lib/api";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem("supabase_token");
      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      const valid = await verifySession();
      if (!valid) {
        localStorage.removeItem("user_session");
        localStorage.removeItem("supabase_token");
        localStorage.removeItem("user_id");
      }
      setIsAuthenticated(valid);
    };

    checkSession();
  }, []);

  if (isAuthenticated === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
