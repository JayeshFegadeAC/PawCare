import { useEffect, useState } from "react";
import { apiRequest } from "./auth/api";
import "./Adoption.css";

import Tommy from "./assets/Tommy.jpeg";
import Kitty from "./assets/Kitty.jpeg";
import Rocky from "./assets/Rocky.jpeg";
import Gauri from "./assets/Gauri.jpeg";

function Adoption() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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
  }, []);

  const bundledImages = { tommy: Tommy, kitty: Kitty, rocky: Rocky, gauri: Gauri };
  const imageFor = (imageUrl) =>
    bundledImages[imageUrl?.toLowerCase()] || imageUrl || Tommy;

  return (
    <div className="adoption-container">
      <h1>Animal Adoption</h1>
      <p className="adoption-description">
        Find your perfect companion and give an animal a loving home.
      </p>

      {loading && <p role="status">Loading animals...</p>}
      {error && <p className="adoption-error" role="alert">{error}</p>}
      {!loading && !error && animals.length === 0 && (
        <p>No animals are currently listed for adoption.</p>
      )}

      {!loading && !error && animals.length > 0 && (
        <div className="animal-grid">
          {animals.map((animal) => (
            <div className="animal-card" key={animal._id}>
              <h2>{animal.name}</h2>

              <img src={imageFor(animal.imageUrl)} alt={animal.name} />

              <p>Type: {animal.type}</p>
              <p>Age: {animal.age}</p>
              {animal.description && <p>{animal.description}</p>}
              <button type="button">Adopt Now</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Adoption;