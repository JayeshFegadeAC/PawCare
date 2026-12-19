
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div>

      <section className="hero" id="home-section">
        <div className="hero-content">

          <h1>
            Every Animal Deserves
            <span> Love & Care</span>
          </h1>

          <p>
            Animals are not just pets. They are part of our family.
            Help us rescue, protect and care for homeless animals.
            Together, we can make their lives better.
          </p>

          <div className="hero-buttons">
            <Link to="/adoption">
              Adopt an Animal
            </Link>

            <Link to="/rescue">
              Report an Animal
            </Link>
          </div>

        </div>
      </section>

      <section className="welcome" id="about-section">

        <h2>Welcome to PawCare</h2>

        <p>
          PawCare is an animal welfare platform dedicated to
          animal rescue, adoption, healthcare and protection.
          Our mission is to provide every animal with a safe
          and loving environment.
        </p>

      </section>

      <section className="services-preview" id="services-section">

        <h2>Our Services</h2>
        <p className="section-intro">
          Find a way to care, from adopting a companion to supporting rescue
          and treatment.
        </p>

        <div className="service-grid">

          <Link className="service-card" to="/rescue">
            <h3>🐕 Animal Rescue</h3>
            <p>
              Help injured and homeless animals by reporting
              their location.
            </p>
            <span>Learn about rescue</span>
          </Link>

          <Link className="service-card" to="/adoption">
            <h3>🐈 Animal Adoption</h3>
            <p>
              Give homeless animals a new home filled with
              love and care.
            </p>
            <span>Meet the animals</span>
          </Link>

          <Link className="service-card" to="/contact">
            <h3>🏥 Veterinary Care</h3>
            <p>
              Provide medical treatment and vaccination
              support to animals.
            </p>
            <span>Get in touch</span>
          </Link>

          <Link className="service-card" to="/donation">
            <h3>❤️ Donations</h3>
            <p>
              Support animal food, shelter and medical
              treatment through donations.
            </p>
            <span>Ways to support</span>
          </Link>

        </div>
        <Link className="all-services-link" to="/services">
          View all services
        </Link>

      </section>

      <section className="home-adoption" id="adoption-section">

        <h2>Give Them a Loving Home</h2>

        <p>
          Every animal deserves happiness, protection and
          a family. Adopt an animal and make a difference.
        </p>

        <Link to="/adoption">
          Explore Animals
        </Link>

      </section>

      <section className="home-about" id="about-footer-section">
        <div>
          <h2>Care starts with a community</h2>
          <p>
            Learn about PawCare’s mission and discover how you can help animals
            find safety and a loving home.
          </p>
        </div>
        <div className="home-about-links">
          <Link to="/about">About PawCare</Link>
          <Link to="/contact">Contact us</Link>
        </div>
      </section>

    </div>
  );
}

export default Home;
