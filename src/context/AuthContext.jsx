import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { setToken as setApiToken, setOnUnauthorized } from "../lib/api";
import { useLocation, useNavigate } from "react-router-dom";
import { useDisconnect } from "wagmi";

const AuthContext = createContext({
  isAuthed: false,
  isBootstrapping: true,
  token: null,
  isTokenExpired: true,
  loginWithToken: () => {},
  logout: () => {},
});

function parseJwt(token) {
  try {
    const base64 = token.split(".")[1];
    if (!base64) return null;
    const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const { disconnect } = useDisconnect();
  const logoutTimerRef = useRef(null);

  const payload = useMemo(() => (token ? parseJwt(token) : null), [token]);

  const isTokenExpired = useMemo(() => {
    if (!token) return true;

    const exp = payload?.exp; // seconds
    if (!exp) return true;

    const now = Math.floor(Date.now() / 1000);
    return exp <= now;
  }, [token, payload]);

  const clearLogoutTimer = useCallback(() => {
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  }, []);

  const hardLogoutAndRedirect = useCallback(
    (reason = "logout") => {
      clearLogoutTimer();

      setToken(null);
      setApiToken(null);

      try {
        disconnect?.();
      } catch (_) {}

      // always send to start page; keep context if you want
      navigate("/", { replace: true, state: { reason, from: location } });
    },
    [clearLogoutTimer, disconnect, navigate, location]
  );

  // bootstrap token from storage on first load
  useEffect(() => {
    const existing = localStorage.getItem("token");
    if (existing) {
      setToken(existing);
      setApiToken(existing);
    }
    setIsBootstrapping(false);
  }, []);

  // If token changes, schedule auto-logout at exp time (JWT expiry)
  useEffect(() => {
    clearLogoutTimer();

    if (!token) return;
    const exp = payload?.exp;
    if (!exp) {
      // no exp in token => treat as expired (or logout immediately)
      hardLogoutAndRedirect("invalid_token");
      return;
    }

    const msLeft = exp * 1000 - Date.now();
    if (msLeft <= 0) {
      hardLogoutAndRedirect("expired");
      return;
    }

    logoutTimerRef.current = setTimeout(() => {
      hardLogoutAndRedirect("expired");
    }, msLeft);

    return clearLogoutTimer;
  }, [token, payload?.exp, hardLogoutAndRedirect, clearLogoutTimer]);

  // Keep in sync across tabs (optional but good)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== "token") return;
      const next = e.newValue || null;
      setToken(next);
      setApiToken(next);
      if (!next) hardLogoutAndRedirect("logged_out_other_tab");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [hardLogoutAndRedirect]);

  // IMPORTANT: set interceptor unauthorized handler (FIXED)
  useEffect(() => {
    // your previous code did: setOnUnauthorized(() => hardLogoutAndRedirect)
    // which returns a function and never runs. We must pass the function itself.
    setOnUnauthorized(() => hardLogoutAndRedirect("unauthorized"));
  }, [hardLogoutAndRedirect]);

  const loginWithToken = useCallback(
    (t) => {
      setToken(t);
      setApiToken(t);

      // redirect back where user tried to go (if any), else go to /bribes
      const backTo = location?.state?.from?.pathname || "/bribes";
      navigate(backTo, { replace: true });
    },
    [navigate, location?.state?.from?.pathname]
  );

  const logout = useCallback(() => {
    hardLogoutAndRedirect("manual_logout");
  }, [hardLogoutAndRedirect]);

  const value = useMemo(
    () => ({
      isAuthed: Boolean(token) && !isTokenExpired,
      isBootstrapping,
      token,
      isTokenExpired,
      loginWithToken,
      logout,
    }),
    [token, isTokenExpired, isBootstrapping, loginWithToken, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
