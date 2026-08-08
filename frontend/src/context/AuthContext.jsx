// AuthContext keeps track of whether the user is logged in.
// We store the token in localStorage so the user stays logged in
// even after refreshing the page.

import { createContext, useState } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Try to load existing login info from localStorage when app starts
  const storedToken = localStorage.getItem("token");
  const storedEmail = localStorage.getItem("email");

  const [token, setToken] = useState(storedToken || null);
  const [email, setEmail] = useState(storedEmail || null);

  // Called after a successful login API call
  const login = (userEmail, userToken) => {
    localStorage.setItem("token", userToken);
    localStorage.setItem("email", userEmail);
    setToken(userToken);
    setEmail(userEmail);
  };

  // Called when user logs out
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    setToken(null);
    setEmail(null);
  };

  const value = {
    token,
    email,
    isLoggedIn: !!token,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
