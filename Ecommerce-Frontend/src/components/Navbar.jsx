import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import { DEFAULT_CATEGORIES } from "../constants/categories";
import { useAuth } from "../Context/useAuth";

const Navbar = ({ onSelectCategory }) => {
  const { data, cartCount } = useContext(AppContext);
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") === "dark-theme"
      ? "dark-theme"
      : "light-theme"
  );
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const categories = [
    ...new Set(
      data.map((product) => product.category).filter((category) => category)
    ),
  ].sort();
  const categoryOptions = categories.length ? categories : DEFAULT_CATEGORIES;

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const keyword = query.trim();
    if (!keyword) {
      setSearchResults([]);
      setSearchMessage("");
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchMessage("");
      try {
        const response = await axios.get("/products/search", {
          params: { keyword },
          signal: controller.signal,
        });
        setSearchResults(response.data);
        setSearchMessage(
          response.data.length ? "" : "No matching products found."
        );
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Product search failed:", error);
          setSearchMessage("Search is temporarily unavailable.");
          setSearchResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const selectCategory = (category) => {
    onSelectCategory(category);
    navigate("/");
  };

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Could not sign out:", error);
      setLogoutError("Sign out could not be completed. Please try again.");
    }
  };

  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header>
      {logoutError && <p className="sr-status" role="alert">{logoutError}</p>}
      <nav className="navbar navbar-expand-lg fixed-top" aria-label="Main navigation">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            ShopSphere
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
            aria-controls="navbarContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="navbarContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link className="nav-link" to="/">Home</Link>
              </li>
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Categories
                </button>
                <ul className="dropdown-menu">
                  <li>
                    <button
                      className="dropdown-item"
                      type="button"
                      onClick={() => selectCategory("")}
                    >
                      All products
                    </button>
                  </li>
                  {categoryOptions.map((category) => (
                    <li key={category}>
                      <button
                        className="dropdown-item"
                        type="button"
                        onClick={() => selectCategory(category)}
                      >
                        {category}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
              {user?.role === "CUSTOMER" && (
                <li className="nav-item">
                  <Link className="nav-link" to="/orders">My orders</Link>
                </li>
              )}
              {user?.role === "CUSTOMER" && (
                <li className="nav-item">
                  <Link className="nav-link" to="/profile">Profile</Link>
                </li>
              )}
              {user?.role === "ADMIN" && (
                <li className="nav-item">
                  <Link className="nav-link" to="/admin">Admin dashboard</Link>
                </li>
              )}
            </ul>
            <button
              className="theme-btn"
              type="button"
              onClick={() =>
                setTheme((current) =>
                  current === "dark-theme" ? "light-theme" : "dark-theme"
                )
              }
              aria-label={`Switch to ${theme === "dark-theme" ? "light" : "dark"} theme`}
            >
              <i
                className={`bi ${theme === "dark-theme" ? "bi-sun-fill" : "bi-moon-fill"}`}
                aria-hidden="true"
              />
            </button>
            <div className="nav-actions">
              {user?.role !== "ADMIN" && (
                <Link className="nav-link cart-link" to="/cart" aria-label={`Cart, ${cartCount} items`}>
                  <i className="bi bi-cart" aria-hidden="true" />
                  <span>Cart</span>
                  <span className="cart-count" aria-live="polite">{cartCount}</span>
                </Link>
              )}
              {!user ? (
                <div className="auth-nav-links">
                  <Link className="nav-link" to="/login">Sign in</Link>
                  <Link className="btn btn-primary nav-register-link" to="/register">Create account</Link>
                </div>
              ) : (
                <button className="nav-link nav-logout-button" type="button" onClick={() => void handleLogout()}>
                  <i className="bi bi-box-arrow-right" aria-hidden="true" />
                  Sign out
                </button>
              )}
              <div className="search-control">
                <label className="visually-hidden" htmlFor="product-search">
                  Search products
                </label>
                <input
                  id="product-search"
                  className="form-control"
                  type="search"
                  placeholder="Search products"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-controls="product-search-results"
                  aria-expanded={Boolean(query.trim())}
                />
                {query.trim() && (
                  <div
                    className="search-results"
                    id="product-search-results"
                    role="status"
                    aria-live="polite"
                  >
                    {isSearching ? (
                      <p>Searching…</p>
                    ) : searchResults.length ? (
                      searchResults.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.id}`}
                          onClick={() => setQuery("")}
                        >
                          {product.name}
                        </Link>
                      ))
                    ) : (
                      <p>{searchMessage || "Type to search products."}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
