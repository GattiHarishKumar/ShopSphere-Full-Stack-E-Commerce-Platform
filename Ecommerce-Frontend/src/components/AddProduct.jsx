import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import { DEFAULT_CATEGORIES } from "../constants/categories";
import { buildProductSpecifications } from "../utils/productSpecifications";

const initialProduct = {
  name: "",
  model: "",
  brand: "",
  description: "",
  size: "",
  color: "",
  features: "",
  price: "",
  category: "",
  stockQuantity: "",
  releaseDate: "",
  productAvailable: true,
};

const AddProduct = () => {
  const { data, refreshData } = useContext(AppContext);
  const [product, setProduct] = useState(initialProduct);
  const [image, setImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [savedCategories, setSavedCategories] = useState([]);
  const imageInputRef = useRef(null);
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
    ? savedCategories
    : [...new Set([...DEFAULT_CATEGORIES, ...data.map((item) => item.category).filter(Boolean)])];

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!image) {
      setError("Choose a product image before submitting.");
      return;
    }

    let specifications;
    try {
      specifications = buildProductSpecifications(product);
    } catch (validationError) {
      setError(validationError.message);
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    setError("");
    const formData = new FormData();
    formData.append("imageFile", image);
    formData.append(
      "product",
      new Blob(
        [
          JSON.stringify({
            name: product.name,
            model: product.model,
            brand: product.brand,
            description: product.description,
            specifications,
            price: Number(product.price),
            category: product.category,
            stockQuantity: Number(product.stockQuantity),
            releaseDate: product.releaseDate,
            productAvailable: product.productAvailable,
          }),
        ],
        { type: "application/json" }
      )
    );
    try {
      await axios.post("/product", formData);
      setMessage("Product added successfully.");
      setProduct(initialProduct);
      setImage(null);
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
      await refreshData();
    } catch (requestError) {
      console.error("Could not add product:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Product could not be added. Check the information and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  };

  return (
    <main className="page-content product-form-page">
      <section className="product-form-card product-form-card--add" aria-labelledby="add-product-title">
        <header className="form-page-heading">
          <div>
            <p className="form-eyebrow">Catalog management</p>
            <h1 id="add-product-title">Add a product</h1>
            <p>Give shoppers the details they need to choose with confidence.</p>
          </div>
          <p className="form-required-note"><span aria-hidden="true">*</span> Required fields</p>
        </header>
        {message && <p className="notice notice-success" role="status">{message}</p>}
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <form className="product-form product-form--structured" onSubmit={handleSubmit}>
          <section className="form-section" aria-labelledby="product-information-title">
            <div className="form-section-heading">
              <span className="form-section-number">01</span>
              <div>
                <h2 id="product-information-title">Product information</h2>
                <p>Start with a clear name, brand, and category.</p>
              </div>
            </div>
            <div className="form-field-grid">
              <label className="form-field form-field-wide">
                Product name <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="name"
                  value={product.name}
                  onChange={handleInputChange}
                  autoComplete="off"
                  placeholder="e.g. Studio Wireless Headphones"
                  required
                  maxLength={120}
                />
              </label>
              <label className="form-field">
                Brand <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="brand"
                  value={product.brand}
                  onChange={handleInputChange}
                  placeholder="e.g. Sony"
                  required
                  maxLength={100}
                />
              </label>
              <label className="form-field">
                Model <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="model"
                  value={product.model}
                  onChange={handleInputChange}
                  placeholder="e.g. WH-1000XM5"
                  required
                  maxLength={100}
                />
              </label>
              <label className="form-field form-field-wide">
                Category <span aria-hidden="true">*</span>
                <select
                  className="form-select"
                  name="category"
                  value={product.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="form-section" aria-labelledby="product-details-title">
            <div className="form-section-heading">
              <span className="form-section-number">02</span>
              <div>
                <h2 id="product-details-title">Description &amp; specifications</h2>
                <p>Helpful, accurate details make products easier to compare.</p>
              </div>
            </div>
            <div className="form-field-grid">
              <label className="form-field">
                Size or capacity <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="size"
                  value={product.size}
                  onChange={handleInputChange}
                  placeholder="e.g. 15.6-inch, 1.5 L"
                  required
                />
              </label>
              <label className="form-field">
                Color <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="color"
                  value={product.color}
                  onChange={handleInputChange}
                  placeholder="e.g. Midnight black"
                  required
                />
              </label>
              <label className="form-field form-field-wide">
                Key features <span aria-hidden="true">*</span>
                <textarea
                  className="form-control"
                  name="features"
                  value={product.features}
                  onChange={handleInputChange}
                  placeholder={"Enter one feature per line, or separate features with commas"}
                  required
                  rows={3}
                />
                <span className="field-hint">Add at least one feature, such as battery life or connectivity.</span>
              </label>
              <label className="form-field form-field-wide">
                Product description <span aria-hidden="true">*</span>
                <textarea
                  className="form-control"
                  name="description"
                  value={product.description}
                  onChange={handleInputChange}
                  placeholder="Describe what makes this product useful to your customers."
                  required
                  rows={4}
                  maxLength={1000}
                />
              </label>
            </div>
          </section>

          <section className="form-section" aria-labelledby="pricing-inventory-title">
            <div className="form-section-heading">
              <span className="form-section-number">03</span>
              <div>
                <h2 id="pricing-inventory-title">Pricing &amp; inventory</h2>
                <p>Set a price and keep your storefront stock accurate.</p>
              </div>
            </div>
            <div className="form-field-grid form-field-grid--three">
              <label className="form-field">
                Price (INR) <span aria-hidden="true">*</span>
                <div className="price-input-wrap">
                  <span aria-hidden="true">₹</span>
                  <input
                    className="form-control"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={product.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    required
                  />
                </div>
              </label>
              <label className="form-field">
                Stock quantity <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="stockQuantity"
                  type="number"
                  min="0"
                  step="1"
                  value={product.stockQuantity}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                />
              </label>
              <label className="form-field">
                Release date <span aria-hidden="true">*</span>
                <input
                  className="form-control"
                  name="releaseDate"
                  type="date"
                  value={product.releaseDate}
                  onChange={handleInputChange}
                  required
                />
              </label>
            </div>
          </section>

          <section className="form-section" aria-labelledby="product-image-title">
            <div className="form-section-heading">
              <span className="form-section-number">04</span>
              <div>
                <h2 id="product-image-title">Product image</h2>
                <p>Use a clear image that shows the product at its best.</p>
              </div>
            </div>
            <div
              className={`image-upload-zone${image ? " has-image" : ""}`}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const file = event.dataTransfer.files?.[0];
                if (file) {
                  if (file.type.startsWith("image/")) {
                    setImage(file);
                    setError("");
                  } else {
                    setError("Choose a valid image file.");
                  }
                }
              }}
            >
              <input
                ref={imageInputRef}
                id="product-image"
                className="visually-hidden"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file && !file.type.startsWith("image/")) {
                    setError("Choose a valid image file.");
                    setImage(null);
                    return;
                  }
                  setError("");
                  setImage(file ?? null);
                }}
                aria-required="true"
              />
              {previewUrl ? (
                <img className="image-upload-preview" src={previewUrl} alt="Product image preview" />
              ) : (
                <span className="image-upload-icon" aria-hidden="true">
                  <i className="bi bi-image" />
                </span>
              )}
              <div className="image-upload-copy">
                <strong>{image ? image.name : "Drop your product image here"}</strong>
                <span>{image ? "Image selected — preview shown." : "PNG, JPG, WEBP or GIF. Choose an image from your device."}</span>
              </div>
              <label className="btn btn-outline-primary image-upload-button" htmlFor="product-image">
                {image ? "Change image" : "Choose image"}
              </label>
            </div>
          </section>

          <section className="form-section form-section--last" aria-label="Availability and actions">
            <label className="availability-card">
              <input
                type="checkbox"
                name="productAvailable"
                checked={product.productAvailable}
                onChange={(event) =>
                  setProduct((current) => ({
                    ...current,
                    productAvailable: event.target.checked,
                  }))
                }
              />
              <span>
                <strong>Available for purchase</strong>
                <span>Customers can add this item to their cart.</span>
              </span>
            </label>
            <div className="form-actions">
              <Link className="btn btn-link form-cancel-button" to="/">
                Cancel
              </Link>
              <button
                className="btn btn-primary form-submit-button"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <><span className="spinner-border spinner-border-sm" aria-hidden="true" /> Saving product…</>
                ) : (
                  <><i className="bi bi-plus-lg" aria-hidden="true" /> Add product</>
                )}
              </button>
            </div>
          </section>
        </form>
      </section>
    </main>
  );
};

export default AddProduct;
