
import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const navbarRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("/");
  const [logoutError, setLogoutError] = useState("");
  const activePath =
    location.pathname === "/" ? activeSection : location.pathname;

  useLayoutEffect(() => {
    const navbar = navbarRef.current;
    if (!navbar) return undefined;

    const updateNavbarHeight = () => {
      document.documentElement.style.setProperty(
        "--navbar-height",
        `${navbar.getBoundingClientRect().height}px`,
      );
    };

    updateNavbarHeight();
    const observer = new ResizeObserver(updateNavbarHeight);
    observer.observe(navbar);

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--navbar-height");
    };
  }, []);

  useLayoutEffect(() => {
    if (location.pathname !== "/") return undefined;

    const sections = [
      ["home-section", "/"],
      ["about-section", "/about"],
      ["services-section", "/services"],
      ["adoption-section", "/adoption"],
      ["about-footer-section", "/about"],
    ];

    const updateActiveSection = () => {
      const offset = (navbarRef.current?.getBoundingClientRect().height ?? 0) + 1;
      let nextSection = "/";

      for (const [id, path] of sections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset) {
          nextSection = path;
        }
      }

      setActiveSection(nextSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [location.pathname]);

  const navClass = (path) =>
    `nav-link${activePath === path ? " active" : ""}`;

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/");
    } catch (error) {
      setLogoutError(error.message);
    }
  }

  return (
    <nav className="navbar" ref={navbarRef}>

      <Link to="/" className="logo">
        🐾 PawCare
      </Link>

      <div className="nav-links">
        <Link className={navClass("/")} to="/">Home</Link>
        <Link className={navClass("/about")} to="/about">About</Link>
        <Link className={navClass("/services")} to="/services">Services</Link>
        <Link className={navClass("/adoption")} to="/adoption">Adoption</Link>
        <Link className={navClass("/rescue")} to="/rescue">Rescue</Link>
        <Link className={navClass("/donation")} to="/donation">Donate</Link>
        <Link className={navClass("/contact")} to="/contact">Contact</Link>
      </div>

      <div className="nav-buttons">
        {user ? (
          <>
            {user.role === "admin" && (
              <Link
                to="/admin"
                className={`login-btn${activePath === "/admin" ? " active" : ""}`}
              >
                Admin
              </Link>
            )}
            <span className="nav-user">{user.name}</span>
            <button className="logout-btn" onClick={handleLogout} type="button">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className={`login-btn${activePath === "/login" ? " active" : ""}`}>
              Login
            </Link>

            <Link to="/register" className={`register-btn${activePath === "/register" ? " active" : ""}`}>
              Register
            </Link>
          </>
        )}
      </div>
      {logoutError && <span className="navbar-error" role="status">{logoutError}</span>}
    </nav>
  );
}

export default Navbar;
