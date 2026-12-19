import { Link } from "react-router-dom";
import "./InfoPages.css";

const services = [
  {
    title: "Animal rescue",
    description:
      "Help a vulnerable animal get the attention and care it needs.",
    link: "/rescue",
    action: "Get rescue help",
  },
  {
    title: "Adoption",
    description:
      "Meet animals looking for a safe, caring, and permanent home.",
    link: "/adoption",
    action: "Meet the animals",
  },
  {
    title: "Veterinary care",
    description:
      "Learn how medical care and vaccinations support healthier lives.",
    link: "/contact",
    action: "Contact PawCare",
  },
  {
    title: "Community support",
    description:
      "Support food, shelter, and treatment for animals in need.",
    link: "/donation",
    action: "Ways to help",
  },
];

function PageLayout({ eyebrow, title, children }) {
  return (
    <main className="info-page">
      <header className="info-page-heading">
        <p className="info-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </header>
      {children}
    </main>
  );
}

function ActionLink({ to, children }) {
  return (
    <Link className="info-action" to={to}>
      {children}
    </Link>
  );
}

export function About() {
  return (
    <PageLayout eyebrow="Who we are" title="Every animal deserves care">
      <section className="info-panel">
        <p>
          PawCare brings people together to help animals find safety, medical
          attention, and loving homes. We make it easier to discover ways to
          adopt, report an animal in need, and support animal welfare.
        </p>
        <div className="info-actions">
          <ActionLink to="/adoption">Explore adoption</ActionLink>
          <ActionLink to="/contact">Get in touch</ActionLink>
        </div>
      </section>
      <section className="info-panel">
        <h2>Our mission</h2>
        <p>
          We believe every animal deserves kindness and protection. PawCare
          helps turn that belief into action by connecting caring people with
          practical ways to help.
        </p>
      </section>
    </PageLayout>
  );
}

export function Services() {
  return (
    <PageLayout eyebrow="How you can help" title="PawCare services">
      <p className="info-intro">
        Choose a way to make a difference for animals in your community.
      </p>
      <div className="info-card-grid">
        {services.map((service) => (
          <article className="info-card" key={service.title}>
            <h2>{service.title}</h2>
            <p>{service.description}</p>
            <ActionLink to={service.link}>{service.action}</ActionLink>
          </article>
        ))}
      </div>
    </PageLayout>
  );
}

export function Rescue() {
  return (
    <PageLayout eyebrow="Help an animal" title="Animal rescue">
      <section className="info-panel">
        <p>
          If you find an injured, abandoned, or distressed animal, share its
          location and condition with a local animal rescue organization or
          veterinarian as soon as possible. If there is immediate danger,
          contact your local emergency services.
        </p>
        <p>
          PawCare does not dispatch rescue teams. Contact us for help finding
          the right local organization.
        </p>
        <div className="info-actions">
          <ActionLink to="/contact">Contact PawCare</ActionLink>
          <ActionLink to="/donation">Support rescue work</ActionLink>
        </div>
      </section>
    </PageLayout>
  );
}

export function Donation() {
  return (
    <PageLayout eyebrow="Make a difference" title="Support animal welfare">
      <section className="info-panel">
        <p>
          Your support can help provide food, safe shelter, and veterinary
          treatment for animals who need it. To learn about current ways to
          contribute, please contact the PawCare team.
        </p>
        <div className="info-actions">
          <ActionLink to="/contact">Ask how to contribute</ActionLink>
          <ActionLink to="/services">Explore our services</ActionLink>
        </div>
      </section>
    </PageLayout>
  );
}

export function Contact() {
  return (
    <PageLayout eyebrow="We are here to help" title="Contact PawCare">
      <section className="info-panel">
        <p>
          Have a question about adoption, animal welfare, or supporting our
          work? Reach out to the PawCare team and let us know how we can help.
        </p>
        <p>
          This demo site does not yet have a connected messaging service. Please
          check back as contact options are added.
        </p>
        <ActionLink to="/">Back to Home</ActionLink>
      </section>
    </PageLayout>
  );
}

function AccountPage({ title, children }) {
  return (
    <PageLayout eyebrow="PawCare account" title={title}>
      <section className="info-panel">
        <p>{children}</p>
        <div className="info-actions">
          <ActionLink to="/contact">Contact PawCare</ActionLink>
          <ActionLink to="/">Back to Home</ActionLink>
        </div>
      </section>
    </PageLayout>
  );
}

export function NotFound() {
  return (
    <AccountPage title="Page not found">
      We couldn’t find that page. Use the links below to continue exploring
      PawCare.
    </AccountPage>
  );
}
