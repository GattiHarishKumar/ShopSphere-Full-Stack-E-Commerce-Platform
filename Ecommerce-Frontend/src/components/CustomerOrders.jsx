import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../axios";

const formatCurrency = (amount) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(amount);

const formatDate = (date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await API.get("/orders");
      setOrders(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Your orders could not be loaded.");
    } finally {
      setIsLoading(false);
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

  return (
    <main className="page-content customer-page">
      <header className="customer-page-heading">
        <div>
          <p className="form-eyebrow">Your account</p>
          <h1>My orders</h1>
          <p>Track the latest status of your ShopSphere purchases.</p>
        </div>
        <button className="btn btn-outline-primary" type="button" onClick={() => void loadOrders()}>
          Refresh orders
        </button>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {isLoading ? (
        <p className="status-panel" role="status">Loading your orders…</p>
      ) : orders.length === 0 ? (
        <section className="customer-empty-state">
          <i className="bi bi-bag" aria-hidden="true" />
          <h2>No orders yet</h2>
          <p>Your orders and delivery updates will appear here after checkout.</p>
          <Link className="btn btn-primary" to="/">Explore products</Link>
        </section>
      ) : (
        <div className="customer-order-list">
          {orders.map((order) => (
            <article className="customer-order-card" key={order.id}>
              <header className="customer-order-header">
                <div>
                  <p className="form-eyebrow">Order #{order.id}</p>
                  <p>{formatDate(order.createdAt)}</p>
                </div>
                <span className={`order-status order-status--${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </header>
              <ul className="customer-order-items">
                {order.items.map((item) => (
                  <li key={`${order.id}-${item.productId}`}>
                    <span>{item.productName} <span>× {item.quantity}</span></span>
                    <strong>{formatCurrency(item.unitPrice * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <div className="customer-order-footer">
                <span>Delivering to {order.recipientName}, {order.deliveryCity}</span>
                <strong>Total {formatCurrency(order.total)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default CustomerOrders;
