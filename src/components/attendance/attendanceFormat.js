import { resolveAssetUrl } from "../../api/config";

export const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    : "—";

export const photoSrc = (src) => {
  if (!src) return "";
  if (src.startsWith("data:image") || src.startsWith("http") || src.startsWith("//")) return src;
  // Backend serves photos outside the /api prefix, so use the backend origin.
  if (src.startsWith("/")) return resolveAssetUrl(src);
  return `data:image/jpeg;base64,${src}`;
};
