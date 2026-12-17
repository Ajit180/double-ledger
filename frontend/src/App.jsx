import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { clearRefreshToken, getRefreshToken, saveRefreshToken } from "./features/auth/api/authStorage";
import { refreshSession } from "./features/auth/api/authApi";
import { useAuthStore } from "./features/auth/store/authStore";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WalletPage from "./pages/WalletPage";

function GuestRoute() {
  const session = useAuthStore((state) => state.session);
  return session ? <Navigate to="/wallet" replace /> : <Outlet />;
}

function ProtectedRoute() {
  const session = useAuthStore((state) => state.session);
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}

function SessionLoading() {
  return (
    <main className="boot-screen" aria-live="polite">
      <span className="loader" />
      <p>Checking your secure session…</p>
    </main>
  );
}

function App() {
  const session = useAuthStore((state) => state.session);
  const setSession = useAuthStore((state) => state.setSession);
  const shouldRestoreSession = Boolean(getRefreshToken() && !session);
  const restoreQuery = useQuery({
    queryKey: ["auth", "restore"],
    queryFn: () => refreshSession(getRefreshToken()),
    enabled: shouldRestoreSession,
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (restoreQuery.data) {
      saveRefreshToken(restoreQuery.data.refreshToken);
      setSession({
        accessToken: restoreQuery.data.accessToken,
        user: restoreQuery.data.user,
      });
    } else if (restoreQuery.isError) {
      clearRefreshToken();
    }
  }, [restoreQuery.data, restoreQuery.isError, setSession]);

  if (shouldRestoreSession && restoreQuery.isPending) {
    return <SessionLoading />;
  }

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/wallet" element={<WalletPage />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={session ? "/wallet" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;
