// Simple top navigation bar shown on every page after login.

import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { isLoggedIn, email, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-blue-700 text-white px-4 py-3 flex flex-wrap items-center justify-between">
      <span className="font-semibold text-lg">Laptop Config System</span>

      {isLoggedIn && (
        <div className="flex flex-wrap items-center gap-4 mt-2 sm:mt-0">
          <Link to="/components" className="hover:underline">
            Components
          </Link>
          <Link to="/configurations/new" className="hover:underline">
            New Configuration
          </Link>
          <Link to="/configurations" className="hover:underline">
            All Configurations
          </Link>
          <span className="text-sm text-blue-100">{email}</span>
          <button
            onClick={handleLogout}
            className="bg-blue-900 px-3 py-1 rounded hover:bg-blue-950"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
