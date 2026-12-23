export const MAX_FILES = 5;
const MAX_BYTES = 3 * 1024 * 1024;

const MIME_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export const ACCEPT = Object.keys(MIME_TYPES).map((ext) => `.${ext}`).join(",");

export const extensionOf = (name) => /\.([^.]+)$/.exec(name)?.[1].toLowerCase() || "";

const isAllowed = (name) => Object.hasOwn(MIME_TYPES, extensionOf(name));

// Returns why the file cannot be uploaded, or "" when it can.
export const fileProblem = (file) => {
  if (!isAllowed(file.name)) return "this file type is not allowed";
  if (file.size > MAX_BYTES) return "larger than 3 MB";
  if (file.size === 0) return "the file is empty";
  return "";
};

// Some browsers report no type, or a generic one, for Office files, and the
// server rejects those. So the type comes from the extension.
export const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.slice(reader.result.indexOf(",") + 1);
      resolve(`data:${MIME_TYPES[extensionOf(file.name)]};base64,${base64}`);
    };
    reader.onerror = () => reject(new Error("The file could not be read. Choose it again."));
    reader.readAsDataURL(file);
  });

// A blob, because browsers limit the length of data URLs in links.
export const saveFile = async ({ file_name, data }, signal) => {
  const blob = await (await fetch(data)).blob();
  if (signal.aborted) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file_name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

export const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
