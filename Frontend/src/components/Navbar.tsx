import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { downloadLikesCsv } from "../services/downloadCsv";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCsv = () => {
    downloadLikesCsv().catch(() => {
      window.alert("Could not download the CSV");
    });
  };

  return (
    <nav className="navbar">
      {user ? (
        <>
          <NavLink to="/vacations" end>
            Vacations
          </NavLink>
          <NavLink to="/recommendation">AI Recommendation</NavLink>
          <NavLink to="/mcp">Ask the database</NavLink>
          {user.role === "admin" && (
            <>
              <NavLink to="/vacations/new">Add vacation</NavLink>
              <NavLink to="/report">Report</NavLink>
              <button className="btn-ghost" onClick={handleCsv}>
                Download CSV
              </button>
            </>
          )}
          <NavLink to="/about">About</NavLink>
          <span className="nav-user">
            Hello, {user.firstName} {user.lastName}
          </span>
          <button className="btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <NavLink to="/register">Register</NavLink>
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/about">About</NavLink>
        </>
      )}
    </nav>
  );
}

export default Navbar;
