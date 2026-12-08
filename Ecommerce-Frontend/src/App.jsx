import "./App.css";
import { useState } from "react";
import Home from "./components/Home";
import Navbar from "./components/Navbar";
import Cart from "./components/Cart";
import AddProduct from "./components/AddProduct";
import Product from "./components/Product";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Link,
  useParams,
} from "react-router-dom";
import UpdateProduct from "./components/UpdateProduct";
import RequireRole from "./components/RequireRole";
import AccountAccess from "./components/AccountAccess";
import CustomerOrders from "./components/CustomerOrders";
import CustomerProfile from "./components/CustomerProfile";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./components/AdminDashboard";
import AdminProducts from "./components/AdminProducts";
import AdminCategories from "./components/AdminCategories";
import AdminOrders from "./components/AdminOrders";
import AdminCustomers from "./components/AdminCustomers";
import AdminInventory from "./components/AdminInventory";

function App() {
  const [selectedCategory, setSelectedCategory] = useState("");

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  return (
    <BrowserRouter>
      <Navbar onSelectCategory={handleCategorySelect} />
      <Routes>
        <Route path="/" element={<Home selectedCategory={selectedCategory} />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<AccountAccess mode="login" />} />
        <Route path="/register" element={<AccountAccess mode="register" />} />
        <Route element={<RequireRole role="CUSTOMER" />}>
          <Route path="/orders" element={<CustomerOrders />} />
          <Route path="/profile" element={<CustomerProfile />} />
        </Route>
        <Route element={<RequireRole role="ADMIN" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AddProduct />} />
            <Route path="products/:id/edit" element={<UpdateProduct />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="inventory" element={<AdminInventory />} />
          </Route>
        </Route>
        <Route path="/add_product" element={<Navigate to="/admin/products/new" replace />} />
        <Route path="/product/update/:id" element={<LegacyUpdateRedirect />} />
        <Route
          path="*"
          element={
            <main className="page-content status-panel">
              <h1>Page not found</h1>
              <p>This page does not exist.</p>
              <Link to="/">Return to products</Link>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

function LegacyUpdateRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/products/${id}/edit`} replace />;
}

export default App;
