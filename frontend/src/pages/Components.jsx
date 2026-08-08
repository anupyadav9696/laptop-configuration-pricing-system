// This page lists all components and lets the user add, edit and delete them.

import { useState, useEffect } from "react";
import ComponentForm from "../components/ComponentForm";
import {
  getAllComponents,
  addComponent,
  editComponent,
  removeComponent,
} from "../services/componentService";

const Components = () => {
  const [components, setComponents] = useState([]);
  const [editingComponent, setEditingComponent] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadComponents = async () => {
    try {
      setLoading(true);
      const data = await getAllComponents();
      setComponents(data);
    } catch (err) {
      setMessage("Failed to load components");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComponents();
  }, []);

  const handleAddOrUpdate = async (componentData) => {
    try {
      if (editingComponent) {
        await editComponent(editingComponent._id, componentData);
        setMessage("Component updated successfully");
        setEditingComponent(null);
      } else {
        await addComponent(componentData);
        setMessage("Component added successfully");
      }
      loadComponents();
    } catch (err) {
      const errMsg = err.response?.data?.message || "Something went wrong";
      setMessage(errMsg);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this component?"
    );
    if (!confirmDelete) return;

    try {
      await removeComponent(id);
      setMessage("Component deleted successfully");
      loadComponents();
    } catch (err) {
      const errMsg = err.response?.data?.message || "Failed to delete component";
      setMessage(errMsg);
    }
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">Manage Components</h1>

      {message && (
        <p className="text-sm text-blue-700 mb-3 bg-blue-50 border border-blue-200 rounded px-3 py-2">
          {message}
        </p>
      )}

      <ComponentForm
        initialData={editingComponent}
        onSubmit={handleAddOrUpdate}
        onCancel={() => setEditingComponent(null)}
      />

      {loading ? (
        <p>Loading components...</p>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Price (₹)</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {components.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-3 py-4 text-center text-gray-500">
                    No components added yet
                  </td>
                </tr>
              )}
              {components.map((component) => (
                <tr key={component._id} className="border-t">
                  <td className="px-3 py-2">{component.name}</td>
                  <td className="px-3 py-2">{component.category}</td>
                  <td className="px-3 py-2">{component.price.toLocaleString()}</td>
                  <td className="px-3 py-2 flex gap-2">
                    <button
                      onClick={() => setEditingComponent(component)}
                      className="text-blue-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(component._id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Components;
