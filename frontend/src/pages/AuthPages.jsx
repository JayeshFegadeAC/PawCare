import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import "./AuthPages.css";

function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="info-page auth-page">
      <header className="info-page-heading">
        <p className="info-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-description">{description}</p>
      </header>
      <section className="auth-card">
        {children}
        <p className="auth-footer">{footer}</p>
      </section>
    </main>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const user = await login({
        email: formData.get("email"),
        password: formData.get("password"),
      });
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Login to PawCare"
      description="Sign in to continue helping animals find care and loving homes."
      footer={
        <>
          New to PawCare? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email address</label>
        <input
          autoComplete="email"
          id="login-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          required
        />

        <label htmlFor="login-password">Password</label>
        <input
          autoComplete="current-password"
          id="login-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          required
        />

        <button disabled={submitting} type="submit">
          {submitting ? "Signing in..." : "Login"}
        </button>
        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}
      </form>
    </AuthLayout>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    if (formData.get("password") !== formData.get("confirm-password")) {
      setMessage("The passwords do not match. Please check and try again.");
      return;
    }

    setMessage("");
    setSubmitting(true);
    try {
      await register({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      });
      navigate("/");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Join the community"
      title="Create your PawCare account"
      description="Register to stay connected with ways to support animals."
      footer={
        <>
          Already have an account? <Link to="/login">Login</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Full name</label>
        <input
          autoComplete="name"
          id="register-name"
          name="name"
          type="text"
          placeholder="Your name"
          required
        />

        <label htmlFor="register-email">Email address</label>
        <input
          autoComplete="email"
          id="register-email"
          name="email"
          type="email"
          placeholder="you@example.com"
          required
        />

        <label htmlFor="register-password">Password</label>
        <input
          autoComplete="new-password"
          id="register-password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          minLength={8}
          required
        />

        <label htmlFor="confirm-password">Confirm password</label>
        <input
          autoComplete="new-password"
          id="confirm-password"
          name="confirm-password"
          type="password"
          placeholder="Enter your password again"
          minLength={8}
          required
        />

        <button disabled={submitting} type="submit">
          {submitting ? "Creating account..." : "Create account"}
        </button>
        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
