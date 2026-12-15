import Sidebar from "./Sidebar";
import "./Layout.css";

function Layout({ children, title, subtitle }) {
  return (
    <div className="admin-layout">
      <Sidebar />

      <div className="admin-main">
        <header className="admin-header">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="admin-user">
            <span>👤</span>
            <span>Admin Panel</span>
          </div>
        </header>

        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;