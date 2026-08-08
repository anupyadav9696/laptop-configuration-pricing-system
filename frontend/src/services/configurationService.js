import api from "./api";

export const getAllConfigurations = async () => {
  const response = await api.get("/configurations");
  return response.data;
};

export const getConfigurationById = async (id) => {
  const response = await api.get(`/configurations/${id}`);
  return response.data;
};

export const saveConfiguration = async (configData) => {
  const response = await api.post("/configurations", configData);
  return response.data;
};

export const updateConfiguration = async (id, configData) => {
  const response = await api.put(`/configurations/${id}`, configData);
  return response.data;
};

// searchParams is an object like { name, processor, ram, date }
export const searchConfigurations = async (searchParams) => {
  const response = await api.get("/configurations/search", {
    params: searchParams,
  });
  return response.data;
};
