import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../axios";

const formatCurrency = (amount) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(amount);

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setError("");
    try {
      const response = await API.get("/products");
      setProducts(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Products could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    setError("");
    try {
      await API.delete(`/product/${product.id}`);
      setProducts((current) => current.filter((item) => item.id !== product.id));
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Product could not be deleted.");
    }
  };

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Catalog</p>
          <h2>Products</h2>
          <p>Maintain the items shown in the ShopSphere storefront.</p>
        </div>
        <Link className="btn btn-primary" to="/admin/products/new">
          <i className="bi bi-plus-lg" aria-hidden="true" /> Add product
        </Link>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <section className="admin-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Availability</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <img src={product.imageName ? `${API.defaults.baseURL}/product/${product.id}/image` : "/shopsphere.svg"} alt="" />
                      <span><strong>{product.name}</strong><small>{product.brand} · {product.model}</small></span>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.stockQuantity}</td>
                  <td>{product.productAvailable ? "Active" : "Unavailable"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <Link className="btn btn-sm btn-outline-primary" to={`/admin/products/${product.id}/edit`}>Edit</Link>
                      <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => void deleteProduct(product)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="admin-empty">No products found.</p>}
        </div>
      </section>
    </section>
  );
};

export default AdminProducts;
