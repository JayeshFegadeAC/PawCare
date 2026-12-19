import React from "react";


import React from "react";

function Adoption() {
  const animals = [
    { name: "Tommy", type: "Dog", age: "2 Years" },
    { name: "Kitty", type: "Cat", age: "1 Year" },
    { name: "Rocky", type: "Dog", age: "3 Years" }
  ];

  return (
    <div>
      <h1>Animal Adoption</h1>

      {animals.map((animal, index) => (
        <div key={index}>
          <h2>{animal.name}</h2>
          <p>Type: {animal.type}</p>
          <p>Age: {animal.age}</p>
          <button>Adopt Now</button>
        </div>
      ))}
    </div>
  );
}

export default Adoption;
