import axios from "../axios";
import { createContext, useCallback, useEffect, useState } from "react";

const readStoredCart = () => {
  try {
    const storedCart = JSON.parse(localStorage.getItem("cart") ?? "[]");
    return Array.isArray(storedCart)
      ? storedCart
          .filter(
            (item) =>
              item &&
              Number.isInteger(Number(item.id)) &&
              Number.isInteger(Number(item.quantity)) &&
              Number(item.quantity) > 0
          )
          .map((item) => ({
            ...item,
            id: Number(item.id),
            quantity: Number(item.quantity),
          }))
      : [];
  } catch (error) {
    console.error("Could not read the saved cart:", error);
    return [];
  }
};

const AppContext = createContext({
  data: [],
  isError: "",
  isLoading: false,
  cart: [],
  cartCount: 0,
  addToCart: () => false,
  updateCartQuantity: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  refreshData: async () => {},
});

export const AppProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [isError, setIsError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [cart, setCart] = useState(readStoredCart);

  const addToCart = (product) => {
    const stock = Number(product?.stockQuantity);
    if (
      !product?.productAvailable ||
      !Number.isInteger(stock) ||
      stock < 1
    ) {
      return false;
    }

    const existing = cart.find((item) => String(item.id) === String(product.id));
    const quantity = existing?.quantity ?? 0;
    if (quantity >= stock) {
      return false;
    }

    setCart((currentCart) => {
      const currentItem = currentCart.find(
        (item) => String(item.id) === String(product.id)
      );
      if (currentItem) {
        return currentCart.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, { ...product, quantity: 1 }];
    });
    return true;
  };

  const updateCartQuantity = (productId, quantity) => {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (String(item.id) !== String(productId)) {
          return item;
        }
        const stock = Math.max(1, Number(item.stockQuantity) || 0);
        return {
          ...item,
          quantity: Math.min(Math.max(1, Number(quantity) || 1), stock),
        };
      })
    );
  };

  const removeFromCart = (productId) => {
    setCart((currentCart) =>
      currentCart.filter((item) => String(item.id) !== String(productId))
    );
  };

  const clearCart = () => setCart([]);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("/products");
      setData(response.data);
      setCart((currentCart) =>
        currentCart.map((item) => {
          const currentProduct = response.data.find(
            (product) => String(product.id) === String(item.id)
          );
          return currentProduct ? { ...currentProduct, quantity: item.quantity } : item;
        })
      );
      setIsError("");
    } catch (error) {
      setIsError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
    const refreshVisibleCatalog = () => {
      if (document.visibilityState === "visible") {
        void refreshData();
      }
    };
    const intervalId = window.setInterval(refreshVisibleCatalog, 30_000);
    window.addEventListener("focus", refreshVisibleCatalog);
    document.addEventListener("visibilitychange", refreshVisibleCatalog);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshVisibleCatalog);
      document.removeEventListener("visibilitychange", refreshVisibleCatalog);
    };
  }, [refreshData]);

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the cart:", error);
    }
  }, [cart]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        data,
        isError,
        isLoading,
        cart,
        cartCount,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
