import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../Context/useAuth";

const navigation = [
  { to: "/admin", label: "Dashboard", icon: "bi-grid-1x2", end: true },
  { to: "/admin/products", label: "Products", icon: "bi-box-seam" },
  { to: "/admin/categories", label: "Categories", icon: "bi-tags" },
  { to: "/admin/orders", label: "Orders", icon: "bi-receipt" },
  { to: "/admin/customers", label: "Customers", icon: "bi-people" },
  { to: "/admin/inventory", label: "Inventory", icon: "bi-clipboard-data" },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Could not sign out:", error);
      setLogoutError("Sign out could not be completed. Please try again.");
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <NavLink className="admin-brand" to="/admin">
          <span className="admin-brand-mark"><i className="bi bi-bag-check-fill" aria-hidden="true" /></span>
          <span>ShopSphere<small>ADMIN CONSOLE</small></span>
        </NavLink>
        <p className="admin-nav-label">WORKSPACE</p>
        <nav className="admin-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-avatar" aria-hidden="true">
            {(user?.fullName || "A").slice(0, 1).toUpperCase()}
          </span>
          <span className="admin-user-copy">
            <strong>{user?.fullName || "Administrator"}</strong>
            <small>{user?.email}</small>
          </span>
          <button type="button" className="admin-signout" onClick={() => void handleLogout()} aria-label="Sign out">
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">Store management</span>
            <h1>ShopSphere Admin</h1>
          </div>
          <NavLink className="btn btn-outline-primary" to="/">View storefront</NavLink>
        </header>
        {logoutError && <p className="notice notice-error" role="alert">{logoutError}</p>}
        <div className="admin-page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
