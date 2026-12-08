import { useCallback, useEffect, useState } from "react";
import API from "../axios";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const response = await API.get("/admin/categories");
      setCategories(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Categories could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const saveCategory = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await API.put(`/admin/categories/${editingId}`, { name });
        setMessage("Category updated.");
      } else {
        await API.post("/admin/categories", { name });
        setMessage("Category created.");
      }
      setName("");
      setEditingId(null);
      await loadCategories();
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Category could not be saved.");
    }
  };

  const removeCategory = async (category) => {
    setError("");
    try {
      await API.delete(`/admin/categories/${category.id}`);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setMessage("Category removed.");
    } catch (requestError) {
      setError(requestError.response?.data?.detail || "Category could not be removed.");
    }
  };

  return (
    <section>
      <header className="admin-section-heading">
        <div>
          <p className="form-eyebrow">Catalog</p>
          <h2>Categories</h2>
          <p>Changes to category names are reflected on associated products.</p>
        </div>
      </header>
      {message && <p className="notice notice-success" role="status">{message}</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="admin-two-column">
        <section className="admin-panel">
          <h3>{editingId ? "Rename category" : "Create category"}</h3>
          <form className="admin-inline-form" onSubmit={(event) => void saveCategory(event)}>
            <label>
              Category name
              <input
                className="form-control"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={80}
              />
            </label>
            <div className="admin-row-actions">
              <button className="btn btn-primary" type="submit">{editingId ? "Save name" : "Add category"}</button>
              {editingId && (
                <button
                  className="btn btn-link"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
        <section className="admin-panel">
          <h3>Store categories <span className="admin-count">{categories.length}</span></h3>
          <ul className="admin-category-list">
            {categories.map((category) => (
              <li key={category.id}>
                <span><i className="bi bi-tag" aria-hidden="true" /> {category.name}</span>
                <div className="admin-row-actions">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    type="button"
                    onClick={() => {
                      setEditingId(category.id);
                      setName(category.name);
                    }}
                  >
                    Rename
                  </button>
                  <button className="btn btn-sm btn-outline-danger" type="button" onClick={() => void removeCategory(category)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="field-hint">Categories assigned to products cannot be deleted until those products are moved or removed.</p>
        </section>
      </div>
    </section>
  );
};

export default AdminCategories;
