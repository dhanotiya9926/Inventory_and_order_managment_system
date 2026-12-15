import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");

    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">📦</div>
        <h2>StockMaster</h2>
      </div>

      {/* Logged-in User */}
      <div className="sidebar-user">
        <p>{username || "User"}</p>
        <span>{role === "admin" ? "Administrator" : "Staff"}</span>
      </div>

      <p className="sidebar-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard">
          <span>🏠</span> Dashboard
        </NavLink>

        <NavLink to="/products">
          <span>📦</span> Products
        </NavLink>

        <NavLink to="/inventory">
          <span>📊</span> Inventory
        </NavLink>

        <NavLink to="/customers">
          <span>👥</span> Customers
        </NavLink>

        <NavLink to="/orders">
          <span>🛒</span> Orders
        </NavLink>

        {/* Admin Only */}
        {role === "admin" && (
          <NavLink to="/manage-users">
            <span>🔐</span> Manage Users
          </NavLink>
        )}
      </nav>

      <div className="sidebar-bottom">
        <button onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;