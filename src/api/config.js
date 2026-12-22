// Single source of truth for API/backend URLs.
//
// VITE_API_URL can be:
//  - relative, e.g. "/api" (Docker setup behind nginx proxy) -> API_ORIGIN = "" (same origin)
//  - absolute, e.g. "https://hris-backend.onrender.com/api" -> API_ORIGIN = "https://hris-backend.onrender.com"
//  - unset -> legacy default "http://103.197.191.97:5000/api"
const FALLBACK_API_URL = "http://103.197.191.97:5000/api";

const RAW_API_URL = import.meta.env.VITE_API_URL || FALLBACK_API_URL;

const stripTrailingSlashes = (value) => value.replace(/\/+$/, "");

const isRelativeUrl = (value) =>
  !/^(https?:)?\/\//i.test(value) || value.startsWith("/");

const trimmed = RAW_API_URL.trim();

export const IS_API_URL_FALLBACK = !import.meta.env.VITE_API_URL;
export const IS_RELATIVE_API = isRelativeUrl(trimmed);

let apiUrl = trimmed;
let apiOrigin = "";

if (!IS_RELATIVE_API) {
  // Absolute URL: origin is the URL without a trailing "/api" and without slashes.
  apiOrigin = stripTrailingSlashes(trimmed).replace(/\/api$/i, "");
  apiUrl = `${apiOrigin}/api`;
}

export const API_URL = apiUrl;
export const API_ORIGIN = apiOrigin;

/**
 * Resolve a backend-served asset path (e.g. "/assets/face_recognition/x.png").
 * Absolute API origins are prefixed; relative API URLs rely on same origin.
 */
export const resolveAssetUrl = (path) => {
  if (!path) return "";
  if (API_ORIGIN) {
    return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
  }
  return path;
};
