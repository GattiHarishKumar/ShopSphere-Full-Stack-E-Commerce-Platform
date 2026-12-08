import { useCallback, useEffect, useState } from "react";
import API from "../axios";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [error, setError] = useState("");

  const loadCustomers = useCallback(async () => {
    setError("");
    try {
      const response = await API.get("/admin/customers");
      setCustomers(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Customers could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const viewCustomer = async (customer) => {
    setError("");
    try {
      const response = await API.get(`/admin/customers/${customer.id}`);
      setSelectedCustomer(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Customer details could not be loaded.");
    }
  };

  const toggleEnabled = async (customer) => {
    setError("");
    try {
      const response = await API.put(`/admin/customers/${customer.id}/enabled`, {
        enabled: !customer.enabled,
      });
      setCustomers((current) => current.map((item) => item.id === customer.id ? response.data : item));
      if (selectedCustomer?.customer.id === customer.id) {
        setSelectedCustomer((current) => ({
          ...current,
          customer: { ...current.customer, enabled: response.data.enabled },
        }));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Customer access could not be updated.");
    }
  };

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Accounts</p>
          <h2>Customers</h2>
          <p>Review account activity and manage customer access.</p>
        </div>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Joined</th><th>Access</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td><span className="admin-cell-stack"><strong>{customer.fullName}</strong><small>{customer.email}</small></span></td>
                  <td>{customer.phone || "—"}</td>
                  <td>{customer.orderCount}</td>
                  <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                  <td>{customer.enabled ? "Enabled" : "Disabled"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => void viewCustomer(customer)}>Details</button>
                      <button
                        className={`btn btn-sm ${customer.enabled ? "btn-outline-danger" : "btn-outline-success"}`}
                        type="button"
                        onClick={() => void toggleEnabled(customer)}
                      >
                        {customer.enabled ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && <p className="admin-empty">No customer accounts have registered yet.</p>}
        </div>
      </section>
      {selectedCustomer && (
        <section className="admin-panel customer-detail-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>{selectedCustomer.customer.fullName}</h3>
              <p>{selectedCustomer.customer.email} · {selectedCustomer.customer.enabled ? "Enabled" : "Disabled"}</p>
            </div>
            <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => setSelectedCustomer(null)}>Close</button>
          </div>
          <h4>Delivery addresses</h4>
          {selectedCustomer.addresses.map((address) => (
            <p key={address.id}>{address.recipientName} · {address.line1}, {address.city}, {address.region} {address.postalCode}</p>
          ))}
          {selectedCustomer.addresses.length === 0 && <p className="field-hint">No saved addresses.</p>}
          <h4>Order history</h4>
          {selectedCustomer.orders.map((order) => (
            <p key={order.id}>#{order.id} · {order.status} · {new Date(order.createdAt).toLocaleDateString()}</p>
          ))}
          {selectedCustomer.orders.length === 0 && <p className="field-hint">No orders yet.</p>}
        </section>
      )}
    </section>
  );
};

export default AdminCustomers;
