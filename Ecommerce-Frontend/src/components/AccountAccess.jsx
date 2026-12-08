import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/useAuth";

const AccountAccess = ({ mode }) => {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      if (isRegister) {
        await register(form);
      }
      const user = await login(form.email, form.password);
      const destination = location.state?.from?.pathname;
      navigate(user.role === "ADMIN" ? "/admin" : destination || "/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
        requestError.response?.data?.message ||
        requestError.response?.data ||
        "We could not complete sign-in. Please check your details and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-content account-access-page">
      <section className="account-access-card" aria-labelledby="account-access-title">
        <p className="form-eyebrow">{isRegister ? "Join ShopSphere" : "Welcome back"}</p>
        <h1 id="account-access-title">{isRegister ? "Create your account" : "Sign in"}</h1>
        <p className="account-access-description">
          {isRegister
            ? "Create a customer account to save delivery details and track orders."
            : "Sign in to manage your profile and continue shopping."}
        </p>
        {error && <p className="notice notice-error" role="alert">{String(error)}</p>}
        <form className="account-access-form" onSubmit={(event) => void handleSubmit(event)}>
          {isRegister && (
            <label>
              Full name
              <input
                className="form-control"
                name="fullName"
                autoComplete="name"
                value={form.fullName}
                onChange={handleChange}
                required
                maxLength={120}
              />
            </label>
          )}
          <label>
            Email address
            <input
              className="form-control"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <input
              className="form-control"
              name="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={form.password}
              onChange={handleChange}
              required
              minLength={isRegister ? 12 : 1}
              maxLength={72}
            />
            {isRegister && <span className="field-hint">Use at least 12 characters.</span>}
          </label>
          <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait…" : isRegister ? "Create customer account" : "Sign in"}
          </button>
        </form>
        <p className="account-access-switch">
          {isRegister ? "Already have an account?" : "New to ShopSphere?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
};

export default AccountAccess;
