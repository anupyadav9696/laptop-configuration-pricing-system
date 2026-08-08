// Shows the full details of one saved configuration, including its
// historical price breakdown (the prices at the time it was saved).

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getConfigurationById } from "../services/configurationService";
import PriceBreakdown from "../components/PriceBreakdown";

const ConfigurationDetails = () => {
  const { id } = useParams();
  const [configuration, setConfiguration] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConfiguration = async () => {
      try {
        const data = await getConfigurationById(id);
        setConfiguration(data);
      } catch (err) {
        setError("Failed to load configuration");
      } finally {
        setLoading(false);
      }
    };

    loadConfiguration();
  }, [id]);

  if (loading) return <p className="p-4">Loading...</p>;
  if (error) return <p className="p-4 text-red-600">{error}</p>;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">{configuration.configurationName}</h1>
        <Link
          to={`/configurations/${id}/edit`}
          className="bg-blue-700 text-white px-3 py-1.5 rounded hover:bg-blue-800 text-sm"
        >
          Edit
        </Link>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Created on {new Date(configuration.createdAt).toLocaleString()}
      </p>

      <PriceBreakdown
        snapshot={configuration.historicalPriceSnapshot}
        totalPrice={configuration.totalPrice}
      />
    </div>
  );
};

export default ConfigurationDetails;
