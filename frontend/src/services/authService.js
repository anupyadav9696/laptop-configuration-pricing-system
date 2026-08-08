import api from "./api";

// Sends email and password to backend and returns { email, token }
export const loginUser = async (email, password) => {
  const response = await api.post("/login", { email, password });
  return response.data;
};
