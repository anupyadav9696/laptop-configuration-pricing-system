// Small form used to create a new component or edit an existing one.
// The parent page (Components.jsx) passes in initial values and a
// function to call when the form is submitted.

import { useState, useEffect } from "react";

const CATEGORIES = [
  "Processor",
  "RAM",
  "Storage",
  "Graphics Card",
  "Display",
  "Battery",
  "Keyboard",
  "Operating System",
];

const ComponentForm = ({ initialData, onSubmit, onCancel }) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  // If we are editing a component, fill the form with its data
  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCategory(initialData.category);
      setPrice(initialData.price);
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    if (price === "" || Number(price) < 0) {
      setError("Price must be a positive number");
      return;
    }

    onSubmit({ name, category, price: Number(price) });

    // reset form only when adding a new component (no initialData)
    if (!initialData) {
      setName("");
      setPrice("");
      setCategory(CATEGORIES[0]);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded shadow mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:flex-wrap"
    >
      <div className="flex flex-col">
        <label className="text-sm font-medium mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-2 py-1"
          placeholder="e.g. Intel i5 12th Gen"
        />
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium mb-1">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded px-2 py-1"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col">
        <label className="text-sm font-medium mb-1">Price (₹)</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border rounded px-2 py-1"
          placeholder="e.g. 15000"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-blue-700 text-white px-4 py-1.5 rounded hover:bg-blue-800"
        >
          {initialData ? "Update" : "Add"}
        </button>

        {initialData && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-300 px-4 py-1.5 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        )}
      </div>

      {error && <p className="text-red-600 text-sm w-full">{error}</p>}
    </form>
  );
};

export default ComponentForm;
