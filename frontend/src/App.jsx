import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Components from "./pages/Components";
import ConfigurationBuilder from "./pages/ConfigurationBuilder";
import ConfigurationList from "./pages/ConfigurationList";
import ConfigurationDetails from "./pages/ConfigurationDetails";

function App() {
  return (
    <AuthProvider>
      <Navbar />

      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/components"
          element={
            <ProtectedRoute>
              <Components />
            </ProtectedRoute>
          }
        />

        <Route
          path="/configurations"
          element={
            <ProtectedRoute>
              <ConfigurationList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/configurations/new"
          element={
            <ProtectedRoute>
              <ConfigurationBuilder />
            </ProtectedRoute>
          }
        />

        <Route
          path="/configurations/:id"
          element={
            <ProtectedRoute>
              <ConfigurationDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/configurations/:id/edit"
          element={
            <ProtectedRoute>
              <ConfigurationBuilder />
            </ProtectedRoute>
          }
        />

        {/* Default route sends user to login page */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
