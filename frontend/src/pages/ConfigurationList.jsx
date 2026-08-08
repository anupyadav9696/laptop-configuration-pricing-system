// Shows all saved configurations, and lets the user search/filter them
// by configuration name, processor, RAM or date.

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getAllConfigurations,
  searchConfigurations,
} from "../services/configurationService";

const ConfigurationList = () => {
  const [configurations, setConfigurations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // search fields
  const [name, setName] = useState("");
  const [processor, setProcessor] = useState("");
  const [ram, setRam] = useState("");
  const [date, setDate] = useState("");

  const loadConfigurations = async () => {
    try {
      setLoading(true);
      const data = await getAllConfigurations();
      setConfigurations(data);
    } catch (err) {
      setError("Failed to load configurations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigurations();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await searchConfigurations({ name, processor, ram, date });
      setConfigurations(data);
    } catch (err) {
      setError("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setName("");
    setProcessor("");
    setRam("");
    setDate("");
    loadConfigurations();
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">Saved Configurations</h1>

      <form
        onSubmit={handleSearch}
        className="bg-white rounded shadow p-4 mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
      >
        <input
          type="text"
          placeholder="Configuration name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-2 py-1.5"
        />
        <input
          type="text"
          placeholder="Processor"
          value={processor}
          onChange={(e) => setProcessor(e.target.value)}
          className="border rounded px-2 py-1.5"
        />
        <input
          type="text"
          placeholder="RAM"
          value={ram}
          onChange={(e) => setRam(e.target.value)}
          className="border rounded px-2 py-1.5"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border rounded px-2 py-1.5"
        />

        <div className="sm:col-span-4 flex gap-2">
          <button
            type="submit"
            className="bg-blue-700 text-white px-4 py-1.5 rounded hover:bg-blue-800"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="bg-gray-300 px-4 py-1.5 rounded hover:bg-gray-400"
          >
            Clear
          </button>
        </div>
      </form>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      {loading ? (
        <p>Loading configurations...</p>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="px-3 py-2">Configuration Name</th>
                <th className="px-3 py-2">Processor</th>
                <th className="px-3 py-2">RAM</th>
                <th className="px-3 py-2">Total Price (₹)</th>
                <th className="px-3 py-2">Created On</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {configurations.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-3 py-4 text-center text-gray-500">
                    No configurations found
                  </td>
                </tr>
              )}
              {configurations.map((config) => (
                <tr key={config._id} className="border-t">
                  <td className="px-3 py-2">{config.configurationName}</td>
                  <td className="px-3 py-2">
                    {config.historicalPriceSnapshot?.processor?.name}
                  </td>
                  <td className="px-3 py-2">
                    {config.historicalPriceSnapshot?.ram?.name}
                  </td>
                  <td className="px-3 py-2">
                    {config.totalPrice?.toLocaleString()}
                  </td>
                  <td className="px-3 py-2">
                    {new Date(config.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 flex gap-2">
                    <Link
                      to={`/configurations/${config._id}`}
                      className="text-blue-700 hover:underline"
                    >
                      View
                    </Link>
                    <Link
                      to={`/configurations/${config._id}/edit`}
                      className="text-blue-700 hover:underline"
                    >
                      Edit
                    </Link>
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

export default ConfigurationList;
