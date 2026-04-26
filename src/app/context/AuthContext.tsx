import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { useNavigate } from "react-router";
import {
  setUnauthorizedHandler,
  useLoginMutation,
  useLogout,
  useMeQuery,
  type LoginResponse,
  type Role,
  type UserDetailsDTO,
} from "../../api";

interface AuthContextValue {
  user: UserDetailsDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrPhone: string, otp: string) => Promise<LoginResponse>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const meQuery = useMeQuery();
  const loginMutation = useLoginMutation();
  const performLogout = useLogout();

  // Wire the api layer's 401 handler to React Router so we get a soft
  // navigation rather than a full page reload.
  useEffect(() => {
    setUnauthorizedHandler(() => navigate("/login", { replace: true }));
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  const login = useCallback(
    (emailOrPhone: string, otp: string) =>
      loginMutation.mutateAsync({ emailOrPhone, otp }),
    [loginMutation],
  );

  const logout = useCallback(() => {
    performLogout();
    navigate("/login", { replace: true });
  }, [performLogout, navigate]);

  const user = meQuery.data ?? null;

  const hasRole = useCallback(
    (...roles: Role[]) => (user?.role ? roles.includes(user.role) : false),
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading: meQuery.isLoading,
      login,
      logout,
      hasRole,
    }),
    [user, meQuery.isLoading, login, logout, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
