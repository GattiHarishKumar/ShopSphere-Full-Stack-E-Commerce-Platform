import { useCallback, useEffect, useState } from "react";
import API from "../axios";

const currency = (amount) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const NEXT_STATUSES = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setError("");
    try {
      const response = await API.get("/admin/orders");
      setOrders(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Orders could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void loadOrders();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadOrders();
      }
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [loadOrders]);

  const updateStatus = async (orderId, status) => {
    setError("");
    try {
      const response = await API.put(`/admin/orders/${orderId}/status`, { status });
      setOrders((current) => current.map((order) => order.id === orderId ? response.data : order));
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Order status could not be updated.");
    }
  };

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Fulfillment</p>
          <h2>Orders</h2>
          <p>Review customer purchases and keep delivery status current.</p>
        </div>
        <button className="btn btn-outline-primary" type="button" onClick={() => void loadOrders()}>Refresh</button>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Customer &amp; delivery</th><th>Items</th><th>Total</th><th>Placed</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>
                    <span className="admin-cell-stack">
                      <strong>{order.customerName}</strong>
                      <small>{order.customerEmail}</small>
                      <small>{order.recipientName}, {order.deliveryCity}</small>
                    </span>
                  </td>
                  <td>{order.items.reduce((count, item) => count + item.quantity, 0)}</td>
                  <td>{currency(order.total)}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <label className="visually-hidden" htmlFor={`order-status-${order.id}`}>Update status for order {order.id}</label>
                    <select
                      id={`order-status-${order.id}`}
                      className="form-select admin-status-select"
                      value={order.status}
                      disabled={NEXT_STATUSES[order.status].length === 0}
                      onChange={(event) => void updateStatus(order.id, event.target.value)}
                    >
                      <option value={order.status}>{order.status}</option>
                      {NEXT_STATUSES[order.status].map((status) => <option value={status} key={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="admin-empty">No customer orders have been placed yet.</p>}
        </div>
      </section>
    </section>
  );
};

export default AdminOrders;
