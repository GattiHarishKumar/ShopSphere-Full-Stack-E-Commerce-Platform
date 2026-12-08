import { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import placeholderImage from "../assets/product-placeholder.svg";
import { DEFAULT_CATEGORIES } from "../constants/categories";
import { parseProductSpecifications } from "../utils/productSpecifications";

const toDraft = (current) => ({
  ...current,
  model: current.model ?? "",
  specifications: JSON.stringify(
    current.specifications ?? { size: "", color: "", features: [] },
    null,
    2
  ),
  releaseDate: current.releaseDate?.slice(0, 10) ?? "",
});

const UpdateProduct = () => {
  const { id } = useParams();
  const { data, refreshData } = useContext(AppContext);
  const [product, setProduct] = useState(null);
  const [draft, setDraft] = useState(null);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(placeholderImage);
  const [savedCategories, setSavedCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/product/${id}`);
        if (!active) {
          return;
        }
        const current = response.data;
        setProduct(current);
        setDraft(toDraft(current));
        setError("");
      } catch (requestError) {
        if (active) {
          console.error("Could not load product for editing:", requestError);
          setError("Product details could not be loaded.");
        }
      }
    };
    void fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (image) {
      const objectUrl = URL.createObjectURL(image);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(
      product?.imageName
        ? `${axios.defaults.baseURL}/product/${id}/image`
        : placeholderImage
    );
    return undefined;
  }, [id, image, product]);

  useEffect(() => {
    let active = true;
    axios.get("/categories")
      .then((response) => {
        if (active) {
          setSavedCategories(response.data.map((category) => category.name));
        }
      })
      .catch((requestError) => {
        console.error("Could not load product categories:", requestError);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = savedCategories.length
    ? [...new Set([...savedCategories, ...(product?.category ? [product.category] : [])])]
    : [...new Set([
        ...DEFAULT_CATEGORIES,
        ...data.map((item) => item.category).filter(Boolean),
        ...(product?.category ? [product.category] : []),
      ])];

  const handleSubmit = async (event) => {
    event.preventDefault();
    let specifications;
    try {
      specifications = parseProductSpecifications(draft.specifications);
    } catch (validationError) {
      setError(validationError.message);
      return;
    }

    setIsSubmitting(true);
    setError("");
    setMessage("");
    const formData = new FormData();
    formData.append(
      "product",
      new Blob([JSON.stringify({ ...draft, specifications })], { type: "application/json" })
    );
    if (image) {
      formData.append("imageFile", image);
    }
    try {
      await axios.put(`/product/${id}`, formData);
      setMessage("Product updated successfully.");
      await refreshData();
      const response = await axios.get(`/product/${id}`);
      setProduct(response.data);
      setDraft(toDraft(response.data));
      setImage(null);
    } catch (requestError) {
      console.error("Could not update product:", requestError);
      setError("Product could not be updated. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  };

  if (error && !draft) {
    return <main className="page-content status-panel" role="alert">{error}</main>;
  }
  if (!draft) {
    return <main className="page-content status-panel" role="status">Loading product…</main>;
  }

  return (
    <main className="page-content product-form-page">
      <section className="product-form-card">
        <h1>Update product</h1>
        {message && <p className="notice notice-success" role="status">{message}</p>}
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <form className="product-form" onSubmit={handleSubmit}>
          <label>
            Product name
            <input
              className="form-control"
              name="name"
              value={draft.name}
              onChange={updateField}
              required
              maxLength={120}
            />
          </label>
          <label>
            Model
            <input
              className="form-control"
              name="model"
              value={draft.model}
              onChange={updateField}
              required
              maxLength={100}
            />
          </label>
          <label>
            Brand
            <input
              className="form-control"
              name="brand"
              value={draft.brand}
              onChange={updateField}
              required
              maxLength={100}
            />
          </label>
          <label className="form-field-wide">
            Specifications (JSON)
            <textarea
              className="form-control"
              name="specifications"
              value={draft.specifications}
              onChange={updateField}
              required
              rows={5}
            />
          </label>
          <label className="form-field-wide">
            Description
            <textarea
              className="form-control"
              name="description"
              value={draft.description}
              onChange={updateField}
              required
              rows={4}
              maxLength={1000}
            />
          </label>
          <label>
            Price (INR)
            <input
              className="form-control"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={draft.price}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Category
            <select
              className="form-select"
              name="category"
              value={draft.category}
              onChange={updateField}
              required
            >
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            Stock quantity
            <input
              className="form-control"
              name="stockQuantity"
              type="number"
              min="0"
              step="1"
              value={draft.stockQuantity}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Release date
            <input
              className="form-control"
              name="releaseDate"
              type="date"
              value={draft.releaseDate}
              onChange={updateField}
              required
            />
          </label>
          <label className="form-field-wide">
            Product image (optional; existing image is kept if unchanged)
            <img className="product-image-preview" src={previewUrl} alt="Product preview" />
            <input
              className="form-control"
              type="file"
              accept="image/*"
              onChange={(event) => setImage(event.target.files?.[0] ?? null)}
            />
          </label>
          <label className="availability-field">
            <input
              type="checkbox"
              name="productAvailable"
              checked={draft.productAvailable}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  productAvailable: event.target.checked,
                }))
              }
            />
            Available for purchase
          </label>
          <button
            className="btn btn-primary form-field-wide"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default UpdateProduct;
