import { useCallback, useEffect, useState } from "react";
import API from "../axios";

const AdminInventory = () => {
  const [products, setProducts] = useState([]);
  const [threshold, setThreshold] = useState(5);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadInventory = useCallback(async () => {
    setError("");
    try {
      const response = await API.get("/admin/inventory", {
        params: { lowStockThreshold: threshold },
      });
      setProducts(response.data);
      setDrafts(Object.fromEntries(response.data.map((product) => [
        product.id,
        { stockQuantity: product.stockQuantity, productAvailable: product.productAvailable },
      ])));
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Inventory could not be loaded.");
    }
  }, [threshold]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const updateStock = async (productId) => {
    setError("");
    setMessage("");
    try {
      await API.put(`/admin/inventory/${productId}`, {
        stockQuantity: Number(drafts[productId].stockQuantity),
        productAvailable: drafts[productId].productAvailable,
      });
      setMessage("Inventory updated.");
      await loadInventory();
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Inventory could not be updated.");
    }
  };

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Operations</p>
          <h2>Inventory</h2>
          <p>Identify low-stock products and synchronize available quantities.</p>
        </div>
        <label className="threshold-control">
          Low-stock threshold
          <input
            className="form-control"
            type="number"
            min="0"
            max="1000"
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </label>
      </header>
      {message && <p className="notice notice-success" role="status">{message}</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Product</th><th>Current stock</th><th>New quantity</th><th>Store availability</th><th /></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td><span className="admin-cell-stack"><strong>{product.name}</strong><small>{product.category} · {product.model}</small></span></td>
                  <td><span className={product.stockQuantity <= 2 ? "inventory-critical" : ""}>{product.stockQuantity}</span></td>
                  <td>
                    <label className="visually-hidden" htmlFor={`stock-${product.id}`}>New stock for {product.name}</label>
                    <input
                      id={`stock-${product.id}`}
                      className="form-control inventory-quantity-input"
                      type="number"
                      min="0"
                      value={drafts[product.id]?.stockQuantity ?? ""}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [product.id]: { ...current[product.id], stockQuantity: event.target.value },
                        }))
                      }
                    />
                  </td>
                  <td>
                    <label className="inventory-availability">
                      <input
                        type="checkbox"
                        checked={drafts[product.id]?.productAvailable ?? false}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [product.id]: { ...current[product.id], productAvailable: event.target.checked },
                          }))
                        }
                      />
                      Available
                    </label>
                  </td>
                  <td><button className="btn btn-sm btn-primary" type="button" onClick={() => void updateStock(product.id)}>Save</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="admin-empty">No products are below this stock threshold.</p>}
        </div>
      </section>
    </section>
  );
};

export default AdminInventory;
