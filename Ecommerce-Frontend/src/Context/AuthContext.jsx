import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../axios";
import AuthContext from "./authContextValue";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await API.get("/auth/me");
      setUser(response.data);
      return response.data;
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Could not verify the current account:", error);
      }
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const prepareCsrf = useCallback(async () => {
    await API.get("/auth/csrf");
  }, []);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        await prepareCsrf();
        if (active) {
          await refreshUser();
        }
      } catch (error) {
        if (active) {
          console.error("Could not initialize secure sign-in:", error);
          setIsLoading(false);
        }
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, [prepareCsrf, refreshUser]);

  useEffect(() => {
    const refreshOnFocus = () => {
      if (document.visibilityState === "visible") {
        void refreshUser();
      }
    };
    const intervalId = window.setInterval(refreshUser, 60_000);
    window.addEventListener("focus", refreshOnFocus);
    document.addEventListener("visibilitychange", refreshOnFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshOnFocus);
      document.removeEventListener("visibilitychange", refreshOnFocus);
    };
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
    await prepareCsrf();
    const response = await API.post("/auth/login", { email, password });
    setUser(response.data);
    return response.data;
  }, [prepareCsrf]);

  const register = useCallback(async (account) => {
    await prepareCsrf();
    const response = await API.post("/auth/register", account);
    return response.data;
  }, [prepareCsrf]);

  const logout = useCallback(async () => {
    await prepareCsrf();
    await API.post("/auth/logout");
    setUser(null);
  }, [prepareCsrf]);

  const value = useMemo(
    () => ({ user, isLoading, login, register, logout, refreshUser }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
