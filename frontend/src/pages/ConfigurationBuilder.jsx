// This page lets the user build a laptop configuration by picking one
// component from each category. It shows a live price breakdown as the
// user selects components, then saves the configuration.
//
// The same page is used for both "Create" and "Edit":
// - /configurations/new          -> create mode
// - /configurations/:id/edit     -> edit mode

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAllComponents } from "../services/componentService";
import {
  saveConfiguration,
  updateConfiguration,
  getConfigurationById,
} from "../services/configurationService";
import PriceBreakdown from "../components/PriceBreakdown";

// Maps the field name used in the form to the category name stored on
// each component, and to a readable label
const CATEGORY_FIELDS = [
  { field: "processor", category: "Processor", label: "Processor" },
  { field: "ram", category: "RAM", label: "RAM" },
  { field: "storage", category: "Storage", label: "Storage" },
  { field: "graphicsCard", category: "Graphics Card", label: "Graphics Card" },
  { field: "display", category: "Display", label: "Display" },
  { field: "battery", category: "Battery", label: "Battery" },
  { field: "keyboard", category: "Keyboard", label: "Keyboard" },
  { field: "operatingSystem", category: "Operating System", label: "Operating System" },
];

const emptySelection = {
  processor: "",
  ram: "",
  storage: "",
  graphicsCard: "",
  display: "",
  battery: "",
  keyboard: "",
  operatingSystem: "",
};

const ConfigurationBuilder = () => {
  const { id } = useParams(); // present only in edit mode
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [allComponents, setAllComponents] = useState([]);
  const [configurationName, setConfigurationName] = useState("");
  const [selection, setSelection] = useState(emptySelection);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load all components (used to populate the dropdowns)
  useEffect(() => {
    const loadData = async () => {
      try {
        const components = await getAllComponents();
        setAllComponents(components);

        // If editing, also load the existing configuration and
        // pre-fill the form with its saved component ids
        if (isEditMode) {
          const config = await getConfigurationById(id);
          setConfigurationName(config.configurationName);
          setSelection({
            processor: config.selectedComponents.processor,
            ram: config.selectedComponents.ram,
            storage: config.selectedComponents.storage,
            graphicsCard: config.selectedComponents.graphicsCard,
            display: config.selectedComponents.display,
            battery: config.selectedComponents.battery,
            keyboard: config.selectedComponents.keyboard,
            operatingSystem: config.selectedComponents.operatingSystem,
          });
        }
      } catch (err) {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSelectionChange = (field, componentId) => {
    setSelection((prev) => ({ ...prev, [field]: componentId }));
  };

  // Build a live price snapshot on the frontend just for display purposes.
  // The backend recalculates this again using current prices before saving.
  const buildLiveSnapshot = () => {
    const snapshot = {};
    let total = 0;
    let allSelected = true;

    CATEGORY_FIELDS.forEach((item) => {
      const componentId = selection[item.field];
      const component = allComponents.find((c) => c._id === componentId);

      if (component) {
        snapshot[item.field] = { name: component.name, price: component.price };
        total += component.price;
      } else {
        allSelected = false;
      }
    });

    return { snapshot, total, allSelected };
  };

  const { snapshot, total, allSelected } = buildLiveSnapshot();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!configurationName.trim()) {
      setError("Configuration name is required");
      return;
    }

    if (!allSelected) {
      setError("Please select a component for every category");
      return;
    }

    try {
      setSaving(true);

      if (isEditMode) {
        await updateConfiguration(id, {
          configurationName,
          selectedComponents: selection,
        });
      } else {
        await saveConfiguration({
          configurationName,
          selectedComponents: selection,
        });
      }

      navigate("/configurations");
    } catch (err) {
      const message = err.response?.data?.message || "Failed to save configuration";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-4">Loading...</p>;
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">
        {isEditMode ? "Edit Configuration" : "Create New Configuration"}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-4 mb-4">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Configuration Name
          </label>
          <input
            type="text"
            value={configurationName}
            onChange={(e) => setConfigurationName(e.target.value)}
            className="w-full border rounded px-2 py-1.5"
            placeholder="e.g. Office Laptop - Basic"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CATEGORY_FIELDS.map((item) => {
            const options = allComponents.filter(
              (c) => c.category === item.category
            );

            return (
              <div key={item.field} className="flex flex-col">
                <label className="text-sm font-medium mb-1">{item.label}</label>
                <select
                  value={selection[item.field]}
                  onChange={(e) => handleSelectionChange(item.field, e.target.value)}
                  className="border rounded px-2 py-1.5"
                >
                  <option value="">-- Select {item.label} --</option>
                  {options.map((option) => (
                    <option key={option._id} value={option._id}>
                      {option.name} (₹{option.price.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-5 bg-blue-700 text-white px-5 py-2 rounded hover:bg-blue-800 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Configuration"}
        </button>
      </form>

      {allSelected && <PriceBreakdown snapshot={snapshot} totalPrice={total} />}
    </div>
  );
};

export default ConfigurationBuilder;
