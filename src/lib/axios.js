import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  // Server-side requests do not need browser JWT retrieval.
  if (typeof window === "undefined") {
    return config;
  }

  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/auth/token`,
      {
        withCredentials: true,
      }
    );

    const token = response.data.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Token may be unavailable when the user is not logged in.
  }

  return config;
});

export default api;
