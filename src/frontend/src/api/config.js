export const API_BASE_URL = "http://127.0.0.1:5000";

export const ENDPOINTS = {
  BOOKS: `${API_BASE_URL}/api/books`,
  SEARCH_IMAGE: `${API_BASE_URL}/api/search-image`,
  RECOMMEND: (id) => `${API_BASE_URL}/api/recommend/${id}`,
};

export const getStaticUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  
  return `${API_BASE_URL}/data/${cleanPath}`;
};