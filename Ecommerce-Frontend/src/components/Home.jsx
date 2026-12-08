import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import placeholderImage from "../assets/product-placeholder.svg";

const Home = ({ selectedCategory }) => {
  const { data, isError, isLoading, addToCart, refreshData } = useContext(AppContext);
  const [cartMessage, setCartMessage] = useState("");

  const filteredProducts = selectedCategory
    ? data.filter((product) => product.category === selectedCategory)
    : data;

  if (isError) {
    return (
      <main className="page-content status-panel" role="alert">
        <p>Products could not be loaded. Check the connection and try again.</p>
        <button className="btn btn-primary" onClick={() => void refreshData()}>
          Retry
        </button>
      </main>
    );
  }

  if (isLoading && data.length === 0) {
    return <main className="page-content status-panel" role="status">Loading products…</main>;
  }

  return (
    <main className="page-content">
      {cartMessage && (
        <p className="sr-status" role="status" aria-live="polite">
          {cartMessage}
        </p>
      )}
      {data.length === 0 ? (
        <p className="status-panel" role="status">No products available.</p>
      ) : filteredProducts.length === 0 ? (
        <p className="status-panel" role="status">
          No products are currently listed in this category.
        </p>
      ) : (
        <section className="product-grid" aria-label="Products">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
              <Link className="product-card-link" to={`/product/${product.id}`}>
                <img
                  className="product-card-image"
                  src={
                    product.imageName
                      ? `${axios.defaults.baseURL}/product/${product.id}/image`
                      : placeholderImage
                  }
                  alt={product.name}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = placeholderImage;
                  }}
                />
                <div className="product-card-content">
                  <h2>{product.name}</h2>
                  <p className="product-brand">{product.brand}</p>
                  {product.model && <p className="product-model">Model: {product.model}</p>}
                  <p className="product-price">
                    {new Intl.NumberFormat(undefined, {
                      style: "currency",
                      currency: "INR",
                      maximumFractionDigits: 0,
                    }).format(product.price)}
                  </p>
                </div>
              </Link>
              <button
                className="btn btn-primary add-to-cart-button"
                type="button"
                disabled={!product.productAvailable || product.stockQuantity < 1}
                onClick={() => {
                  const added = addToCart(product);
                  setCartMessage(
                    added
                      ? `${product.name} added to cart.`
                      : `${product.name} is unavailable or at its stock limit.`
                  );
                }}
              >
                {product.productAvailable && product.stockQuantity > 0
                  ? "Add to cart"
                  : "Out of stock"}
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

export default Home;
