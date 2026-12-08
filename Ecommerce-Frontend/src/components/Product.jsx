import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import placeholderImage from "../assets/product-placeholder.svg";
import { useAuth } from "../Context/useAuth";

const Product = () => {
  const { id } = useParams();
  const { addToCart, removeFromCart, refreshData } = useContext(AppContext);
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/product/${id}`);
        if (active) {
          setProduct(response.data);
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError("This product could not be found.");
          console.error("Could not load product:", requestError);
        }
      }
    };
    void fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const deleteProduct = async () => {
    setIsDeleting(true);
    setError("");
    try {
      await axios.delete(`/product/${id}`);
      removeFromCart(id);
      await refreshData();
      navigate("/");
    } catch (requestError) {
      setError("Could not delete this product. Please try again.");
      console.error("Could not delete product:", requestError);
    } finally {
      setIsDeleting(false);
    }
  };

  if (error && !product) {
    return <main className="page-content status-panel" role="alert">{error}</main>;
  }
  if (!product) {
    return <main className="page-content status-panel" role="status">Loading product…</main>;
  }

  const imageUrl = product.imageName
    ? `${axios.defaults.baseURL}/product/${product.id}/image`
    : placeholderImage;
  const releaseDate = product.releaseDate
    ? new Date(product.releaseDate).toLocaleDateString()
    : "Not specified";
  const canAdd = product.productAvailable && product.stockQuantity > 0;

  return (
    <main className="page-content">
      <article className="product-detail">
        <img
          className="product-detail-image"
          src={imageUrl}
          alt={product.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = placeholderImage;
          }}
        />
        <div className="product-detail-content">
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-brand">{product.brand}</p>
          {product.model && <p className="product-model">Model: {product.model}</p>}
          <p>{product.description}</p>
          <p className="product-price">
            {new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            }).format(product.price)}
          </p>
          <p>Stock available: {product.stockQuantity}</p>
          <p>Listed: {releaseDate}</p>
          {product.specifications && (
            <section className="product-specifications" aria-label="Specifications">
              <h2>Specifications</h2>
              <dl>
                {Object.entries(product.specifications).map(([label, value]) => (
                  <div key={label}>
                    <dt>{label.charAt(0).toUpperCase() + label.slice(1)}</dt>
                    <dd>{Array.isArray(value) ? value.join(", ") : String(value)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {message && <p className="notice notice-success" role="status">{message}</p>}
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <div className="product-actions">
            <button
              className="btn btn-primary"
              type="button"
              disabled={!canAdd}
              onClick={() =>
                setMessage(
                  addToCart(product)
                    ? `${product.name} added to cart.`
                    : "This product is unavailable or at its stock limit."
                )
              }
            >
              {canAdd ? "Add to cart" : "Out of stock"}
            </button>
            {user?.role === "ADMIN" && (
              <>
                <button
                  className="btn btn-outline-primary"
                  type="button"
                  onClick={() => navigate(`/admin/products/${id}/edit`)}
                >
                  Edit product
                </button>
                <button
                  className="btn btn-outline-danger"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void deleteProduct()}
                >
                  {isDeleting ? "Deleting…" : "Delete product"}
                </button>
              </>
            )}
          </div>
        </div>
      </article>
    </main>
  );
};

export default Product;
