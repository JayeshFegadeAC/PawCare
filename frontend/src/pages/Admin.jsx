import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../auth/api";
import { useAuth } from "../auth/useAuth";
import "../Adoption.css";
import "./Admin.css";

const emptyAnimal = {
  name: "",
  type: "",
  age: "",
  imageUrl: "",
  description: "",
};

function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [animals, setAnimals] = useState([]);
  const [form, setForm] = useState(emptyAnimal);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || user?.role !== "admin") return undefined;

    let active = true;
    apiRequest("/animals")
      .then(({ animals: listings }) => {
        if (active) setAnimals(listings);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function editAnimal(animal) {
    setForm({
      name: animal.name,
      type: animal.type,
      age: animal.age,
      imageUrl: animal.imageUrl || "",
      description: animal.description || "",
    });
    setEditingId(animal._id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyAnimal);
    setEditingId("");
    setMessage("");
    setError("");
  }

  async function submitAnimal(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const result = await apiRequest(
        editingId ? `/animals/${editingId}` : "/animals",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(form),
        },
      );
      setAnimals((current) =>
        editingId
          ? current.map((animal) =>
              animal._id === editingId ? result.animal : animal,
            )
          : [...current, result.animal],
      );
      setMessage(editingId ? "Animal listing updated." : "Animal listing created.");
      setForm(emptyAnimal);
      setEditingId("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteAnimal(animal) {
    if (!window.confirm(`Delete the listing for ${animal.name}?`)) return;
    setMessage("");
    setError("");
    try {
      await apiRequest(`/animals/${animal._id}`, { method: "DELETE" });
      setAnimals((current) => current.filter((item) => item._id !== animal._id));
      if (editingId === animal._id) resetForm();
      setMessage(`${animal.name}'s listing was deleted.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (authLoading) {
    return <main className="info-page"><p role="status">Checking your account...</p></main>;
  }

  if (!user) {
    return (
      <main className="info-page">
        <h1>Administrator login required</h1>
        <p>Log in with the configured PawCare administrator account to manage listings.</p>
        <Link className="info-action" to="/login">Go to Login</Link>
      </main>
    );
  }

  if (user.role !== "admin") {
    return (
      <main className="info-page">
        <h1>Administrator access only</h1>
        <p>Your account does not have permission to manage adoption listings.</p>
        <Link className="info-action" to="/">Back to Home</Link>
      </main>
    );
  }

  return (
    <main className="info-page admin-page">
      <header className="info-page-heading">
        <p className="info-eyebrow">PawCare administration</p>
        <h1>Manage adoption listings</h1>
        <p className="admin-description">
          Create, edit, and remove the animals shown on the Adoption page.
        </p>
      </header>

      <section className="admin-form-card">
        <h2>{editingId ? "Edit animal" : "Add an animal"}</h2>
        <form className="admin-form" onSubmit={submitAnimal}>
          <label htmlFor="animal-name">Name</label>
          <input id="animal-name" name="name" value={form.name} onChange={updateField} required maxLength={100} />

          <label htmlFor="animal-type">Type</label>
          <input id="animal-type" name="type" value={form.type} onChange={updateField} required maxLength={60} placeholder="Dog, Cat, Cow..." />

          <label htmlFor="animal-age">Age</label>
          <input id="animal-age" name="age" value={form.age} onChange={updateField} required maxLength={60} placeholder="2 Years" />

          <label htmlFor="animal-image">Image URL (optional)</label>
          <input id="animal-image" name="imageUrl" type="text" value={form.imageUrl} onChange={updateField} placeholder="https://example.com/animal.jpg" />
          <p className="admin-help">
            Leave blank for the default photo, or enter an HTTP(S) image URL.
          </p>

          <label htmlFor="animal-description">Description (optional)</label>
          <textarea id="animal-description" name="description" value={form.description} onChange={updateField} maxLength={1000} rows={3} />

          <div className="admin-form-actions">
            <button disabled={saving} type="submit">
              {saving ? "Saving..." : editingId ? "Save changes" : "Add animal"}
            </button>
            {editingId && (
              <button className="admin-cancel" onClick={resetForm} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>
        {message && <p className="admin-message" role="status">{message}</p>}
        {error && <p className="auth-message" role="alert">{error}</p>}
      </section>

      <section className="admin-list-section">
        <h2>Current listings</h2>
        {loading && <p role="status">Loading listings...</p>}
        {!loading && error && <p className="auth-message" role="alert">{error}</p>}
        {!loading && !error && animals.length === 0 && <p>No listings yet. Add the first animal above.</p>}
        {!loading && animals.length > 0 && (
          <div className="admin-list">
            {animals.map((animal) => (
              <article className="admin-list-item" key={animal._id}>
                <div>
                  <h3>{animal.name}</h3>
                  <p>{animal.type} · {animal.age}</p>
                </div>
                <div className="admin-item-actions">
                  <button onClick={() => editAnimal(animal)} type="button">Edit</button>
                  <button className="admin-delete" onClick={() => deleteAnimal(animal)} type="button">Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;
