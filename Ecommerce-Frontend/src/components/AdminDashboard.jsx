import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../axios";

const currency = (amount) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount || 0);

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  const loadSummary = useCallback(async () => {
    setError("");
    try {
      const response = await API.get("/admin/dashboard");
      setSummary(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Dashboard data could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void loadSummary();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadSummary();
      }
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [loadSummary]);

  const metrics = summary && [
    { label: "Customers", value: summary.totalCustomers, icon: "bi-people", tone: "blue" },
    { label: "Products", value: summary.totalProducts, icon: "bi-box-seam", tone: "violet" },
    { label: "Orders", value: summary.totalOrders, icon: "bi-receipt", tone: "green" },
    { label: "Revenue", value: currency(summary.revenue), icon: "bi-currency-rupee", tone: "amber" },
    { label: "Pending", value: summary.pendingOrders, icon: "bi-hourglass-split", tone: "amber" },
    { label: "Delivered", value: summary.deliveredOrders, icon: "bi-check2-circle", tone: "green" },
    { label: "Low stock", value: summary.lowStockProducts, icon: "bi-exclamation-triangle", tone: "red" },
  ];

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Overview</p>
          <h2>Store performance</h2>
          <p>Your current ShopSphere activity and fulfillment health.</p>
        </div>
        <button className="btn btn-outline-primary" type="button" onClick={() => void loadSummary()}>
          Refresh
        </button>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {!summary ? (
        <p className="status-panel" role="status">Loading dashboard…</p>
      ) : (
        <>
          <div className="admin-metric-grid">
            {metrics.map((metric) => (
              <article className="admin-metric-card" key={metric.label}>
                <span className={`admin-metric-icon ${metric.tone}`}>
                  <i className={`bi ${metric.icon}`} aria-hidden="true" />
                </span>
                <span className="admin-metric-label">{metric.label}</span>
                <strong>{metric.value}</strong>
              </article>
            ))}
          </div>
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Recent orders</h3>
                <p>Latest customer purchases</p>
              </div>
              <Link to="/admin/orders">View all orders <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </div>
            {summary.recentOrders.length === 0 ? (
              <p className="admin-empty">Orders will appear here after customers check out.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {summary.recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{order.customerName}</td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td><span className={`order-status order-status--${order.status.toLowerCase()}`}>{order.status}</span></td>
                        <td>{currency(order.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
};

export default AdminDashboard;
