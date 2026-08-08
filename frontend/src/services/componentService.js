import api from "./api";

export const getAllComponents = async () => {
  const response = await api.get("/components");
  return response.data;
};

export const addComponent = async (componentData) => {
  const response = await api.post("/components", componentData);
  return response.data;
};

export const editComponent = async (id, componentData) => {
  const response = await api.put(`/components/${id}`, componentData);
  return response.data;
};

export const removeComponent = async (id) => {
  const response = await api.delete(`/components/${id}`);
  return response.data;
};
